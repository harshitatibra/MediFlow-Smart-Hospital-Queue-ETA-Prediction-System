import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { prisma } from '../../server';
import { AuthRequest } from '../../middleware/auth.middleware';

const registerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(['PATIENT', 'ADMIN']).optional(),
  phone: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

const generateToken = (user: { id: string; email: string; role: string; name: string }) => {
  return jwt.sign(user, process.env.JWT_SECRET || 'secret', { expiresIn: '7d' });
};

export const register = async (req: Request, res: Response) => {
  try {
    const data = registerSchema.parse(req.body);
    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) return res.status(400).json({ error: 'Email already registered' });

    const hashed = await bcrypt.hash(data.password, 12);
    const user = await prisma.user.create({
      data: { ...data, password: hashed, role: data.role || 'PATIENT' },
      select: { id: true, name: true, email: true, role: true, phone: true },
    });

    const token = generateToken({ id: user.id, email: user.email, role: user.role, name: user.name });
    res.status(201).json({ user, token });
  } catch (err) {
    if (err instanceof z.ZodError) return res.status(400).json({ error: err.errors });
    res.status(500).json({ error: 'Registration failed' });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const data = loginSchema.parse(req.body);
    const user = await prisma.user.findUnique({ where: { email: data.email } });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const valid = await bcrypt.compare(data.password, user.password);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

    const token = generateToken({ id: user.id, email: user.email, role: user.role, name: user.name });
    const { password: _, ...userOut } = user;
    res.json({ user: userOut, token });
  } catch (err) {
    if (err instanceof z.ZodError) return res.status(400).json({ error: err.errors });
    res.status(500).json({ error: 'Login failed' });
  }
};

export const getMe = async (req: AuthRequest, res: Response) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: { id: true, name: true, email: true, role: true, phone: true, createdAt: true, doctor: { include: { hospital: true } } },
    });
    res.json(user);
  } catch {
    res.status(500).json({ error: 'Failed to get user' });
  }
};

export const refreshToken = async (req: AuthRequest, res: Response) => {
  const token = generateToken(req.user!);
  res.json({ token });
};
