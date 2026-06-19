'use client';
import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import {
  Users, TrendingUp, Clock, AlertCircle, Building2, UserPlus,
  BarChart3, Activity, Loader2, Star,
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import Navbar from '@/components/layout/Navbar';
import api, { analyticsApi, hospitalApi, doctorApi } from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';
import { Hospital, Doctor } from '@/types';
import toast from 'react-hot-toast';

export default function AdminDashboard() {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const [analyticsDays, setAnalyticsDays] = useState(30);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const { data: hospitals } = useQuery<Hospital[]>({
    queryKey: ['hospitals'],
    queryFn: async () => {
      const { data } = await hospitalApi.list();
      return data;
    },
  });

  const adminHospital = hospitals?.find((h) => h.adminId === user?.id) || hospitals?.[0];

  const { data: analytics, isLoading } = useQuery({
    queryKey: ['hospital-analytics', adminHospital?.id, analyticsDays],
    queryFn: async () => {
      const { data } = await analyticsApi.hospital(adminHospital!.id, analyticsDays);
      return data;
    },
    enabled: !!adminHospital?.id,
  });

  const { data: doctors } = useQuery<Doctor[]>({
    queryKey: ['hospital-doctors', adminHospital?.id],
    queryFn: async () => {
      const { data } = await doctorApi.byHospital(adminHospital!.id);
      return data;
    },
    enabled: !!adminHospital?.id,
  });

  const handleDeleteDoctor = async (doctorId: string, doctorName: string) => {
    if (!confirm(`Are you sure you want to delete ${doctorName}? This will also delete all their appointments.`)) return;
    setDeletingId(doctorId);
    try {
      await api.delete(`/doctors/${doctorId}`);
      toast.success('Doctor deleted');
      queryClient.invalidateQueries({ queryKey: ['hospital-doctors', adminHospital?.id] });
    } catch {
      toast.error('Failed to delete doctor');
    } finally {
      setDeletingId(null);
    }
  };

  const summary = analytics?.summary;

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Hospital Admin</h1>
            <p className="text-slate-500 text-sm mt-0.5">{adminHospital?.name || 'Loading...'}</p>
          </div>
          <div className="flex gap-2">
            <Link href="/admin/doctors/add" className="btn-secondary text-sm flex items-center gap-2">
              <UserPlus size={14} /> Add Doctor
            </Link>
            <Link href="/admin/hospital" className="btn-primary text-sm flex items-center gap-2">
              <Building2 size={14} /> Manage Hospital
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-6">
          {[
            { label: 'Total Appts', value: summary?.totalAppointments ?? '—', icon: Users, color: 'text-brand-600 bg-brand-50' },
            { label: 'Completed', value: summary?.completedAppointments ?? '—', icon: Activity, color: 'text-emerald-600 bg-emerald-50' },
            { label: 'Cancelled', value: summary?.cancelledAppointments ?? '—', icon: AlertCircle, color: 'text-red-500 bg-red-50' },
            { label: 'Completion %', value: summary ? `${summary.completionRate}%` : '—', icon: TrendingUp, color: 'text-violet-600 bg-violet-50' },
            { label: 'Cancel Rate', value: summary ? `${summary.cancellationRate}%` : '—', icon: BarChart3, color: 'text-amber-600 bg-amber-50' },
            { label: 'Avg Wait', value: summary ? `${summary.avgWaitTime}m` : '—', icon: Clock, color: 'text-teal-600 bg-teal-50' },
          ].map((s) => (
            <div key={s.label} className="card p-4">
              <div className={`inline-flex p-2 rounded-lg ${s.color} mb-2`}>
                <s.icon size={14} />
              </div>
              <p className="text-xl font-bold text-slate-900">{s.value}</p>
              <p className="text-xs text-slate-500 mt-0.5 leading-tight">{s.label}</p>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-2 mb-5">
          <span className="text-sm text-slate-500">Period:</span>
          {[7, 14, 30, 90].map((d) => (
            <button
              key={d}
              onClick={() => setAnalyticsDays(d)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                analyticsDays === d
                  ? 'bg-brand-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:border-brand-300'
              }`}
            >
              {d}d
            </button>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 card p-6">
            <h2 className="font-semibold text-slate-900 mb-4">Appointment Trend</h2>
            {isLoading ? (
              <div className="flex items-center justify-center h-48">
                <Loader2 className="animate-spin text-brand-500" />
              </div>
            ) : analytics?.appointmentsByDay?.length ? (
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={analytics.appointmentsByDay}>
                  <defs>
                    <linearGradient id="apptGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563eb" stopOpacity={0.12} />
                      <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94a3b8' }} tickFormatter={(v) => v.slice(5)} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: 12 }} />
                  <Area type="monotone" dataKey="count" stroke="#2563eb" strokeWidth={2} fill="url(#apptGrad)" name="Appointments" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex items-center justify-center h-48 text-slate-400 text-sm">No data yet</div>
            )}
          </div>

          <div className="card p-6">
            <h2 className="font-semibold text-slate-900 mb-4">Busiest Doctors</h2>
            {analytics?.busiestDoctors?.length ? (
              <div className="space-y-3">
                {analytics.busiestDoctors.map((doc: { id: string; name: string; specialization: string; appointments: number }, i: number) => (
                  <div key={doc.id} className="flex items-center gap-3">
                    <span className="text-xs font-bold text-slate-400 w-4">{i + 1}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-800 truncate">{doc.name}</p>
                      <p className="text-xs text-slate-400">{doc.specialization}</p>
                    </div>
                    <span className="text-sm font-bold text-brand-600">{doc.appointments}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-slate-400 text-sm text-center py-6">No data</p>
            )}
          </div>
        </div>

        <div className="mt-5 card p-6">
          <h2 className="font-semibold text-slate-900 mb-4">Completion vs Cancellation Rate</h2>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart
              data={[
                { metric: 'Completion Rate', value: summary?.completionRate || 0 },
                { metric: 'Cancellation Rate', value: summary?.cancellationRate || 0 },
              ]}
              layout="vertical"
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
              <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={(v) => `${v}%`} />
              <YAxis type="category" dataKey="metric" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} width={130} />
              <Tooltip formatter={(v) => [`${v}%`]} contentStyle={{ borderRadius: '12px', border: '1px solid #e2e8f0', fontSize: 12 }} />
              <Bar dataKey="value" radius={[0, 8, 8, 0]}>
                {[{ fill: '#10b981' }, { fill: '#ef4444' }].map((entry, i) => (
                  <Cell key={i} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="mt-5 card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-900">Doctors ({doctors?.length || 0})</h2>
            <Link href="/admin/doctors/add" className="text-sm text-brand-600 hover:underline flex items-center gap-1">
              + Add Doctor
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="text-left py-2.5 px-2 text-xs font-semibold text-slate-400">Doctor</th>
                  <th className="text-left py-2.5 px-2 text-xs font-semibold text-slate-400">Specialization</th>
                  <th className="text-left py-2.5 px-2 text-xs font-semibold text-slate-400">Status</th>
                  <th className="text-left py-2.5 px-2 text-xs font-semibold text-slate-400">Queue</th>
                  <th className="text-left py-2.5 px-2 text-xs font-semibold text-slate-400">Rating</th>
                  <th className="text-left py-2.5 px-2 text-xs font-semibold text-slate-400"></th>
                </tr>
              </thead>
              <tbody>
                {doctors?.map((doctor) => (
                  <tr key={doctor.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                    <td className="py-3 px-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-brand-50 flex items-center justify-center">
                          <span className="text-xs font-bold text-brand-600">{doctor.name[0]}</span>
                        </div>
                        <span className="font-medium text-slate-800">{doctor.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-2 text-slate-600">{doctor.specialization}</td>
                    <td className="py-3 px-2">
                      {doctor.isAvailable
                        ? <span className="badge badge-green">Available</span>
                        : <span className="badge badge-slate">Off</span>}
                    </td>
                    <td className="py-3 px-2">
                      {doctor.queueActive
                        ? <span className="flex items-center gap-1 text-xs text-emerald-600 font-medium"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500 live-dot" />Active</span>
                        : <span className="text-xs text-slate-400">—</span>}
                    </td>
                    <td className="py-3 px-2">
                      {doctor.rating && (
                        <span className="flex items-center gap-0.5 text-xs text-amber-600 font-medium">
                          <Star size={11} className="fill-amber-400" /> {doctor.rating}
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-2">
                      <button
                        onClick={() => handleDeleteDoctor(doctor.id, doctor.name)}
                        disabled={deletingId === doctor.id}
                        className="text-xs text-red-500 hover:text-red-700 px-2 py-1 rounded-lg hover:bg-red-50 transition-colors disabled:opacity-50"
                      >
                        {deletingId === doctor.id ? 'Deleting...' : 'Delete'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
