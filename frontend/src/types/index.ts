export interface Hospital {
  id: string;
  name: string;
  description?: string;
  address: string;
  city: string;
  state: string;
  pincode?: string;
  latitude?: number;
  longitude?: number;
  phone?: string;
  email?: string;
  website?: string;
  rating?: number;
  adminId?: string; 
  doctors?: Doctor[];
  _count?: { doctors: number };
}

export interface Doctor {
  id: string;
  name: string;
  specialization: string;
  experience: number;
  qualification?: string;
  bio?: string;
  avgConsultationTime: number;
  consultationFee?: number;
  rating?: number;
  isAvailable: boolean;
  queueActive: boolean;
  queuePaused: boolean;
  currentToken: number;
  hospitalId: string;
  hospital?: Hospital;
  schedule?: Schedule[];
}

export interface Appointment {
  id: string;
  patientId: string;
  doctorId: string;
  doctor?: Doctor;
  patient?: { name: string; phone?: string };
  appointmentDate: string;
  queueToken: number;
  status: 'PENDING' | 'CONFIRMED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'SKIPPED' | 'NO_SHOW';
  estimatedTime?: string;
  symptoms?: string;
  notes?: string;
  queueEntry?: QueueEntry;
  liveETA?: string;
  patientsAhead?: number;
}

export interface QueueEntry {
  id: string;
  appointmentId: string;
  position: number;
  actualStartTime?: string;
  actualEndTime?: string;
  status: 'WAITING' | 'CALLED' | 'IN_CONSULTATION' | 'COMPLETED' | 'SKIPPED' | 'NO_SHOW';
}

export interface Schedule {
  id: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  slotDuration: number;
  isActive: boolean;
}

export interface LiveQueueData {
  doctor?: Doctor;
  currentPatient?: QueueEntry & { appointment: Appointment & { patient: { id: string; name: string } } };
  waitingPatients: Array<QueueEntry & { appointment: Appointment & { patient: { id: string; name: string } } }>;
  totalWaiting: number;
  estimatedWaitPerPatient: number;
}

export interface AnalyticsSummary {
  totalAppointments: number;
  completedAppointments: number;
  cancelledAppointments: number;
  cancellationRate: number;
  avgWaitTime: number;
  completionRate: number;
}
