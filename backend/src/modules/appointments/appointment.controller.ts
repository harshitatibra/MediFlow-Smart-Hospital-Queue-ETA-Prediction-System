import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../../server';
import { AuthRequest } from '../../middleware/auth.middleware';
import { calculateETA } from '../../utils/eta.utils';
import { io } from '../../server';

const bookSchema = z.object({
  doctorId: z.string(),
  appointmentDate: z.string().datetime(),
  symptoms: z.string().optional(),
  notes: z.string().optional(),
});

export const bookAppointment = async (req: AuthRequest, res: Response) => {
  try {
    const data = bookSchema.parse(req.body);
    const doctor = await prisma.doctor.findUnique({ where: { id: data.doctorId } });
    if (!doctor) return res.status(404).json({ error: 'Doctor not found' });

    const appointmentDate = new Date(data.appointmentDate);

    // Get last token for this doctor on this date
    const lastAppt = await prisma.appointment.findFirst({
      where: {
        doctorId: data.doctorId,
        appointmentDate: {
          gte: new Date(appointmentDate.toDateString()),
          lt: new Date(new Date(appointmentDate.toDateString()).getTime() + 86400000),
        },
        status: { notIn: ['CANCELLED'] },
      },
      orderBy: { queueToken: 'desc' },
    });

    const queueToken = (lastAppt?.queueToken || 0) + 1;

    // Calculate ETA
    const waitingCount = await prisma.queueEntry.count({
      where: {
        status: 'WAITING',
        appointment: { doctorId: data.doctorId },
      },
    });
    const estimatedTime = calculateETA(appointmentDate, waitingCount, doctor.avgConsultationTime);

    const appointment = await prisma.appointment.create({
      data: {
        patientId: req.user!.id,
        doctorId: data.doctorId,
        appointmentDate,
        queueToken,
        status: 'CONFIRMED',
        estimatedTime,
        symptoms: data.symptoms,
        notes: data.notes,
      },
      include: {
        doctor: { include: { hospital: true } },
        patient: { select: { name: true, email: true, phone: true } },
      },
    });

    // Create queue entry
    const position = await prisma.queueEntry.count({
      where: {
        status: 'WAITING',
        appointment: { doctorId: data.doctorId },
      },
    });

    await prisma.queueEntry.create({
      data: {
        appointmentId: appointment.id,
        position: position + 1,
        status: 'WAITING',
      },
    });

    // Emit queue update
    io.to(`queue:${data.doctorId}`).emit('queue:update', {
      type: 'NEW_PATIENT',
      doctorId: data.doctorId,
    });

    res.status(201).json(appointment);
  } catch (err) {
    if (err instanceof z.ZodError) return res.status(400).json({ error: err.errors });
    console.error(err);
    res.status(500).json({ error: 'Failed to book appointment' });
  }
};

export const getMyAppointments = async (req: AuthRequest, res: Response) => {
  try {
    const appointments = await prisma.appointment.findMany({
      where: { patientId: req.user!.id },
      include: {
        doctor: { include: { hospital: { select: { name: true, address: true, city: true } } } },
        queueEntry: true,
      },
      orderBy: { appointmentDate: 'desc' },
    });
    res.json(appointments);
  } catch {
    res.status(500).json({ error: 'Failed to fetch appointments' });
  }
};

export const getAppointment = async (req: AuthRequest, res: Response) => {
  try {
    const appt = await prisma.appointment.findUnique({
      where: { id: req.params.id },
      include: {
        doctor: { include: { hospital: true } },
        patient: { select: { name: true, phone: true } },
        queueEntry: true,
      },
    });
    if (!appt) return res.status(404).json({ error: 'Appointment not found' });

    // Calculate live ETA
    if (appt.queueEntry?.status === 'WAITING') {
      const ahead = await prisma.queueEntry.count({
        where: {
          status: 'WAITING',
          position: { lt: appt.queueEntry.position },
          appointment: { doctorId: appt.doctorId },
        },
      });
      const eta = calculateETA(new Date(), ahead, appt.doctor.avgConsultationTime);
      return res.json({ ...appt, liveETA: eta, patientsAhead: ahead });
    }

    res.json(appt);
  } catch {
    res.status(500).json({ error: 'Failed to fetch appointment' });
  }
};

export const cancelAppointment = async (req: AuthRequest, res: Response) => {
  try {
    const appt = await prisma.appointment.findUnique({
      where: { id: req.params.id },
      include: { queueEntry: true },
    });
    if (!appt) return res.status(404).json({ error: 'Appointment not found' });
    if (appt.patientId !== req.user!.id && req.user!.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Not authorized' });
    }

    await prisma.appointment.update({
      where: { id: req.params.id },
      data: { status: 'CANCELLED' },
    });

    if (appt.queueEntry) {
      await prisma.queueEntry.update({
        where: { id: appt.queueEntry.id },
        data: { status: 'NO_SHOW' },
      });
    }

    io.to(`queue:${appt.doctorId}`).emit('queue:update', {
      type: 'CANCELLED',
      doctorId: appt.doctorId,
    });

    res.json({ message: 'Appointment cancelled' });
  } catch {
    res.status(500).json({ error: 'Failed to cancel appointment' });
  }
};

export const getDoctorAppointments = async (req: Request, res: Response) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    const appointments = await prisma.appointment.findMany({
      where: {
        doctorId: req.params.doctorId,
        appointmentDate: { gte: today, lt: tomorrow },
        status: { notIn: ['CANCELLED'] },
      },
      include: {
        patient: { select: { name: true, phone: true } },
        queueEntry: true,
      },
      orderBy: { queueToken: 'asc' },
    });
    res.json(appointments);
  } catch {
    res.status(500).json({ error: 'Failed to fetch appointments' });
  }
};
