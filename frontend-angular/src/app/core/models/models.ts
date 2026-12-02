export type UserRole = 'CLIENT' | 'ADMIN';
export type BookingStatus = 'CONFIRMADA' | 'CANCELADA' | 'ATENDIDA';

export interface UserProfile {
  uid: string;
  fullName: string;
  email: string;
  role: UserRole;
  createdAt: number;
}

export interface ServiceItem {
  id?: string;
  name: string;
  description: string;
  durationMin: number;
  price?: number;
  category?: string;
  imageUrl?: string;
  active: boolean;
}

export interface DaySchedule {
  enabled: boolean;
  start: string; // Formato "HH:mm"
  end: string;   // Formato "HH:mm"
}

export interface ResourceItem {
  id?: string;
  name: string;
  specialty: string;
  active: boolean;
  compatibleServiceIds: string[];
  schedule: { [dayOfWeek: number]: DaySchedule }; // 0 = Domingo, 1 = Lunes ... 6 = Sábado
}

export interface BookingItem {
  id?: string;
  clientId: string;
  clientName: string;
  serviceId: string;
  serviceName: string;
  resourceId: string;
  resourceName: string;
  dateStr: string;      // "YYYY-MM-DD" en America/Guayaquil (UTC-5)
  startTimeStr: string; // "HH:mm"
  endTimeStr: string;   // "HH:mm"
  startMs: number;
  endMs: number;
  status: BookingStatus;
  createdAtMs: number;
}

export type AppUser = UserProfile;
