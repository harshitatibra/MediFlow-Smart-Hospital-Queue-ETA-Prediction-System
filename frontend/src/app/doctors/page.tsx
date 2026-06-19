'use client';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Search, Star, Clock, MapPin, Filter, ChevronRight, Loader2 } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { doctorApi } from '@/lib/api';
import { Doctor } from '@/types';
import { SPECIALIZATIONS } from '@/lib/utils';

export default function DoctorsPage() {
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [specialization, setSpecialization] = useState('');
  const [city, setCity] = useState('');

  const { data: doctors, isLoading } = useQuery<Doctor[]>({
    queryKey: ['doctors', 'search', query, specialization, city],
    queryFn: async () => {
      const params: Record<string, string> = {};
      if (query) params.q = query;
      if (specialization) params.specialization = specialization;
      if (city) params.city = city;
      const { data } = await doctorApi.search(params);
      return data;
    },
  });

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">Find Doctors</h1>
          <p className="text-slate-500 text-sm mt-1">Search from 2,000+ verified doctors across all specializations</p>
        </div>

        {/* Filters */}
        <div className="card p-4 mb-6">
          <div className="grid sm:grid-cols-3 gap-3">
            <div className="relative sm:col-span-1">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Doctor name or condition"
                value={query}
                onChange={e => setQuery(e.target.value)}
                className="input pl-9"
              />
            </div>
            <select value={specialization} onChange={e => setSpecialization(e.target.value)} className="input">
              <option value="">All Specializations</option>
              {SPECIALIZATIONS.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <div className="relative">
              <MapPin size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="City"
                value={city}
                onChange={e => setCity(e.target.value)}
                className="input pl-9"
              />
            </div>
          </div>
        </div>

        {/* Results */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 size={24} className="animate-spin text-brand-500" />
          </div>
        ) : !doctors?.length ? (
          <div className="text-center py-20 card">
            <p className="text-slate-500">No doctors found. Try adjusting your search.</p>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-sm text-slate-500">{doctors.length} doctors found</p>
            {doctors.map(doctor => (
              <DoctorCard key={doctor.id} doctor={doctor} />
            ))}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}

function DoctorCard({ doctor }: { doctor: Doctor }) {
  return (
    <Link href={`/doctors/${doctor.id}`} className="card-hover p-5 flex items-start gap-4 block">
      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-100 to-brand-50 flex items-center justify-center flex-shrink-0">
        <span className="text-xl font-bold text-brand-600">{doctor.name[0]}</span>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-semibold text-slate-900">{doctor.name}</h3>
            <p className="text-sm text-brand-600 font-medium">{doctor.specialization}</p>
          </div>
          <div className="flex flex-col items-end gap-1 flex-shrink-0">
            {doctor.isAvailable ? (
              <span className="badge badge-green">Available</span>
            ) : (
              <span className="badge badge-slate">Unavailable</span>
            )}
            {doctor.queueActive && (
              <span className="flex items-center gap-1 text-xs text-emerald-600 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 live-dot" />
                Queue Active
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center flex-wrap gap-3 mt-2">
          {doctor.hospital && (
            <span className="flex items-center gap-1 text-xs text-slate-500">
              <MapPin size={12} /> {doctor.hospital.name}, {doctor.hospital.city}
            </span>
          )}
          <span className="flex items-center gap-1 text-xs text-slate-500">
            <Clock size={12} /> {doctor.avgConsultationTime} min avg
          </span>
          {doctor.experience > 0 && (
            <span className="text-xs text-slate-500">{doctor.experience} yrs exp</span>
          )}
          {doctor.rating && (
            <span className="flex items-center gap-0.5 text-xs text-amber-600 font-medium">
              <Star size={11} className="fill-amber-400" /> {doctor.rating}
            </span>
          )}
          {doctor.consultationFee && (
            <span className="text-xs font-medium text-slate-700">₹{doctor.consultationFee}</span>
          )}
        </div>
      </div>
      <ChevronRight size={16} className="text-slate-300 flex-shrink-0 mt-1" />
    </Link>
  );
}
