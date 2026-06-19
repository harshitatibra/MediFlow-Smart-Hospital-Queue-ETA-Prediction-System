'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Loader2 } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import { doctorApi, hospitalApi } from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';
import { Hospital } from '@/types';
import { SPECIALIZATIONS } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function AddDoctorPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '', specialization: '', experience: 0, qualification: '',
    bio: '', avgConsultationTime: 15, consultationFee: 500, hospitalId: '',
  });

  const { data: hospitals } = useQuery<Hospital[]>({
    queryKey: ['hospitals'],
    queryFn: async () => { const { data } = await hospitalApi.list(); return data; },
  });

  const adminHospital = hospitals?.find(h => h.adminId === user?.id) || hospitals?.[0];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await doctorApi.create({ ...form, hospitalId: form.hospitalId || adminHospital?.id });
      toast.success('Doctor added successfully!');
      router.push('/admin/dashboard');
    } catch (err: unknown) {
      toast.error((err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Failed to add doctor');
    } finally {
      setLoading(false);
    }
  };

  const update = (k: string, v: string | number) => setForm(f => ({ ...f, [k]: v }));

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
        <Link href="/admin/dashboard" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 mb-6">
          <ArrowLeft size={15} /> Back to Dashboard
        </Link>
        <div className="card p-8">
          <h1 className="text-xl font-bold text-slate-900 mb-6">Add New Doctor</h1>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Full Name *</label>
                <input value={form.name} onChange={e => update('name', e.target.value)} className="input" placeholder="Dr. John Smith" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Specialization *</label>
                <select value={form.specialization} onChange={e => update('specialization', e.target.value)} className="input" required>
                  <option value="">Select specialization</option>
                  {SPECIALIZATIONS.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Experience (years)</label>
                <input type="number" min={0} value={form.experience} onChange={e => update('experience', +e.target.value)} className="input" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Qualification</label>
                <input value={form.qualification} onChange={e => update('qualification', e.target.value)} className="input" placeholder="MBBS, MD" />
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Avg Consultation Time (min)</label>
                <input type="number" min={5} max={60} value={form.avgConsultationTime} onChange={e => update('avgConsultationTime', +e.target.value)} className="input" />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Consultation Fee (₹)</label>
                <input type="number" min={0} value={form.consultationFee} onChange={e => update('consultationFee', +e.target.value)} className="input" />
              </div>
            </div>
            {hospitals && hospitals.length > 1 && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Hospital</label>
                <select value={form.hospitalId} onChange={e => update('hospitalId', e.target.value)} className="input">
                  <option value="">Select hospital</option>
                  {hospitals.map(h => <option key={h.id} value={h.id}>{h.name}</option>)}
                </select>
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Bio</label>
              <textarea value={form.bio} onChange={e => update('bio', e.target.value)} className="input h-24 resize-none" placeholder="Doctor's professional background..." />
            </div>
            <div className="flex gap-3 pt-2">
              <button type="submit" disabled={loading} className="btn-primary flex items-center gap-2">
                {loading ? <><Loader2 size={14} className="animate-spin" /> Adding...</> : 'Add Doctor'}
              </button>
              <Link href="/admin/dashboard" className="btn-secondary">Cancel</Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
