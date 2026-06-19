import { format, formatDistanceToNow, isToday, isTomorrow } from 'date-fns';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatTime(date: string | Date): string {
  return format(new Date(date), 'h:mm a');
}

export function formatDate(date: string | Date): string {
  const d = new Date(date);
  if (isToday(d)) return `Today, ${format(d, 'h:mm a')}`;
  if (isTomorrow(d)) return `Tomorrow, ${format(d, 'h:mm a')}`;
  return format(d, 'dd MMM yyyy, h:mm a');
}

export function formatWaitTime(minutes: number): string {
  if (minutes <= 0) return 'Now';
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

export function getStatusColor(status: string): string {
  const map: Record<string, string> = {
    CONFIRMED: 'badge-blue',
    PENDING: 'badge-amber',
    IN_PROGRESS: 'badge-blue',
    COMPLETED: 'badge-green',
    CANCELLED: 'badge-red',
    SKIPPED: 'badge-slate',
    NO_SHOW: 'badge-red',
    WAITING: 'badge-amber',
    CALLED: 'badge-blue',
    IN_CONSULTATION: 'badge-blue',
  };
  return map[status] || 'badge-slate';
}

export function getStatusLabel(status: string): string {
  const map: Record<string, string> = {
    CONFIRMED: 'Confirmed',
    PENDING: 'Pending',
    IN_PROGRESS: 'In Consultation',
    COMPLETED: 'Completed',
    CANCELLED: 'Cancelled',
    SKIPPED: 'Skipped',
    NO_SHOW: 'No Show',
    WAITING: 'Waiting',
    CALLED: 'Called',
    IN_CONSULTATION: 'In Consultation',
  };
  return map[status] || status;
}

export const SPECIALIZATIONS = [
  'General Physician', 'Cardiology', 'Dermatology', 'ENT', 'Gastroenterology',
  'Gynecology', 'Neurology', 'Oncology', 'Ophthalmology', 'Orthopedics',
  'Pediatrics', 'Psychiatry', 'Pulmonology', 'Radiology', 'Urology',
  'Endocrinology', 'Nephrology', 'Rheumatology', 'Surgery', 'Dentistry',
];

export const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
