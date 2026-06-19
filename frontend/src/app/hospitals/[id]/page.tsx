'use client';
import { useParams } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { MapPin, Phone, Mail, Globe, Star, Clock, ChevronRight, ArrowLeft, Loader2, Building2, Users } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import { hospitalApi } from '@/lib/api';
import { Hospital } from '@/types';

export default function HospitalDetailPage() {
  const params = useParams();

  const { data: hospital, isLoading } = useQuery<Hospital>({
    queryKey: ['hospital', params.id],
    queryFn: async () => {
      const { data } = await hospitalApi.get(params.id as string);
      return data;
    },
  });

  if (isLoading) return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <Loader2 size={24} className="animate-spin text-brand-500" />
    </div>
  );

  if (!hospital) return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center">
      <p className="text-slate-500">Hospital not found</p>
    </div>
  );

  const availableDoctors = hospital.doctors?.filter(d => d.isAvailable) || [];
  const specializations = [...new Set(hospital.doctors?.map(d => d.specialization) || [])];

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link href="/hospitals" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 mb-6">
          <ArrowLeft size={15} /> Back to Hospitals
        </Link>

        {/* Hospital header */}
        <div className="card p-6 mb-5">
          <div className="flex items-start gap-5">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-teal-100 to-teal-50 flex items-center justify-center flex-shrink-0 shadow-sm">
              <Building2 size={28} className="text-teal-600" />
            </div>
            <div className="flex-1">
              <div className="flex items-start justify-between flex-wrap gap-2">
                <div>
                  <h1 className="text-xl font-bold text-slate-900">{hospital.name}</h1>
                  <p className="text-sm text-slate-500 flex items-center gap-1 mt-0.5">
                    <MapPin size={13} /> {hospital.address}, {hospital.city}, {hospital.state}
                    {hospital.pincode && ` - ${hospital.pincode}`}
                  </p>
                </div>
                {hospital.rating && (
                  <div className="flex items-center gap-1 text-amber-600 font-semibold">
                    <Star size={14} className="fill-amber-400" />
                    <span>{hospital.rating}</span>
                  </div>
                )}
              </div>

              {hospital.description && (
                <p className="text-sm text-slate-600 mt-3 leading-relaxed">{hospital.description}</p>
              )}

              {/* Contact */}
              <div className="flex flex-wrap gap-4 mt-4">
                {hospital.phone && (
                  <a href={`tel:${hospital.phone}`} className="flex items-center gap-1.5 text-sm text-slate-600 hover:text-brand-600">
                    <Phone size={13} /> {hospital.phone}
                  </a>
                )}
                {hospital.email && (
                  <a href={`mailto:${hospital.email}`} className="flex items-center gap-1.5 text-sm text-slate-600 hover:text-brand-600">
                    <Mail size={13} /> {hospital.email}
                  </a>
                )}
                {hospital.website && (
                  <a href={hospital.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-sm text-slate-600 hover:text-brand-600">
                    <Globe size={13} /> Website
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-4 mt-5 pt-5 border-t border-slate-100">
            <div className="text-center">
              <p className="text-xl font-bold text-slate-900">{hospital.doctors?.length || 0}</p>
              <p className="text-xs text-slate-500">Total Doctors</p>
            </div>
            <div className="text-center">
              <p className="text-xl font-bold text-emerald-600">{availableDoctors.length}</p>
              <p className="text-xs text-slate-500">Available Now</p>
            </div>
            <div className="text-center">
              <p className="text-xl font-bold text-brand-600">{specializations.length}</p>
              <p className="text-xs text-slate-500">Specializations</p>
            </div>
          </div>
        </div>

        {/* Specializations */}
        {specializations.length > 0 && (
          <div className="mb-5">
            <h2 className="text-base font-semibold text-slate-900 mb-3">Specializations</h2>
            <div className="flex flex-wrap gap-2">
              {specializations.map(s => (
                <Link
                  key={s}
                  href={`/doctors?specialization=${encodeURIComponent(s)}&hospitalId=${hospital.id}`}
                  className="badge badge-blue text-xs px-3 py-1.5 hover:bg-brand-100 transition-colors"
                >
                  {s}
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Doctors list */}
        <div>
          <h2 className="text-base font-semibold text-slate-900 mb-3">
            Our Doctors ({hospital.doctors?.length || 0})
          </h2>
          {!hospital.doctors?.length ? (
            <div className="card p-10 text-center">
              <Users size={32} className="text-slate-200 mx-auto mb-2" />
              <p className="text-slate-400 text-sm">No doctors listed yet</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-3">
              {hospital.doctors.map(doctor => (
                <Link key={doctor.id} href={`/doctors/${doctor.id}`} className="card-hover p-4 block">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-brand-50 flex items-center justify-center flex-shrink-0">
                      <span className="font-bold text-brand-600">{doctor.name[0]}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-slate-900 truncate">{doctor.name}</p>
                      <p className="text-xs text-brand-600">{doctor.specialization}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span className="text-xs text-slate-400 flex items-center gap-1">
                          <Clock size={10} /> {doctor.avgConsultationTime}m avg
                        </span>
                        {doctor.rating && (
                          <span className="text-xs text-amber-600 flex items-center gap-0.5">
                            <Star size={10} className="fill-amber-400" /> {doctor.rating}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      {doctor.isAvailable
                        ? <span className="badge badge-green text-[10px]">Available</span>
                        : <span className="badge badge-slate text-[10px]">Unavailable</span>}
                      {doctor.queueActive && (
                        <span className="flex items-center gap-1 text-[10px] text-emerald-600 font-medium">
                          <span className="w-1 h-1 rounded-full bg-emerald-500 live-dot" /> Queue on
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}
