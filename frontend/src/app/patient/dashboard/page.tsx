'use client';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { Calendar, Clock, Activity, ChevronRight, Plus, Loader2 } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import { appointmentApi } from '@/lib/api';
import { Appointment } from '@/types';
import { useAuthStore } from '@/store/auth.store';
import { formatDate, getStatusColor, getStatusLabel } from '@/lib/utils';

export default function PatientDashboard() {
  const { user } = useAuthStore();

  const { data: appointments, isLoading } = useQuery<Appointment[]>({
    queryKey: ['my-appointments'],
    queryFn: async () => {
      const { data } = await appointmentApi.mine();
      return data;
    },
  });

  const upcoming = appointments?.filter(a => new Date(a.appointmentDate) >= new Date() && a.status !== 'CANCELLED') || [];
  const past = appointments?.filter(a => new Date(a.appointmentDate) < new Date() || a.status === 'COMPLETED') || [];

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Hello, {user?.name.split(' ')[0]} 👋
            </h1>
            <p className="text-slate-500 text-sm mt-0.5">Manage your appointments and track queues</p>
          </div>
          <Link href="/doctors" className="btn-primary flex items-center gap-2">
            <Plus size={15} /> Book Appointment
          </Link>
        </div>

        {/* Quick stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Total Appointments', value: appointments?.length || 0, color: 'text-brand-600 bg-brand-50', icon: Calendar },
            { label: 'Upcoming', value: upcoming.length, color: 'text-amber-600 bg-amber-50', icon: Clock },
            { label: 'Completed', value: past.filter(a => a.status === 'COMPLETED').length, color: 'text-emerald-600 bg-emerald-50', icon: Activity },
            { label: 'Cancelled', value: appointments?.filter(a => a.status === 'CANCELLED').length || 0, color: 'text-red-600 bg-red-50', icon: Calendar },
          ].map(stat => (
            <div key={stat.label} className="card p-4">
              <div className={`inline-flex p-2 rounded-lg ${stat.color} mb-2`}>
                <stat.icon size={16} />
              </div>
              <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
              <p className="text-xs text-slate-500 mt-0.5">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Upcoming appointments */}
        <div className="mb-6">
          <h2 className="text-base font-semibold text-slate-900 mb-3">Upcoming Appointments</h2>
          {isLoading ? (
            <div className="card p-8 flex justify-center"><Loader2 className="animate-spin text-brand-500" /></div>
          ) : upcoming.length === 0 ? (
            <div className="card p-8 text-center">
              <Calendar size={32} className="text-slate-200 mx-auto mb-3" />
              <p className="text-slate-500 text-sm">No upcoming appointments</p>
              <Link href="/doctors" className="btn-primary inline-flex items-center gap-2 mt-4 text-sm">
                <Plus size={14} /> Book your first appointment
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {upcoming.map(appt => <AppointmentCard key={appt.id} appt={appt} />)}
            </div>
          )}
        </div>

        {/* Past appointments */}
        {past.length > 0 && (
          <div>
            <h2 className="text-base font-semibold text-slate-900 mb-3">Past Appointments</h2>
            <div className="space-y-3">
              {past.slice(0, 5).map(appt => <AppointmentCard key={appt.id} appt={appt} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function AppointmentCard({ appt }: { appt: Appointment }) {
  const isUpcoming = new Date(appt.appointmentDate) >= new Date() && appt.status !== 'CANCELLED' && appt.status !== 'COMPLETED';

  return (
    <Link href={`/patient/appointments/${appt.id}`} className="card-hover p-5 block">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-4">
          <div className="w-11 h-11 rounded-xl bg-brand-50 flex items-center justify-center flex-shrink-0">
            <span className="font-bold text-brand-600 text-lg">#{appt.queueToken}</span>
          </div>
          <div>
            <p className="font-semibold text-slate-900">{appt.doctor?.name || 'Doctor'}</p>
            <p className="text-sm text-brand-600">{appt.doctor?.specialization}</p>
            <p className="text-xs text-slate-500 mt-1">{appt.doctor?.hospital?.name}</p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <span className={getStatusColor(appt.status)}>{getStatusLabel(appt.status)}</span>
          <p className="text-xs text-slate-500">{formatDate(appt.appointmentDate)}</p>
          {isUpcoming && appt.queueEntry?.status === 'WAITING' && (
            <span className="flex items-center gap-1 text-xs text-emerald-600 font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 live-dot" /> In Queue
            </span>
          )}
        </div>
      </div>
      {isUpcoming && (
        <div className="mt-3 flex items-center justify-between pt-3 border-t border-slate-100">
          <span className="text-xs text-slate-500 flex items-center gap-1">
            <Activity size={12} /> Track live queue
          </span>
          <ChevronRight size={14} className="text-slate-300" />
        </div>
      )}
    </Link>
  );
}
