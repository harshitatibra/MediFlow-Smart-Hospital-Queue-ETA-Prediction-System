'use client';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { Search, MapPin, Users, Star, ChevronRight, Loader2, Building2 } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { hospitalApi } from '@/lib/api';
import { Hospital } from '@/types';

export default function HospitalsPage() {
  const [query, setQuery] = useState('');
  const [city, setCity] = useState('');

  const { data: hospitals, isLoading } = useQuery<Hospital[]>({
    queryKey: ['hospitals', 'search', query, city],
    queryFn: async () => {
      const params: Record<string, string> = {};
      if (query) params.q = query;
      if (city) params.city = city;
      const { data } = Object.keys(params).length
        ? await hospitalApi.search(params)
        : await hospitalApi.list();
      return data;
    },
  });

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">Find Hospitals</h1>
          <p className="text-slate-500 text-sm mt-1">Browse hospitals and clinics near you</p>
        </div>

        {/* Filters */}
        <div className="card p-4 mb-6">
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="relative">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search hospitals..."
                value={query}
                onChange={e => setQuery(e.target.value)}
                className="input pl-9"
              />
            </div>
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

        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 size={24} className="animate-spin text-brand-500" />
          </div>
        ) : !hospitals?.length ? (
          <div className="card p-16 text-center">
            <Building2 size={40} className="text-slate-200 mx-auto mb-3" />
            <p className="text-slate-500">No hospitals found.</p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {hospitals.map(h => <HospitalCard key={h.id} hospital={h} />)}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}

function HospitalCard({ hospital }: { hospital: Hospital }) {
  const activeDoctors = hospital.doctors?.filter(d => d.isAvailable).length || 0;

  return (
    <Link href={`/hospitals/${hospital.id}`} className="card-hover p-5 block">
      <div className="flex items-start gap-4">
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-teal-100 to-teal-50 flex items-center justify-center flex-shrink-0">
          <Building2 size={24} className="text-teal-600" />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-slate-900">{hospital.name}</h3>
            {hospital.rating && (
              <span className="flex items-center gap-0.5 text-xs font-semibold text-amber-600 flex-shrink-0">
                <Star size={11} className="fill-amber-400" /> {hospital.rating}
              </span>
            )}
          </div>
          <p className="text-sm text-slate-500 flex items-center gap-1 mt-0.5">
            <MapPin size={12} /> {hospital.address}, {hospital.city}
          </p>
          {hospital.description && (
            <p className="text-xs text-slate-400 mt-1.5 line-clamp-2">{hospital.description}</p>
          )}
          <div className="flex items-center gap-3 mt-3">
            <span className="flex items-center gap-1 text-xs text-slate-500">
              <Users size={12} /> {hospital._count?.doctors || hospital.doctors?.length || 0} doctors
            </span>
            {activeDoctors > 0 && (
              <span className="badge badge-green">{activeDoctors} available</span>
            )}
          </div>
        </div>
        <ChevronRight size={15} className="text-slate-300 flex-shrink-0 mt-1" />
      </div>
    </Link>
  );
}
