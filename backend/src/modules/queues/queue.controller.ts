import { Request, Response } from 'express';
import { prisma, io } from '../../server';
import { AuthRequest } from '../../middleware/auth.middleware';
import { calculateETA } from '../../utils/eta.utils';

const emitQueueUpdate = async (doctorId: string) => {
  const queue = await getQueueData(doctorId);
  io.to(`queue:${doctorId}`).emit('queue:update', queue);
  io.to(`doctor:${doctorId}`).emit('queue:update', queue);
};

const getQueueData = async (doctorId: string) => {
  const doctor = await prisma.doctor.findUnique({
    where: { id: doctorId },
    select: { id: true, name: true, queueActive: true, queuePaused: true, currentToken: true, avgConsultationTime: true },
  });

  const entries = await prisma.queueEntry.findMany({
    where: {
      status: { in: ['WAITING', 'CALLED', 'IN_CONSULTATION'] },
      appointment: { doctorId },
    },
    include: {
      appointment: {
        include: { patient: { select: { id: true, name: true } } },
      },
    },
    orderBy: { position: 'asc' },
  });

  const waiting = entries.filter(e => e.status === 'WAITING');
  const current = entries.find(e => e.status === 'IN_CONSULTATION' || e.status === 'CALLED');

  return {
    doctor,
    currentPatient: current,
    waitingPatients: waiting,
    totalWaiting: waiting.length,
    estimatedWaitPerPatient: doctor?.avgConsultationTime || 15,
  };
};

export const getLiveQueue = async (req: Request, res: Response) => {
  try {
    const data = await getQueueData(req.params.doctorId);
    res.json(data);
  } catch {
    res.status(500).json({ error: 'Failed to get queue' });
  }
};

export const getQueue = async (req: Request, res: Response) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const appointments = await prisma.appointment.findMany({
      where: {
        doctorId: req.params.doctorId,
        appointmentDate: { gte: today },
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
    res.status(500).json({ error: 'Failed to get queue' });
  }
};

export const startQueue = async (req: AuthRequest, res: Response) => {
  try {
    const doctor = await prisma.doctor.update({
      where: { id: req.params.doctorId },
      data: { queueActive: true, queuePaused: false },
    });
    await emitQueueUpdate(req.params.doctorId);
    io.to(`hospital:${doctor.hospitalId}`).emit('doctor:status', { doctorId: doctor.id, status: 'active' });
    res.json({ message: 'Queue started', doctor });
  } catch {
    res.status(500).json({ error: 'Failed to start queue' });
  }
};

export const pauseQueue = async (req: AuthRequest, res: Response) => {
  try {
    const { paused } = req.body;
    const doctor = await prisma.doctor.update({
      where: { id: req.params.doctorId },
      data: { queuePaused: paused ?? true },
    });
    io.to(`queue:${req.params.doctorId}`).emit('queue:paused', { paused: doctor.queuePaused });
    res.json({ message: paused ? 'Queue paused' : 'Queue resumed', doctor });
  } catch {
    res.status(500).json({ error: 'Failed to pause queue' });
  }
};

export const callNext = async (req: AuthRequest, res: Response) => {
  try {
    const doctorId = req.params.doctorId;

    // Complete current
    const current = await prisma.queueEntry.findFirst({
      where: { status: { in: ['CALLED', 'IN_CONSULTATION'] }, appointment: { doctorId } },
    });
    if (current) {
      await prisma.queueEntry.update({
        where: { id: current.id },
        data: { status: 'COMPLETED', actualEndTime: new Date() },
      });
      await prisma.appointment.update({
        where: { id: current.appointmentId },
        data: { status: 'COMPLETED' },
      });
    }

    // Get next waiting
    const next = await prisma.queueEntry.findFirst({
      where: { status: 'WAITING', appointment: { doctorId } },
      orderBy: { position: 'asc' },
      include: { appointment: { include: { patient: { select: { id: true, name: true } } } } },
    });

    if (!next) {
      await emitQueueUpdate(doctorId);
      return res.json({ message: 'No more patients', done: true });
    }

    await prisma.queueEntry.update({
      where: { id: next.id },
      data: { status: 'IN_CONSULTATION', actualStartTime: new Date() },
    });
    await prisma.appointment.update({
      where: { id: next.appointmentId },
      data: { status: 'IN_PROGRESS' },
    });
    await prisma.doctor.update({
      where: { id: doctorId },
      data: { currentToken: next.appointment.queueToken },
    });

    // Notify the called patient
    io.to(`patient:${next.appointment.patientId}`).emit('patient:called', {
      token: next.appointment.queueToken,
      message: "It's your turn! Please proceed to the consultation room.",
    });

    await emitQueueUpdate(doctorId);
    res.json({ message: 'Next patient called', patient: next });
  } catch {
    res.status(500).json({ error: 'Failed to call next patient' });
  }
};

export const markCompleted = async (req: AuthRequest, res: Response) => {
  try {
    const entry = await prisma.queueEntry.update({
      where: { id: req.params.entryId },
      data: { status: 'COMPLETED', actualEndTime: new Date() },
      include: { appointment: true },
    });
    await prisma.appointment.update({
      where: { id: entry.appointmentId },
      data: { status: 'COMPLETED' },
    });
    await emitQueueUpdate(entry.appointment.doctorId);
    res.json(entry);
  } catch {
    res.status(500).json({ error: 'Failed to mark completed' });
  }
};

export const markSkipped = async (req: AuthRequest, res: Response) => {
  try {
    const entry = await prisma.queueEntry.update({
      where: { id: req.params.entryId },
      data: { status: 'SKIPPED' },
      include: { appointment: true },
    });
    await prisma.appointment.update({
      where: { id: entry.appointmentId },
      data: { status: 'SKIPPED' },
    });
    await emitQueueUpdate(entry.appointment.doctorId);
    res.json(entry);
  } catch {
    res.status(500).json({ error: 'Failed to skip patient' });
  }
};

export const markDelayed = async (req: Request, res: Response) => {
  try {
    const { delayMinutes } = req.body;
    const entry = await prisma.queueEntry.findUnique({
      where: { id: req.params.entryId },
      include: { appointment: true },
    });
    if (!entry) return res.status(404).json({ error: 'Entry not found' });

    io.to(`queue:${entry.appointment.doctorId}`).emit('doctor:delayed', {
      doctorId: entry.appointment.doctorId,
      delayMinutes,
      message: `Doctor is running ${delayMinutes} minutes behind`,
    });

    res.json({ message: 'Delay notified', delayMinutes });
  } catch {
    res.status(500).json({ error: 'Failed to mark delay' });
  }
};
