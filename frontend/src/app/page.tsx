'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Activity, Search, Clock, Users, TrendingUp, MapPin, Star,
  CheckCircle, ArrowRight, Zap, Shield, Bell, ChevronRight,
  Calendar, Smartphone, BarChart3, Timer
} from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';

const STATS = [
  { label: 'Hospitals', value: '500+' },
  { label: 'Doctors', value: '2,000+' },
  { label: 'Patients Served', value: '1M+' },
  { label: 'Avg Wait Reduction', value: '60%' },
];

const FEATURES = [
  {
    icon: Clock,
    color: 'bg-brand-50 text-brand-600',
    title: 'Real-Time Queue Tracking',
    desc: 'See exactly where you are in the queue. Live updates without refreshing. Know your turn before you arrive.',
  },
  {
    icon: Zap,
    color: 'bg-teal-50 text-teal-600',
    title: 'Smart ETA Prediction',
    desc: 'AI-powered wait time prediction based on consultation pace, patient flow, and real-time adjustments.',
  },
  {
    icon: MapPin,
    color: 'bg-violet-50 text-violet-600',
    title: 'Departure Recommendations',
    desc: 'Get notified exactly when to leave home. We calculate travel time so you arrive just in time.',
  },
  {
    icon: Bell,
    color: 'bg-amber-50 text-amber-600',
    title: 'Instant Notifications',
    desc: 'Real-time alerts when your turn is approaching, when the doctor is delayed, or queue changes.',
  },
  {
    icon: BarChart3,
    color: 'bg-rose-50 text-rose-600',
    title: 'Hospital Analytics',
    desc: 'Deep insights into patient flow, busiest hours, average consultation time, and queue efficiency.',
  },
  {
    icon: Shield,
    color: 'bg-emerald-50 text-emerald-600',
    title: 'Secure & Private',
    desc: 'Enterprise-grade security with encrypted data, role-based access, and HIPAA-conscious design.',
  },
];

const MOCK_QUEUE = [
  { token: 12, name: 'Ravi S.', wait: '~5 min', status: 'IN_CONSULTATION' },
  { token: 13, name: 'Priya M.', wait: '~20 min', status: 'WAITING' },
  { token: 14, name: 'Amit K.', wait: '~35 min', status: 'WAITING' },
  { token: 15, name: 'Sneha R.', wait: '~50 min', status: 'WAITING' },
];

const TESTIMONIALS = [
  {
    name: 'Dr. Rajesh Sharma',
    role: 'Cardiologist, Apollo Hospitals',
    avatar: 'R',
    color: 'bg-brand-100 text-brand-700',
    text: 'MediFlow transformed my OPD. Queue disputes are gone. Patients arrive on time, and I can focus on care instead of crowd management.',
  },
  {
    name: 'Meera Iyer',
    role: 'Patient, Bangalore',
    avatar: 'M',
    color: 'bg-teal-100 text-teal-700',
    text: 'I booked an appointment, got a queue token, and tracked my turn from home. No more 3-hour hospital waits. Absolute game changer.',
  },
  {
    name: 'Kavitha Nair',
    role: 'Hospital Administrator, Chennai',
    avatar: 'K',
    color: 'bg-violet-100 text-violet-700',
    text: 'Patient satisfaction scores went up 40% after deploying MediFlow. The analytics dashboard gives us insights we never had before.',
  },
];

