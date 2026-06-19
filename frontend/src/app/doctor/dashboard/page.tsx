'use client';
import { useEffect, useState } from 'react';
import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query';
import Link from 'next/link';
import {
  Play, Pause, SkipForward, CheckCircle, Clock, Users,
  Activity, Timer, ChevronRight, Loader2, AlertCircle
} from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import { queueApi, analyticsApi } from '@/lib/api';
import { LiveQueueData } from '@/types';
import { useAuthStore } from '@/store/auth.store';
import { useSocket } from '@/hooks/useSocket';
import { formatWaitTime } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function DoctorDashboard() {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const doctorId = user?.doctor?.id || '';
  const { joinDoctor, onQueueUpdate } = useSocket();

  useEffect(() => {
    if (!doctorId) return;
    joinDoctor(doctorId);
    const unsub = onQueueUpdate(() => {
      queryClient.invalidateQueries({ queryKey: ['doctor-queue', doctorId] });
      queryClient.invalidateQueries({ queryKey: ['doctor-analytics', doctorId] });
    });
    return unsub;
  }, [doctorId]);

  const { data: queue, isLoading } = useQuery<LiveQueueData>({
    queryKey: ['doctor-queue', doctorId],
    queryFn: async () => {
      const { data } = await queueApi.live(doctorId);
      return data;
    },
    enabled: !!doctorId,
    refetchInterval: 15000,
  });

  const { data: analytics } = useQuery({
    queryKey: ['doctor-analytics', doctorId],
    queryFn: async () => {
      const { data } = await analyticsApi.doctor(doctorId);
      return data;
    },
    enabled: !!doctorId,
  });

  const startMutation = useMutation({
    mutationFn: () => queueApi.start(doctorId),
    onSuccess: () => {
      toast.success('Queue started!');
      queryClient.invalidateQueries({ queryKey: ['doctor-queue', doctorId] });
    },
  });

  const pauseMutation = useMutation({
    mutationFn: (paused: boolean) => queueApi.pause(doctorId, paused),
    onSuccess: (_, paused) => {
      toast(paused ? 'Queue paused' : 'Queue resumed');
      queryClient.invalidateQueries({ queryKey: ['doctor-queue', doctorId] });
    },
  });

  const nextMutation = useMutation({
    mutationFn: () => queueApi.next(doctorId),
    onSuccess: (res) => {
      if (res.data.done) toast('No more patients today', { icon: '🎉' });
      else toast.success(`Called token #${res.data.patient?.appointment?.queueToken}`);
      queryClient.invalidateQueries({ queryKey: ['doctor-queue', doctorId] });
    },
  });

  const skipMutation = useMutation({
    mutationFn: (entryId: string) => queueApi.skip(entryId),
    onSuccess: () => {
      toast('Patient skipped');
      queryClient.invalidateQueries({ queryKey: ['doctor-queue', doctorId] });
    },
  });

  if (!user?.doctor) return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <div className="card p-8 text-center max-w-sm">
        <AlertCircle size={32} className="text-amber-400 mx-auto mb-3" />
        <p className="text-slate-700 font-medium mb-2">No doctor profile linked</p>
        <p className="text-sm text-slate-500">Please contact your hospital admin to link your account.</p>
      </div>
    </div>
  );

  const doctor = queue?.doctor;
  const current = queue?.currentPatient;
  const waiting = queue?.waitingPatients || [];
  const isActive = doctor?.queueActive;
  const isPaused = doctor?.queuePaused;

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Queue Dashboard</h1>
            <p className="text-slate-500 text-sm mt-0.5">{user.doctor.hospital?.name}</p>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/doctor/analytics" className="btn-secondary text-sm">Analytics</Link>
            {!isActive ? (
              <button
                onClick={() => startMutation.mutate()}
                disabled={startMutation.isPending}
                className="btn-primary flex items-center gap-2 text-sm"
              >
                {startMutation.isPending ? <Loader2 size={14} className="animate-spin" /> : <Play size={14} />}
                Start Queue
              </button>
            ) : (
              <button
                onClick={() => pauseMutation.mutate(!isPaused)}
                disabled={pauseMutation.isPending}
                className="btn-secondary flex items-center gap-2 text-sm"
              >
                {isPaused ? <Play size={14} /> : <Pause size={14} />}
                {isPaused ? 'Resume' : 'Pause'}
              </button>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[
            { label: "Today's Total", value: analytics?.today?.total || 0, icon: Users, color: 'bg-brand-50 text-brand-600' },
            { label: 'Completed', value: analytics?.today?.completed || 0, icon: CheckCircle, color: 'bg-emerald-50 text-emerald-600' },
            { label: 'Waiting', value: waiting.length, icon: Clock, color: 'bg-amber-50 text-amber-600' },
            { label: 'Avg Consult', value: `${analytics?.avgConsultationTime || 15}m`, icon: Timer, color: 'bg-violet-50 text-violet-600' },
          ].map(s => (
            <div key={s.label} className="card p-4">
              <div className={`inline-flex p-2 rounded-lg ${s.color} mb-2`}>
                <s.icon size={15} />
              </div>
              <p className="text-2xl font-bold text-slate-900">{s.value}</p>
              <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-5">
          {/* Current patient */}
          <div className="lg:col-span-1 space-y-5">
            <div className="card p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-slate-900">Now Consulting</h2>
                {isActive && !isPaused && (
                  <span className="flex items-center gap-1 text-xs font-semibold text-emerald-600">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 live-dot" /> Live
                  </span>
                )}
              </div>

              {current ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-brand-600 flex items-center justify-center shadow-sm">
                      <span className="text-lg font-bold text-white">#{current.appointment?.queueToken}</span>
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900">{current.appointment?.patient?.name}</p>
                      <p className="text-xs text-brand-600">In Consultation</p>
                    </div>
                  </div>

                  <button
                    onClick={() => nextMutation.mutate()}
                    disabled={nextMutation.isPending}
                    className="btn-primary w-full flex items-center justify-center gap-2"
                  >
                    {nextMutation.isPending ? <Loader2 size={14} className="animate-spin" /> : <SkipForward size={14} />}
                    Call Next Patient
                  </button>
                </div>
              ) : (
                <div className="text-center py-6">
                  <p className="text-slate-400 text-sm mb-3">No patient in consultation</p>
                  {isActive && waiting.length > 0 && (
                    <button
                      onClick={() => nextMutation.mutate()}
                      disabled={nextMutation.isPending}
                      className="btn-primary flex items-center justify-center gap-2 mx-auto"
                    >
                      <Play size={14} /> Call First Patient
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Estimated end time */}
            {analytics?.estimatedEndTime && (
              <div className="card p-4">
                <p className="section-label mb-2">Estimated End</p>
                <p className="text-xl font-bold text-slate-900">
                  {new Date(analytics.estimatedEndTime).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">Based on {waiting.length} waiting patients</p>
              </div>
            )}
          </div>

          {/* Queue list */}
          <div className="lg:col-span-2">
            <div className="card p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-slate-900">Waiting Queue ({waiting.length})</h2>
                <Activity size={15} className="text-slate-400" />
              </div>

              {waiting.length === 0 ? (
                <div className="text-center py-10">
                  <Users size={32} className="text-slate-200 mx-auto mb-2" />
                  <p className="text-slate-400 text-sm">No patients waiting</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {waiting.map((entry, idx) => {
                    const waitMins = idx * (queue?.estimatedWaitPerPatient || 15);
                    return (
                      <div key={entry.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors">
                        <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center flex-shrink-0">
                          <span className="text-xs font-bold text-slate-600">#{entry.appointment?.queueToken}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-slate-800 truncate">{entry.appointment?.patient?.name}</p>
                          <p className="text-xs text-slate-400">~{formatWaitTime(waitMins)} wait</p>
                        </div>
                        <button
                          onClick={() => skipMutation.mutate(entry.id)}
                          disabled={skipMutation.isPending}
                          className="text-xs text-slate-400 hover:text-red-500 px-2 py-1 rounded-lg hover:bg-red-50 transition-colors"
                        >
                          Skip
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
