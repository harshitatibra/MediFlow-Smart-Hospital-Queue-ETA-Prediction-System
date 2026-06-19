'use client';
import { useEffect, useState, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { ArrowLeft, Clock, MapPin, User, Timer, Navigation, Loader2, Bell } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import { appointmentApi, mapsApi } from '@/lib/api';
import { Appointment } from '@/types';
import { useAuthStore } from '@/store/auth.store';
import { useSocket } from '@/hooks/useSocket';
import { formatDate, formatTime, formatWaitTime, getStatusColor, getStatusLabel } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function AppointmentDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const { joinQueue, leaveQueue, joinPatient, onQueueUpdate, onPatientCalled, onDoctorDelayed } = useSocket();

  const [location, setLocation] = useState('');
  const [travelInfo, setTravelInfo] = useState<{ durationMinutes: number; durationText: string; departureTime: string } | null>(null);
  const [calculating, setCalculating] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const { data: appt, isLoading } = useQuery<Appointment>({
    queryKey: ['appointment', params.id],
    queryFn: async () => {
      const { data } = await appointmentApi.get(params.id as string);
      return data;
    },
    refetchInterval: 30000,
  });

  // Socket subscriptions
  useEffect(() => {
    if (!appt?.doctorId) return;
    joinQueue(appt.doctorId);
    if (user?.id) joinPatient(user.id);

    const unsub1 = onQueueUpdate(() => {
      queryClient.invalidateQueries({ queryKey: ['appointment', params.id] });
    });

    const unsub2 = onPatientCalled((data: unknown) => {
      const d = data as { message: string };
      toast.success(d.message || "It's your turn!", { duration: 8000, icon: '🏥' });
    });

    const unsub3 = onDoctorDelayed((data: unknown) => {
      const d = data as { message: string };
      toast(d.message || 'Doctor is running late', { icon: '⏳' });
      queryClient.invalidateQueries({ queryKey: ['appointment', params.id] });
    });

    return () => {
      leaveQueue(appt.doctorId);
      unsub1(); unsub2(); unsub3();
    };
  }, [appt?.doctorId, user?.id]);

  const calcTravel = async () => {
    if (!location || !appt?.liveETA) return;
    if (!appt.doctor?.hospital?.latitude) {
      toast.error('Hospital location not available');
      return;
    }
    setCalculating(true);
    try {
      const dest = `${appt.doctor.hospital.latitude},${appt.doctor.hospital.longitude}`;
      const { data } = await mapsApi.travelTime(location, dest, appt.liveETA);
      setTravelInfo(data);
    } catch {
      toast.error('Could not calculate travel time');
    } finally {
      setCalculating(false);
    }
  };

  const useGeolocation = () => {
    if (!navigator.geolocation) { toast.error('Geolocation not supported'); return; }
    navigator.geolocation.getCurrentPosition(
      pos => setLocation(`${pos.coords.latitude},${pos.coords.longitude}`),
      () => toast.error('Could not get location')
    );
  };

  const handleCancel = async () => {
    if (!confirm('Cancel this appointment?')) return;
    setCancelling(true);
    try {
      await appointmentApi.cancel(params.id as string);
      toast.success('Appointment cancelled');
      router.push('/patient/dashboard');
    } catch {
      toast.error('Failed to cancel');
    } finally {
      setCancelling(false);
    }
  };

  if (isLoading) return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <Loader2 size={24} className="animate-spin text-brand-500" />
    </div>
  );

  if (!appt) return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <p className="text-slate-500">Appointment not found</p>
    </div>
  );

  const patientsAhead = appt.patientsAhead ?? 0;
  const waitMinutes = patientsAhead * (appt.doctor?.avgConsultationTime || 15);
  const isActive = appt.status === 'CONFIRMED' || appt.status === 'IN_PROGRESS';
  const isWaiting = appt.queueEntry?.status === 'WAITING';

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
        <Link href="/patient/dashboard" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 mb-6">
          <ArrowLeft size={15} /> Back to dashboard
        </Link>

        {/* Status banner */}
        {appt.status === 'IN_PROGRESS' && (
          <div className="bg-brand-600 text-white rounded-2xl p-4 mb-5 flex items-center gap-3">
            <Bell size={20} />
            <div>
              <p className="font-semibold">It's your turn!</p>
              <p className="text-sm text-brand-200">Please proceed to the consultation room.</p>
            </div>
          </div>
        )}

        {/* Queue Token */}
        <div className="card p-6 mb-5 text-center">
          <p className="section-label mb-3">Your Queue Token</p>
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-3xl bg-brand-600 shadow-lg token-pop">
            <span className="text-3xl font-bold text-white">#{appt.queueToken}</span>
          </div>
          <div className="mt-3">
            <span className={`${getStatusColor(appt.status)} text-sm`}>{getStatusLabel(appt.status)}</span>
          </div>
        </div>

        {/* Live ETA */}
        {isWaiting && (
          <div className="card p-6 mb-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-slate-900">Live ETA</h2>
              <span className="flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 live-dot" /> LIVE
              </span>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 bg-brand-50 rounded-xl">
                <p className="text-2xl font-bold text-brand-600">{patientsAhead}</p>
                <p className="text-xs text-slate-500 mt-1">Patients ahead</p>
              </div>
              <div className="text-center p-4 bg-amber-50 rounded-xl">
                <p className="text-2xl font-bold text-amber-600">{formatWaitTime(waitMinutes)}</p>
                <p className="text-xs text-slate-500 mt-1">Estimated wait</p>
              </div>
            </div>
            {appt.liveETA && (
              <div className="mt-4 p-4 bg-slate-50 rounded-xl flex items-center gap-3">
                <Timer size={18} className="text-brand-500 flex-shrink-0" />
                <div>
                  <p className="text-sm font-semibold text-slate-900">Consultation at ~{formatTime(appt.liveETA)}</p>
                  <p className="text-xs text-slate-500">Based on current queue pace</p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Travel Time */}
        {isActive && (
          <div className="card p-6 mb-5">
            <h2 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
              <Navigation size={16} className="text-brand-500" /> Departure Recommendation
            </h2>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Your location (lat,lng) or use GPS"
                value={location}
                onChange={e => setLocation(e.target.value)}
                className="input text-sm flex-1"
              />
              <button onClick={useGeolocation} className="btn-secondary px-3 py-2 text-sm whitespace-nowrap">📍 GPS</button>
            </div>
            <button
              onClick={calcTravel}
              disabled={calculating || !location}
              className="btn-primary w-full mt-3 flex items-center justify-center gap-2"
            >
              {calculating ? <><Loader2 size={14} className="animate-spin" /> Calculating...</> : 'Calculate Travel Time'}
            </button>

            {travelInfo && (
              <div className="mt-4 p-4 bg-emerald-50 border border-emerald-100 rounded-xl space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-600">Travel time</span>
                  <span className="font-semibold text-slate-900">{travelInfo.durationText}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-600">Leave by</span>
                  <span className="font-bold text-emerald-700 text-base">{formatTime(travelInfo.departureTime)}</span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Appointment details */}
        <div className="card p-6 mb-5">
          <h2 className="font-semibold text-slate-900 mb-4">Appointment Details</h2>
          <div className="space-y-3">
            <DetailRow icon={User} label="Doctor" value={appt.doctor?.name || 'N/A'} />
            <DetailRow icon={Clock} label="Specialization" value={appt.doctor?.specialization || 'N/A'} />
            <DetailRow icon={Clock} label="Date & Time" value={formatDate(appt.appointmentDate)} />
            {appt.doctor?.hospital && (
              <DetailRow icon={MapPin} label="Hospital" value={`${appt.doctor.hospital.name}, ${appt.doctor.hospital.city}`} />
            )}
            {appt.symptoms && (
              <div className="pt-2 border-t border-slate-100">
                <p className="text-xs text-slate-400 mb-1">Symptoms</p>
                <p className="text-sm text-slate-700">{appt.symptoms}</p>
              </div>
            )}
          </div>
        </div>

        {/* Actions */}
        {isActive && (
          <div className="flex gap-3">
            <Link href={`/queue/${appt.doctorId}`} className="btn-secondary flex-1 flex items-center justify-center gap-2 text-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 live-dot" /> Live Queue
            </Link>
            <button onClick={handleCancel} disabled={cancelling} className="flex-1 btn-secondary text-red-600 text-sm flex items-center justify-center gap-2">
              {cancelling ? <Loader2 size={14} className="animate-spin" /> : null}
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function DetailRow({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3">
      <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center flex-shrink-0">
        <Icon size={14} className="text-slate-500" />
      </div>
      <div>
        <p className="text-xs text-slate-400">{label}</p>
        <p className="text-sm font-medium text-slate-800">{value}</p>
      </div>
    </div>
  );
}
