import { Response } from 'express';
import { z } from 'zod';
import { prisma } from '../../server';
import { AuthRequest } from '../../middleware/auth.middleware';

const updateSchema = z.object({
  name: z.string().min(2).optional(),
  phone: z.string().optional(),
  avatar: z.string().optional(),
});

export const updateProfile = async (req: AuthRequest, res: Response) => {
  try {
    const data = updateSchema.parse(req.body);
    const user = await prisma.user.update({
      where: { id: req.user!.id },
      data,
      select: { id: true, name: true, email: true, role: true, phone: true, avatar: true },
    });
    res.json(user);
  } catch (err) {
    if (err instanceof z.ZodError) return res.status(400).json({ error: err.errors });
    res.status(500).json({ error: 'Update failed' });
  }
};