export default function LandingPage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/doctors?q=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      router.push('/doctors');
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50/40 to-white">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-0 right-0 w-96 h-96 bg-brand-100/40 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
          <div className="absolute bottom-0 left-0 w-80 h-80 bg-teal-100/30 rounded-full blur-3xl translate-y-1/3 -translate-x-1/4" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-28">
          <div className="max-w-3xl mx-auto text-center">
            {/* Pill badge */}
            <div className="inline-flex items-center gap-2 bg-brand-50 border border-brand-100 rounded-full px-4 py-1.5 mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-brand-500 live-dot" />
              <span className="text-xs font-semibold text-brand-700">Live queue tracking now available</span>
            </div>

            <h1 className="text-5xl sm:text-6xl font-bold text-slate-900 leading-tight tracking-tight mb-6">
              Skip the Wait.{' '}
              <span className="text-brand-600 relative">
                Track Your Turn
                <svg className="absolute -bottom-1 left-0 w-full" viewBox="0 0 300 8" fill="none">
                  <path d="M0 6 Q150 0 300 6" stroke="#3b82f6" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.4"/>
                </svg>
              </span>
              {' '}Live.
            </h1>
            <p className="text-lg text-slate-500 max-w-2xl mx-auto mb-10 leading-relaxed">
              MediFlow intelligently manages hospital queues with real-time tracking, precise ETA prediction,
              and departure recommendations — so you only come when it's nearly your turn.
            </p>

            {/* Search */}
            <form onSubmit={handleSearch} className="flex gap-3 max-w-xl mx-auto mb-4">
              <div className="flex-1 relative">
                <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search doctors, specializations..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  className="input pl-10 py-3.5 shadow-sm"
                />
              </div>
              <button type="submit" className="btn-primary px-6 py-3.5 flex items-center gap-2 whitespace-nowrap">
                Search <ArrowRight size={15} />
              </button>
            </form>
            <p className="text-xs text-slate-400">
              Popular: <Link href="/doctors?q=Cardiology" className="text-brand-600 hover:underline">Cardiology</Link>
              {' · '}<Link href="/doctors?q=Dermatology" className="text-brand-600 hover:underline">Dermatology</Link>
              {' · '}<Link href="/doctors?q=Orthopedics" className="text-brand-600 hover:underline">Orthopedics</Link>
            </p>
          </div>

          {/* Stats */}
          <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto">
            {STATS.map(stat => (
              <div key={stat.label} className="card text-center py-5 px-4">
                <p className="text-2xl font-bold text-slate-900">{stat.value}</p>
                <p className="text-xs text-slate-500 mt-0.5 font-medium">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Live Queue Preview */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <p className="section-label mb-3">Live Queue Preview</p>
              <h2 className="text-3xl font-bold text-slate-900 mb-4">See exactly where you stand</h2>
              <p className="text-slate-500 leading-relaxed mb-6">
                Real-time queue updates delivered via WebSocket. No page refresh needed. Watch the queue move
                live and get pinged the moment your token is approaching.
              </p>
              <ul className="space-y-3 mb-8">
                {['Live position updates every few seconds', 'Get notified when 2 patients ahead', 'Smart departure time recommendations', 'Doctor delay alerts in real time'].map(item => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle size={16} className="text-emerald-500 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-slate-600">{item}</span>
                  </li>
                ))}
              </ul>
              <Link href="/auth/register" className="btn-primary inline-flex items-center gap-2">
                Try it free <ArrowRight size={15} />
              </Link>
            </div>

            {/* Queue card mockup */}
            <div className="card p-6 shadow-elevated">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <p className="font-semibold text-slate-900">Dr. Priya Mehta</p>
                  <p className="text-xs text-slate-500">Cardiology · Apollo Hospitals</p>
                </div>
                <div className="flex items-center gap-1.5 bg-emerald-50 border border-emerald-200 rounded-full px-3 py-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 live-dot" />
                  <span className="text-xs font-semibold text-emerald-700">LIVE</span>
                </div>
              </div>

              {/* Current patient */}
              <div className="bg-brand-50 border border-brand-100 rounded-xl p-4 mb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-brand-600 flex items-center justify-center">
                      <span className="text-white font-bold text-sm">#12</span>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">Ravi S.</p>
                      <p className="text-xs text-brand-600 font-medium">Currently in consultation</p>
                    </div>
                  </div>
                  <span className="badge badge-blue">Now</span>
                </div>
              </div>

              {/* Queue list */}
              <div className="space-y-2">
                {MOCK_QUEUE.slice(1).map((p, i) => (
                  <div key={p.token} className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-50 transition-colors">
                    <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0">
                      <span className="text-xs font-bold text-slate-600">#{p.token}</span>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-slate-700">{p.name}</p>
                    </div>
                    <span className="text-xs text-slate-400 font-medium">{p.wait}</span>
                  </div>
                ))}
              </div>

              <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                <span className="flex items-center gap-1.5"><Users size={12} /> 3 patients waiting</span>
                <span className="flex items-center gap-1.5"><Clock size={12} /> ~15 min avg</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ETA Prediction showcase */}
      <section className="py-20 bg-slate-50/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            {/* ETA Card */}
            <div className="card p-6 shadow-elevated order-2 md:order-1">
              <p className="section-label mb-4">Your ETA</p>
              <div className="text-center py-6">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-brand-50 border border-brand-100 mb-4">
                  <Timer size={32} className="text-brand-600" />
                </div>
                <p className="text-4xl font-bold text-slate-900 mb-1">5:30 PM</p>
                <p className="text-sm text-slate-500">Estimated consultation time</p>
              </div>

              <div className="grid grid-cols-3 gap-3 mt-2">
                {[
                  { label: 'Patients Ahead', value: '3', icon: Users, color: 'text-brand-600 bg-brand-50' },
                  { label: 'Est. Wait', value: '45 min', icon: Clock, color: 'text-amber-600 bg-amber-50' },
                  { label: 'Travel Time', value: '20 min', icon: MapPin, color: 'text-teal-600 bg-teal-50' },
                ].map(item => (
                  <div key={item.label} className="text-center p-3 bg-slate-50 rounded-xl">
                    <div className={`inline-flex p-2 rounded-lg ${item.color} mb-2`}>
                      <item.icon size={14} />
                    </div>
                    <p className="text-sm font-bold text-slate-900">{item.value}</p>
                    <p className="text-[11px] text-slate-500">{item.label}</p>
                  </div>
                ))}
              </div>

              <div className="mt-4 p-4 bg-emerald-50 border border-emerald-100 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center flex-shrink-0">
                    <MapPin size={16} className="text-emerald-600" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Leave by 5:05 PM</p>
                    <p className="text-xs text-slate-500">20 min travel + 5 min buffer</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="order-1 md:order-2">
              <p className="section-label mb-3">Smart ETA Engine</p>
              <h2 className="text-3xl font-bold text-slate-900 mb-4">Know when to leave, not just when to arrive</h2>
              <p className="text-slate-500 leading-relaxed mb-6">
                Our prediction engine accounts for patients ahead, doctor's consultation pace, historical data,
                and real-time delays to give you a precise departure recommendation.
              </p>
              <div className="bg-slate-900 rounded-xl p-4 font-mono text-sm mb-6">
                <p className="text-slate-500 text-xs mb-2">// ETA Formula</p>
                <p className="text-green-400">ETA = patientsAhead</p>
                <p className="text-green-400 ml-4">× avgConsultationTime</p>
                <p className="text-green-400 ml-4">+ liveDelayAdjustment</p>
                <p className="text-slate-500 mt-2 text-xs">// Departure</p>
                <p className="text-blue-400">depart = ETA - travelTime - buffer(10m)</p>
              </div>
              <Link href="/auth/register" className="btn-primary inline-flex items-center gap-2">
                Book an appointment <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="section-label mb-3">Features</p>
            <h2 className="text-3xl font-bold text-slate-900">Everything you need for smarter healthcare</h2>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map(f => (
              <div key={f.title} className="card-hover p-6 group">
                <div className={`inline-flex p-3 rounded-xl ${f.color} mb-4`}>
                  <f.icon size={20} />
                </div>
                <h3 className="text-base font-semibold text-slate-900 mb-2">{f.title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-slate-50/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <p className="section-label mb-3">Testimonials</p>
            <h2 className="text-3xl font-bold text-slate-900">Loved by doctors and patients alike</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-5">
            {TESTIMONIALS.map(t => (
              <div key={t.name} className="card p-6">
                <div className="flex gap-1 mb-4">
                  {Array(5).fill(0).map((_, i) => (
                    <Star key={i} size={14} className="fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-sm text-slate-600 leading-relaxed mb-5">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-full ${t.color} flex items-center justify-center font-bold text-sm`}>
                    {t.avatar}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{t.name}</p>
                    <p className="text-xs text-slate-500">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-brand-600">
        <div className="max-w-3xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Start managing queues smarter today</h2>
          <p className="text-brand-200 mb-8">Join 500+ hospitals already using MediFlow to improve patient experience.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/auth/register" className="bg-white text-brand-700 font-semibold rounded-xl px-6 py-3 hover:bg-brand-50 transition-colors">
              Get Started Free
            </Link>
            <Link href="/hospitals" className="bg-brand-500 text-white font-semibold rounded-xl px-6 py-3 hover:bg-brand-400 border border-brand-400 transition-colors">
              Browse Hospitals
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
