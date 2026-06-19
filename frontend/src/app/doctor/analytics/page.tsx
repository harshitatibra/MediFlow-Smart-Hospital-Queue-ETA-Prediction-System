'use client';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { ArrowLeft, TrendingUp, Clock, Users, CheckCircle, Loader2 } from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import Navbar from '@/components/layout/Navbar';
import { analyticsApi } from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';

const COLORS = ['#2563eb', '#0d9488', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function DoctorAnalyticsPage() {
  const { user } = useAuthStore();
  const doctorId = user?.doctor?.id || '';

  const { data: analytics, isLoading } = useQuery({
    queryKey: ['doctor-analytics-full', doctorId],
    queryFn: async () => {
      const { data } = await analyticsApi.doctor(doctorId);
      return data;
    },
    enabled: !!doctorId,
  });

  if (isLoading) return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <Loader2 size={24} className="animate-spin text-brand-500" />
    </div>
  );

  const todayStats = [
    { name: 'Completed', value: analytics?.today?.completed || 0, color: '#10b981' },
    { name: 'Waiting', value: analytics?.today?.waiting || 0, color: '#f59e0b' },
    { name: 'Remaining', value: Math.max(0, (analytics?.today?.total || 0) - (analytics?.today?.completed || 0) - (analytics?.today?.waiting || 0)), color: '#e2e8f0' },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link href="/doctor/dashboard" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 mb-6">
          <ArrowLeft size={15} /> Back to Dashboard
        </Link>

        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">Your Analytics</h1>
          <p className="text-slate-500 text-sm mt-0.5">Today's performance overview</p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[
            { label: "Today's Patients", value: analytics?.today?.total || 0, icon: Users, color: 'text-brand-600 bg-brand-50', delta: '+12%' },
            { label: 'Completed', value: analytics?.today?.completed || 0, icon: CheckCircle, color: 'text-emerald-600 bg-emerald-50', delta: '+8%' },
            { label: 'Waiting Now', value: analytics?.today?.waiting || 0, icon: Clock, color: 'text-amber-600 bg-amber-50', delta: '' },
            { label: 'Avg Consult Time', value: `${analytics?.avgConsultationTime || 15}m`, icon: TrendingUp, color: 'text-violet-600 bg-violet-50', delta: '-2m' },
          ].map(s => (
            <div key={s.label} className="card p-5">
              <div className={`inline-flex p-2.5 rounded-xl ${s.color} mb-3`}>
                <s.icon size={16} />
              </div>
              <p className="text-2xl font-bold text-slate-900">{s.value}</p>
              <p className="text-xs text-slate-500 mt-0.5">{s.label}</p>
              {s.delta && (
                <p className={`text-xs font-medium mt-1 ${s.delta.startsWith('+') ? 'text-emerald-600' : 'text-red-500'}`}>
                  {s.delta} vs yesterday
                </p>
              )}
            </div>
          ))}
        </div>

        <div className="grid md:grid-cols-2 gap-5 mb-5">
          {/* Donut chart */}
          <div className="card p-6">
            <h2 className="font-semibold text-slate-900 mb-4">Today's Patient Distribution</h2>
            <div className="flex items-center gap-6">
              <ResponsiveContainer width={140} height={140}>
                <PieChart>
                  <Pie data={todayStats} cx="50%" cy="50%" innerRadius={40} outerRadius={65} paddingAngle={3} dataKey="value">
                    {todayStats.map((entry, i) => (
                      <Cell key={i} fill={entry.color} stroke="none" />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2.5 flex-1">
                {todayStats.map(s => (
                  <div key={s.name} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                      <span className="text-xs text-slate-600">{s.name}</span>
                    </div>
                    <span className="text-xs font-semibold text-slate-800">{s.value}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Estimated end time card */}
          <div className="card p-6">
            <h2 className="font-semibold text-slate-900 mb-4">Estimated Queue End</h2>
            <div className="text-center py-4">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-brand-50 mb-4">
                <Clock size={28} className="text-brand-600" />
              </div>
              {analytics?.estimatedEndTime ? (
                <>
                  <p className="text-3xl font-bold text-slate-900">
                    {new Date(analytics.estimatedEndTime).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                  </p>
                  <p className="text-sm text-slate-500 mt-1">Estimated end of today's queue</p>
                </>
              ) : (
                <p className="text-slate-400 text-sm">Queue not started</p>
              )}
            </div>
            <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-2 gap-3 text-center text-sm">
              <div>
                <p className="font-bold text-slate-900">{analytics?.avgConsultationTime || 15}m</p>
                <p className="text-xs text-slate-400">Avg per patient</p>
              </div>
              <div>
                <p className="font-bold text-slate-900">{analytics?.today?.waiting || 0}</p>
                <p className="text-xs text-slate-400">Still waiting</p>
              </div>
            </div>
          </div>
        </div>

        {/* Mock weekly trend */}
        <div className="card p-6">
          <h2 className="font-semibold text-slate-900 mb-4">Weekly Patient Flow</h2>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={[
              { day: 'Mon', patients: 18 }, { day: 'Tue', patients: 24 },
              { day: 'Wed', patients: 20 }, { day: 'Thu', patients: 28 },
              { day: 'Fri', patients: 32 }, { day: 'Sat', patients: 15 },
              { day: 'Sun', patients: 8 },
            ]}>
              <defs>
                <linearGradient id="patientGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#2563eb" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: 12 }} />
              <Area type="monotone" dataKey="patients" stroke="#2563eb" strokeWidth={2} fill="url(#patientGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
