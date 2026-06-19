'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { Users, Clock, Activity, Pause, ArrowLeft, Loader2 } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import { queueApi } from '@/lib/api';
import { LiveQueueData } from '@/types';
import { useSocket } from '@/hooks/useSocket';
import { formatWaitTime } from '@/lib/utils';

export default function LiveQueuePage() {
  const params = useParams();
  const queryClient = useQueryClient();
  const { joinQueue, leaveQueue, onQueueUpdate, onQueuePaused, onDoctorDelayed } = useSocket();
  const [delayMsg, setDelayMsg] = useState('');

  const { data: queue, isLoading } = useQuery<LiveQueueData>({
    queryKey: ['live-queue', params.doctorId],
    queryFn: async () => {
      const { data } = await queueApi.live(params.doctorId as string);
      return data;
    },
    refetchInterval: 10000,
  });

  useEffect(() => {
    const doctorId = params.doctorId as string;
    joinQueue(doctorId);

    const unsub1 = onQueueUpdate(() => {
      queryClient.invalidateQueries({ queryKey: ['live-queue', doctorId] });
    });
    const unsub2 = onQueuePaused((d: unknown) => {
      const data = d as { paused: boolean };
      queryClient.invalidateQueries({ queryKey: ['live-queue', doctorId] });
    });
    const unsub3 = onDoctorDelayed((d: unknown) => {
      const data = d as { message: string };
      setDelayMsg(data.message);
      setTimeout(() => setDelayMsg(''), 10000);
    });

    return () => {
      leaveQueue(doctorId);
      unsub1(); unsub2(); unsub3();
    };
  }, [params.doctorId]);

  if (isLoading) return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <Loader2 size={24} className="animate-spin text-brand-500" />
    </div>
  );

  const doctor = queue?.doctor;
  const current = queue?.currentPatient;
  const waiting = queue?.waitingPatients || [];

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
        <Link href="/doctors" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 mb-6">
          <ArrowLeft size={15} /> Back
        </Link>

        {/* Doctor header */}
        <div className="card p-5 mb-5">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-bold text-slate-900 text-lg">{doctor?.name}</h1>
            </div>
            <div className="flex items-center gap-2">
              {doctor?.queuePaused ? (
                <span className="flex items-center gap-1.5 badge badge-amber">
                  <Pause size={10} /> Paused
                </span>
              ) : doctor?.queueActive ? (
                <span className="flex items-center gap-1.5 badge badge-green">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 live-dot" /> Active
                </span>
              ) : (
                <span className="badge badge-slate">Inactive</span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-4 mt-3 text-sm text-slate-500">
            <span className="flex items-center gap-1"><Users size={13} /> {queue?.totalWaiting} waiting</span>
            <span className="flex items-center gap-1"><Clock size={13} /> ~{queue?.estimatedWaitPerPatient} min/patient</span>
            <span className="flex items-center gap-1.5">
              <Activity size={13} />
              <span className="text-xs font-semibold text-slate-400">LIVE</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 live-dot" />
            </span>
          </div>
        </div>

        {/* Delay alert */}
        {delayMsg && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-5 text-sm text-amber-700 font-medium animate-fade-in">
            ⏳ {delayMsg}
          </div>
        )}

        {/* Current patient */}
        {current && (
          <div className="mb-5">
            <p className="section-label mb-2">Now Consulting</p>
            <div className="card p-5 border-brand-200 bg-gradient-to-r from-brand-50 to-white">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-brand-600 flex items-center justify-center shadow-sm flex-shrink-0">
                  <span className="text-xl font-bold text-white">#{current.appointment?.queueToken}</span>
                </div>
                <div>
                  <p className="font-semibold text-slate-900">{current.appointment?.patient?.name}</p>
                  <p className="text-sm text-brand-600 font-medium">In Consultation</p>
                  {current.actualStartTime && (
                    <p className="text-xs text-slate-400 mt-0.5">
                      Started at {new Date(current.actualStartTime).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Waiting list */}
        <div>
          <p className="section-label mb-2">Waiting Queue ({waiting.length})</p>
          {waiting.length === 0 ? (
            <div className="card p-8 text-center">
              <p className="text-slate-400 text-sm">No patients currently waiting</p>
            </div>
          ) : (
            <div className="space-y-2">
              {waiting.map((entry, idx) => {
                const waitMins = idx * (queue?.estimatedWaitPerPatient || 15);
                return (
                  <div key={entry.id} className="card p-4 flex items-center gap-4 animate-slide-up">
                    <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-slate-100 flex-shrink-0">
                      <span className="text-sm font-bold text-slate-600">#{entry.appointment?.queueToken}</span>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-slate-800">{entry.appointment?.patient?.name}</p>
                      <p className="text-xs text-slate-400">Position {entry.position}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold text-amber-600">{formatWaitTime(waitMins)}</p>
                      <p className="text-xs text-slate-400">est. wait</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <p className="text-center text-xs text-slate-400 mt-6 flex items-center justify-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 live-dot" />
          Auto-updates every 10 seconds
        </p>
      </div>
    </div>
  );
}
