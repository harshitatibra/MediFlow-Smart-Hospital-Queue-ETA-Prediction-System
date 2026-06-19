import Link from 'next/link';
import { Activity, Heart } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-slate-100 mt-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-1">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center">
                <Activity size={18} className="text-white" />
              </div>
              <span className="text-lg font-bold">Medi<span className="text-brand-600">Flow</span></span>
            </div>
            <p className="text-sm text-slate-500 leading-relaxed">
              Smart hospital queue management and ETA prediction. Reducing wait times, improving lives.
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-3">Platform</p>
            <ul className="space-y-2">
              {[['Find Doctors', '/doctors'], ['Find Hospitals', '/hospitals'], ['Book Appointment', '/doctors'], ['Track Queue', '/patient/dashboard']].map(([label, href]) => (
                <li key={href}><Link href={href} className="text-sm text-slate-600 hover:text-brand-600 transition-colors">{label}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-3">For Providers</p>
            <ul className="space-y-2">
              {[['Doctor Login', '/auth/login'], ['Hospital Admin', '/auth/login'], ['Analytics', '/doctor/analytics'], ['Queue Management', '/doctor/dashboard']].map(([label, href]) => (
                <li key={href}><Link href={href} className="text-sm text-slate-600 hover:text-brand-600 transition-colors">{label}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-3">Company</p>
            <ul className="space-y-2">
              {[['About', '#'], ['Privacy Policy', '#'], ['Terms of Service', '#'], ['Contact', '#']].map(([label, href]) => (
                <li key={label}><Link href={href} className="text-sm text-slate-600 hover:text-brand-600 transition-colors">{label}</Link></li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-10 pt-6 border-t border-slate-100 flex items-center justify-between">
          <p className="text-xs text-slate-400">© 2024 MediFlow. All rights reserved.</p>
          <p className="text-xs text-slate-400 flex items-center gap-1">Made with <Heart size={12} className="text-red-400 fill-red-400" /> for better healthcare</p>
        </div>
      </div>
    </footer>
  );
}
