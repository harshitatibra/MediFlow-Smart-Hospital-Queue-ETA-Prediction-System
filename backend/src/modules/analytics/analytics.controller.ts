import { Request, Response } from 'express';
import { prisma } from '../../server';

export const getHospitalAnalytics = async (req: Request, res: Response) => {
  try {
    const { hospitalId } = req.params;
    const { days = '30' } = req.query;
    const since = new Date();
    since.setDate(since.getDate() - parseInt(String(days)));

    const [totalAppointments, completedAppointments, cancelledAppointments, doctors, appointmentsByDay] =
      await Promise.all([
        prisma.appointment.count({ where: { doctor: { hospitalId }, appointmentDate: { gte: since } } }),
        prisma.appointment.count({ where: { doctor: { hospitalId }, status: 'COMPLETED', appointmentDate: { gte: since } } }),
        prisma.appointment.count({ where: { doctor: { hospitalId }, status: 'CANCELLED', appointmentDate: { gte: since } } }),
        prisma.doctor.findMany({
          where: { hospitalId },
          include: { _count: { select: { appointments: true } } },
        }),
        prisma.appointment.groupBy({
          by: ['appointmentDate'],
          where: { doctor: { hospitalId }, appointmentDate: { gte: since } },
          _count: { id: true },
          orderBy: { appointmentDate: 'asc' },
        }),
      ]);

    const completedEntries = await prisma.queueEntry.findMany({
      where: {
        status: 'COMPLETED',
        actualStartTime: { not: null },
        actualEndTime: { not: null },
        appointment: { doctor: { hospitalId }, appointmentDate: { gte: since } },
      },
      select: { actualStartTime: true, actualEndTime: true },
    });

    const avgWaitTime = completedEntries.length > 0
      ? Math.round(completedEntries.reduce((acc, e) => {
          const wait = (e.actualEndTime!.getTime() - e.actualStartTime!.getTime()) / 60000;
          return acc + wait;
        }, 0) / completedEntries.length)
      : 0;

    res.json({
      summary: {
        totalAppointments,
        completedAppointments,
        cancelledAppointments,
        cancellationRate: totalAppointments > 0
          ? Math.round((cancelledAppointments / totalAppointments) * 100)
          : 0,
        avgWaitTime,
        completionRate: totalAppointments > 0
          ? Math.round((completedAppointments / totalAppointments) * 100)
          : 0,
      },
      busiestDoctors: doctors
        .sort((a, b) => b._count.appointments - a._count.appointments)
        .slice(0, 5)
        .map(d => ({ id: d.id, name: d.name, specialization: d.specialization, appointments: d._count.appointments })),
      appointmentsByDay: appointmentsByDay.map(a => ({
        date: a.appointmentDate.toISOString().split('T')[0],
        count: a._count.id,
      })),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch analytics' });
  }
};

export const getDoctorAnalytics = async (req: Request, res: Response) => {
  try {
    const { doctorId } = req.params;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [todayTotal, todayCompleted, todayWaiting, completedEntries] = await Promise.all([
      prisma.appointment.count({ where: { doctorId, appointmentDate: { gte: today }, status: { notIn: ['CANCELLED'] } } }),
      prisma.appointment.count({ where: { doctorId, appointmentDate: { gte: today }, status: 'COMPLETED' } }),
      prisma.queueEntry.count({ where: { status: 'WAITING', appointment: { doctorId } } }),
      prisma.queueEntry.findMany({
        where: {
          status: 'COMPLETED',
          actualStartTime: { not: null },
          actualEndTime: { not: null },
          appointment: { doctorId, appointmentDate: { gte: today } },
        },
        select: { actualStartTime: true, actualEndTime: true },
      }),
    ]);

    const avgConsultationTime = completedEntries.length > 0
      ? Math.round(completedEntries.reduce((acc, e) => {
          return acc + (e.actualEndTime!.getTime() - e.actualStartTime!.getTime()) / 60000;
        }, 0) / completedEntries.length)
      : 15;

    const estimatedEndMinutes = todayWaiting * avgConsultationTime;
    const estimatedEndTime = new Date(Date.now() + estimatedEndMinutes * 60000);

    res.json({
      today: { total: todayTotal, completed: todayCompleted, waiting: todayWaiting },
      avgConsultationTime,
      estimatedEndTime,
    });
  } catch {
    res.status(500).json({ error: 'Failed to fetch doctor analytics' });
  }
};
