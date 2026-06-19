import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../../server';
import { AuthRequest } from '../../middleware/auth.middleware';

const doctorSchema = z.object({
  name: z.string().min(2),
  specialization: z.string(),
  experience: z.number().int().min(0).optional(),
  qualification: z.string().optional(),
  bio: z.string().optional(),
  avgConsultationTime: z.number().int().min(5).optional(),
  consultationFee: z.number().optional(),
  hospitalId: z.string(),
  userId: z.string().optional(),
});

export const getDoctors = async (_req: Request, res: Response) => {
  try {
    const doctors = await prisma.doctor.findMany({
      include: { hospital: { select: { id: true, name: true, city: true } } },
      orderBy: { name: 'asc' },
    });
    res.json(doctors);
  } catch {
    res.status(500).json({ error: 'Failed to fetch doctors' });
  }
};

export const searchDoctors = async (req: Request, res: Response) => {
  try {
    const { q, specialization, city, hospitalId } = req.query;
    const doctors = await prisma.doctor.findMany({
      where: {
        AND: [
          q ? { OR: [{ name: { contains: String(q), mode: 'insensitive' } }, { specialization: { contains: String(q), mode: 'insensitive' } }] } : {},
          specialization ? { specialization: { contains: String(specialization), mode: 'insensitive' } } : {},
          city ? { hospital: { city: { contains: String(city), mode: 'insensitive' } } } : {},
          hospitalId ? { hospitalId: String(hospitalId) } : {},
        ],
      },
      include: { hospital: { select: { id: true, name: true, city: true, address: true } } },
    });
    res.json(doctors);
  } catch {
    res.status(500).json({ error: 'Search failed' });
  }
};

export const getDoctorsByHospital = async (req: Request, res: Response) => {
  try {
    const doctors = await prisma.doctor.findMany({
      where: { hospitalId: req.params.hospitalId },
      include: { schedule: true },
    });
    res.json(doctors);
  } catch {
    res.status(500).json({ error: 'Failed to fetch doctors' });
  }
};

export const getDoctor = async (req: Request, res: Response) => {
  try {
    const doctor = await prisma.doctor.findUnique({
      where: { id: req.params.id },
      include: {
        hospital: true,
        schedule: true,
        appointments: {
          where: { appointmentDate: { gte: new Date() } },
          orderBy: { appointmentDate: 'asc' },
          take: 5,
          include: { patient: { select: { name: true } } },
        },
      },
    });
    if (!doctor) return res.status(404).json({ error: 'Doctor not found' });
    res.json(doctor);
  } catch {
    res.status(500).json({ error: 'Failed to fetch doctor' });
  }
};

export const createDoctor = async (req: AuthRequest, res: Response) => {
  try {
    const data = doctorSchema.parse(req.body);
    const doctor = await prisma.doctor.create({ data, include: { hospital: true } });
    res.status(201).json(doctor);
  } catch (err) {
    if (err instanceof z.ZodError) return res.status(400).json({ error: err.errors });
    res.status(500).json({ error: 'Failed to create doctor' });
  }
};

export const updateDoctor = async (req: Request, res: Response) => {
  try {
    const data = doctorSchema.partial().parse(req.body);
    const doctor = await prisma.doctor.update({
      where: { id: req.params.id },
      data,
      include: { hospital: true },
    });
    res.json(doctor);
  } catch (err) {
    if (err instanceof z.ZodError) return res.status(400).json({ error: err.errors });
    res.status(500).json({ error: 'Failed to update doctor' });
  }
};

export const updateAvailability = async (req: Request, res: Response) => {
  try {
    const { isAvailable } = req.body;
    const doctor = await prisma.doctor.update({
      where: { id: req.params.id },
      data: { isAvailable },
    });
    res.json(doctor);
  } catch {
    res.status(500).json({ error: 'Failed to update availability' });
  }
};

export const deleteDoctor = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Delete related queue entries and appointments first
    await prisma.queueEntry.deleteMany({
      where: { appointment: { doctorId: id } },
    });
    await prisma.appointment.deleteMany({
      where: { doctorId: id },
    });
    await prisma.schedule.deleteMany({
      where: { doctorId: id },
    });
    await prisma.doctor.delete({
      where: { id },
    });

    res.json({ message: 'Doctor deleted successfully' });
  } catch {
    res.status(500).json({ error: 'Failed to delete doctor' });
  }
};