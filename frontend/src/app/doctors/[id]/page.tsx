'use client';
import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import {
  Star, Clock, MapPin, Calendar, ArrowLeft, Users, CheckCircle,
  Building2, Loader2, Activity
} from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import { doctorApi, appointmentApi } from '@/lib/api';
import { Doctor } from '@/types';
import { useAuthStore } from '@/store/auth.store';
import { DAYS } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function DoctorDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const [booking, setBooking] = useState(false);
  const [selectedDate, setSelectedDate] = useState('');
  const [symptoms, setSymptoms] = useState('');
  const [showBooking, setShowBooking] = useState(false);

  const { data: doctor, isLoading } = useQuery<Doctor>({
    queryKey: ['doctor', params.id],
    queryFn: async () => {
      const { data } = await doctorApi.get(params.id as string);
      return data;
    },
  });

  const handleBook = async () => {
    if (!isAuthenticated) { router.push('/auth/login'); return; }
    if (!selectedDate) { toast.error('Please select a date and time'); return; }
    setBooking(true);
    try {
      const { data } = await appointmentApi.book({
        doctorId: doctor!.id,
        appointmentDate: new Date(selectedDate).toISOString(),
        symptoms,
      });
      toast.success(`Appointment booked! Token #${data.queueToken}`);
      router.push(`/patient/appointments/${data.id}`);
    } catch (err: unknown) {
      toast.error((err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Booking failed');
    } finally {
      setBooking(false);
    }
  };

  if (isLoading) return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <Loader2 size={24} className="animate-spin text-brand-500" />
    </div>
  );

  if (!doctor) return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <p className="text-slate-500">Doctor not found</p>
    </div>
  );

  // Generate next 7 days slots
  const slots = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i + 1);
    return d;
  });

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link href="/doctors" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 mb-6">
          <ArrowLeft size={15} /> Back to doctors
        </Link>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main info */}
          <div className="lg:col-span-2 space-y-5">
            {/* Profile card */}
            <div className="card p-6">
              <div className="flex items-start gap-5">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-brand-100 to-brand-200 flex items-center justify-center flex-shrink-0 shadow-sm">
                  <span className="text-3xl font-bold text-brand-700">{doctor.name[0]}</span>
                </div>
                <div className="flex-1">
                  <div className="flex items-start justify-between flex-wrap gap-2">
                    <div>
                      <h1 className="text-xl font-bold text-slate-900">{doctor.name}</h1>
                      <p className="text-brand-600 font-medium">{doctor.specialization}</p>
                    </div>
                    <div className="flex flex-col items-end gap-1.5">
                      {doctor.isAvailable
                        ? <span className="badge badge-green">✓ Available</span>
                        : <span className="badge badge-slate">Unavailable</span>}
                      {doctor.queueActive && (
                        <span className="flex items-center gap-1 text-xs text-emerald-600 font-semibold">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 live-dot" /> Queue Active
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3 mt-3">
                    {doctor.experience > 0 && (
                      <span className="flex items-center gap-1 text-sm text-slate-600">
                        <CheckCircle size={14} className="text-brand-500" /> {doctor.experience} years experience
                      </span>
                    )}
                    {doctor.rating && (
                      <span className="flex items-center gap-1 text-sm text-amber-600 font-medium">
                        <Star size={14} className="fill-amber-400" /> {doctor.rating}/5
                      </span>
                    )}
                    <span className="flex items-center gap-1 text-sm text-slate-600">
                      <Clock size={14} className="text-brand-500" /> ~{doctor.avgConsultationTime} min/patient
                    </span>
                  </div>

                  {doctor.hospital && (
                    <div className="flex items-center gap-1.5 mt-2 text-sm text-slate-500">
                      <Building2 size={14} /> {doctor.hospital.name}, {doctor.hospital.city}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Bio */}
            {doctor.bio && (
              <div className="card p-6">
                <h2 className="font-semibold text-slate-900 mb-3">About</h2>
                <p className="text-sm text-slate-600 leading-relaxed">{doctor.bio}</p>
              </div>
            )}

            {/* Schedule */}
            {doctor.schedule && doctor.schedule.length > 0 && (
              <div className="card p-6">
                <h2 className="font-semibold text-slate-900 mb-4">Schedule</h2>
                <div className="grid grid-cols-2 gap-2">
                  {doctor.schedule.filter(s => s.isActive).map(s => (
                    <div key={s.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl text-sm">
                      <span className="font-medium text-slate-700">{DAYS[s.dayOfWeek]}</span>
                      <span className="text-slate-500">{s.startTime} – {s.endTime}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Live Queue Preview */}
            {doctor.queueActive && (
              <div className="card p-6 border-brand-100">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="font-semibold text-slate-900">Live Queue</h2>
                  <Link href={`/queue/${doctor.id}`} className="text-xs text-brand-600 font-medium hover:underline flex items-center gap-1">
                    Track Live <Activity size={12} />
                  </Link>
                </div>
                <div className="flex items-center gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <Users size={15} className="text-brand-500" />
                    <span className="text-slate-600">Current token: <strong className="text-slate-900">#{doctor.currentToken}</strong></span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Booking card */}
          <div className="lg:col-span-1">
            <div className="card p-6 sticky top-20">
              <h2 className="font-semibold text-slate-900 mb-1">Book Appointment</h2>
              {doctor.consultationFee && (
                <p className="text-2xl font-bold text-brand-600 mb-4">₹{doctor.consultationFee}
                  <span className="text-sm font-normal text-slate-500 ml-1">/consultation</span>
                </p>
              )}

              {!showBooking ? (
                <button
                  onClick={() => { if (!isAuthenticated) router.push('/auth/login'); else setShowBooking(true); }}
                  className="btn-primary w-full flex items-center justify-center gap-2"
                >
                  <Calendar size={15} /> Book Now
                </button>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Select Date & Time</label>
                    <input
                      type="datetime-local"
                      value={selectedDate}
                      onChange={e => setSelectedDate(e.target.value)}
                      min={new Date().toISOString().slice(0, 16)}
                      className="input text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1.5">Symptoms (optional)</label>
                    <textarea
                      value={symptoms}
                      onChange={e => setSymptoms(e.target.value)}
                      placeholder="Describe your symptoms..."
                      className="input text-sm h-20 resize-none"
                    />
                  </div>
                  <button onClick={handleBook} disabled={booking} className="btn-primary w-full flex items-center justify-center gap-2">
                    {booking ? <><Loader2 size={15} className="animate-spin" /> Booking...</> : 'Confirm Booking'}
                  </button>
                  <button onClick={() => setShowBooking(false)} className="btn-secondary w-full text-sm">Cancel</button>
                </div>
              )}

              <div className="mt-4 pt-4 border-t border-slate-100 space-y-2">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <Clock size={12} /> ~{doctor.avgConsultationTime} min consultation
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <CheckCircle size={12} /> Free cancellation before appointment
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
