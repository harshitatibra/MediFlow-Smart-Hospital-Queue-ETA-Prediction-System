import { Request, Response } from 'express';
import { z } from 'zod';
import { prisma } from '../../server';
import { AuthRequest } from '../../middleware/auth.middleware';

const hospitalSchema = z.object({
  name: z.string().min(2),
  description: z.string().optional(),
  address: z.string(),
  city: z.string(),
  state: z.string(),
  pincode: z.string().optional(),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  phone: z.string().optional(),
  email: z.string().email().optional(),
  website: z.string().url().optional(),
});

export const getHospitals = async (_req: Request, res: Response) => {
  try {
    const hospitals = await prisma.hospital.findMany({
      include: {
        doctors: { select: { id: true, name: true, specialization: true, isAvailable: true } },
        _count: { select: { doctors: true } },
      },
      orderBy: { name: 'asc' },
    });
    res.json(hospitals);
  } catch {
    res.status(500).json({ error: 'Failed to fetch hospitals' });
  }
};

export const searchHospitals = async (req: Request, res: Response) => {
  try {
    const { q, city, specialization } = req.query;
    const hospitals = await prisma.hospital.findMany({
      where: {
        AND: [
          q ? { OR: [{ name: { contains: String(q), mode: 'insensitive' } }, { description: { contains: String(q), mode: 'insensitive' } }] } : {},
          city ? { city: { contains: String(city), mode: 'insensitive' } } : {},
          specialization ? { doctors: { some: { specialization: { contains: String(specialization), mode: 'insensitive' } } } } : {},
        ],
      },
      include: {
        doctors: { select: { id: true, name: true, specialization: true, isAvailable: true, rating: true } },
        _count: { select: { doctors: true } },
      },
    });
    res.json(hospitals);
  } catch {
    res.status(500).json({ error: 'Search failed' });
  }
};

export const getHospital = async (req: Request, res: Response) => {
  try {
    const hospital = await prisma.hospital.findUnique({
      where: { id: req.params.id },
      include: {
        doctors: {
          include: { schedule: true },
          orderBy: { name: 'asc' },
        },
      },
    });
    if (!hospital) return res.status(404).json({ error: 'Hospital not found' });
    res.json(hospital);
  } catch {
    res.status(500).json({ error: 'Failed to fetch hospital' });
  }
};

export const createHospital = async (req: AuthRequest, res: Response) => {
  try {
    const data = hospitalSchema.parse(req.body);
    const hospital = await prisma.hospital.create({
      data: { ...data, adminId: req.user!.id },
    });
    res.status(201).json(hospital);
  } catch (err) {
    if (err instanceof z.ZodError) return res.status(400).json({ error: err.errors });
    res.status(500).json({ error: 'Failed to create hospital' });
  }
};

export const updateHospital = async (req: AuthRequest, res: Response) => {
  try {
    const data = hospitalSchema.partial().parse(req.body);
    const hospital = await prisma.hospital.update({
      where: { id: req.params.id },
      data,
    });
    res.json(hospital);
  } catch (err) {
    if (err instanceof z.ZodError) return res.status(400).json({ error: err.errors });
    res.status(500).json({ error: 'Failed to update hospital' });
  }
};
