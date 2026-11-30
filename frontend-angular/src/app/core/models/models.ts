export type UserRole = 'CLIENT' | 'ADMIN';
export type BookingStatus = 'CONFIRMADA' | 'CANCELADA' | 'ATENDIDA';

export interface AppUser {
  uid: string;
  fullName: string;
  email: string;
  role: UserRole;
}

export interface ServiceItem {
  id?: string;
  name: string;
  description: string;
  durationMin: number;
  price?: number;
  active: boolean;
}

export interface TimeRange {
  start: string;
  end: string;
}

export interface ResourceItem {
  id?: string;
  name: string;
  specialty: string;
  active: boolean;
  compatibleServiceIds: string[];
  schedule: { [dayOfWeek: number]: TimeRange | null };
}

export interface Booking {
  id?: string;
  clientId: string;
  clientName: string;
  serviceId: string;
  serviceName: string;
  resourceId: string;
  resourceName: string;
  dateStr: string;
  startTimeStr: string;
  endTimeStr: string;
  startMs: number;
  endMs: number;
  status: BookingStatus;
  createdAtMs: number;
}
