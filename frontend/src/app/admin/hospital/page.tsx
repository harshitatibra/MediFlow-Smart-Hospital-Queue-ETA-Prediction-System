'use client';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { ArrowLeft, Loader2, Save } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import { hospitalApi } from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';
import { Hospital } from '@/types';
import toast from 'react-hot-toast';

export default function ManageHospitalPage() {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: '', description: '', address: '', city: '', state: '',
    pincode: '', phone: '', email: '', website: '',
  });
  const [hospitalId, setHospitalId] = useState('');
  const [loaded, setLoaded] = useState(false);

  const { isLoading } = useQuery<Hospital[]>({
    queryKey: ['hospitals'],
    queryFn: async () => {
      const { data } = await hospitalApi.list();
      const adminHospital = data.find((h: Hospital) => h.adminId === user?.id);
      if (!loaded) {
        if (adminHospital) {
          setHospitalId(adminHospital.id);
          setForm({
            name: adminHospital.name || '',
            description: adminHospital.description || '',
            address: adminHospital.address || '',
            city: adminHospital.city || '',
            state: adminHospital.state || '',
            pincode: adminHospital.pincode || '',
            phone: adminHospital.phone || '',
            email: adminHospital.email || '',
            website: adminHospital.website || '',
          });
        } else {
          // No hospital for this admin — keep form empty to allow creating a new hospital
          setHospitalId('');
          setForm({
            name: '', description: '', address: '', city: '', state: '',
            pincode: '', phone: '', email: '', website: '',
          });
        }
        setLoaded(true);
      }
      return data;
    },
  });

  const update = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hospitalId) {
      // Create hospital
      setSaving(true);
      try {
        await hospitalApi.create(form);
        toast.success('Hospital created!');
        queryClient.invalidateQueries({ queryKey: ['hospitals'] });
      } catch {
        toast.error('Failed to save hospital');
      } finally {
        setSaving(false);
      }
    } else {
      setSaving(true);
      try {
        await hospitalApi.update(hospitalId, form);
        toast.success('Hospital updated!');
        queryClient.invalidateQueries({ queryKey: ['hospitals'] });
      } catch {
        toast.error('Failed to update hospital');
      } finally {
        setSaving(false);
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
        <Link href="/admin/dashboard" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 mb-6">
          <ArrowLeft size={15} /> Back to Dashboard
        </Link>

        <div className="card p-8">
          <h1 className="text-xl font-bold text-slate-900 mb-6">
            {hospitalId ? 'Manage Hospital' : 'Register Hospital'}
          </h1>

          {isLoading ? (
            <div className="flex justify-center py-10"><Loader2 className="animate-spin text-brand-500" /></div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Hospital Name *</label>
                <input value={form.name} onChange={e => update('name', e.target.value)} className="input" placeholder="City General Hospital" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Description</label>
                <textarea value={form.description} onChange={e => update('description', e.target.value)} className="input h-24 resize-none" placeholder="Brief description of the hospital..." />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Address *</label>
                <input value={form.address} onChange={e => update('address', e.target.value)} className="input" placeholder="123 Main Street" required />
              </div>
              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">City *</label>
                  <input value={form.city} onChange={e => update('city', e.target.value)} className="input" placeholder="Mumbai" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">State *</label>
                  <input value={form.state} onChange={e => update('state', e.target.value)} className="input" placeholder="Maharashtra" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Pincode</label>
                  <input value={form.pincode} onChange={e => update('pincode', e.target.value)} className="input" placeholder="400001" />
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Phone</label>
                  <input value={form.phone} onChange={e => update('phone', e.target.value)} className="input" placeholder="+91 98765 43210" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Email</label>
                  <input type="email" value={form.email} onChange={e => update('email', e.target.value)} className="input" placeholder="info@hospital.com" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Website</label>
                <input type="url" value={form.website} onChange={e => update('website', e.target.value)} className="input" placeholder="https://hospital.com" />
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" disabled={saving} className="btn-primary flex items-center gap-2">
                  {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
                  {hospitalId ? 'Save Changes' : 'Register Hospital'}
                </button>
                <Link href="/admin/dashboard" className="btn-secondary">Cancel</Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
