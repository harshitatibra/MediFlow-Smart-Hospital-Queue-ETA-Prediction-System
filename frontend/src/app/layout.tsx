import type { Metadata } from 'next';
import { Plus_Jakarta_Sans } from 'next/font/google';
import './globals.css';
import { Providers } from '@/components/providers';
import { Toaster } from 'react-hot-toast';

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-plus-jakarta',
  weight: ['300', '400', '500', '600', '700', '800'],
});

export const metadata: Metadata = {
  title: 'MediFlow – Smart Hospital Queue & ETA System',
  description: 'Reduce waiting time with real-time queue tracking and intelligent ETA prediction for hospitals and clinics.',
  keywords: 'hospital queue, appointment booking, doctor consultation, ETA prediction, healthcare',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={plusJakarta.variable}>
      <body className="font-sans antialiased bg-slate-50 text-slate-900">
        <Providers>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#fff',
                color: '#1e293b',
                border: '1px solid #e2e8f0',
                borderRadius: '0.75rem',
                fontSize: '0.875rem',
                fontWeight: 500,
                boxShadow: '0 4px 6px -1px rgba(0,0,0,0.07)',
              },
            }}
          />
        </Providers>
      </body>
    </html>
  );
}
