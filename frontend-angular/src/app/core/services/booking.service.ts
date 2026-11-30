import { Injectable } from '@angular/core';
import { collection, addDoc, getDocs, query, where, updateDoc, doc } from 'firebase/firestore';
import { db } from './firebase.config';
import { Booking, ResourceItem, ServiceItem } from '../models/models';

@Injectable({ providedIn: 'root' })
export class BookingService {
  private readonly TZ_OFFSET = '-05:00';

  toGuayaquilMs(dateStr: string, timeStr: string): number {
    return new Date(`${dateStr}T${timeStr}:00${this.TZ_OFFSET}`).getTime();
  }

  minutesToTimeStr(totalMinutes: number): string {
    const h = Math.floor(totalMinutes / 60).toString().padStart(2, '0');
    const m = (totalMinutes % 60).toString().padStart(2, '0');
    return `${h}:${m}`;
  }

  timeStrToMinutes(timeStr: string): number {
    const [h, m] = timeStr.split(':').map(Number);
    return h * 60 + m;
  }

  async getAvailableSlots(dateStr: string, service: ServiceItem, resource: ResourceItem): Promise<string[]> {
    if (!service.active || !resource.active) return [];
    if (!resource.compatibleServiceIds.includes(service.id!)) return [];

    const dayOfWeek = new Date(`${dateStr}T12:00:00${this.TZ_OFFSET}`).getDay();
    const daySchedule = resource.schedule[dayOfWeek];
    if (!daySchedule) return [];

    const existing = await this.getConfirmedByResourceAndDate(resource.id!, dateStr);
    const startMin = this.timeStrToMinutes(daySchedule.start);
    const endMin = this.timeStrToMinutes(daySchedule.end);
    const nowMs = Date.now();
    const slots: string[] = [];

    for (let cursor = startMin; cursor + service.durationMin <= endMin; cursor += 15) {
      const slotStart = this.minutesToTimeStr(cursor);
      const slotEnd = this.minutesToTimeStr(cursor + service.durationMin);
      const newStartMs = this.toGuayaquilMs(dateStr, slotStart);
      const newEndMs = this.toGuayaquilMs(dateStr, slotEnd);

      if (newStartMs <= nowMs) continue;
      const overlap = existing.some(b => newStartMs < b.endMs && newEndMs > b.startMs);
      if (!overlap) slots.push(slotStart);
    }
    return slots;
  }

  async getConfirmedByResourceAndDate(resourceId: string, dateStr: string): Promise<Booking[]> {
    const q = query(collection(db, 'bookings'), where('resourceId', '==', resourceId));
    const snap = await getDocs(q);
    return snap.docs
      .map(d => ({ id: d.id, ...d.data() } as Booking))
      .filter(b => b.dateStr === dateStr && b.status === 'CONFIRMADA');
  }

  async createBooking(
    client: { uid: string; fullName: string },
    service: ServiceItem,
    resource: ResourceItem,
    dateStr: string,
    startTimeStr: string
  ): Promise<void> {
    if (!service.active || !resource.active) throw new Error('Servicio o recurso inactivo.');
    const endTimeStr = this.minutesToTimeStr(this.timeStrToMinutes(startTimeStr) + service.durationMin);
    const newStartMs = this.toGuayaquilMs(dateStr, startTimeStr);
    const newEndMs = this.toGuayaquilMs(dateStr, endTimeStr);

    if (newStartMs <= Date.now()) throw new Error('El horario debe ser futuro.');

    const existing = await this.getConfirmedByResourceAndDate(resource.id!, dateStr);
    if (existing.some(b => newStartMs < b.endMs && newEndMs > b.startMs)) {
      throw new Error('Horario ocupado: ya existe una reserva confirmada en ese intervalo.');
    }

    const payload: Omit<Booking, 'id'> = {
      clientId: client.uid,
      clientName: client.fullName,
      serviceId: service.id!,
      serviceName: service.name,
      resourceId: resource.id!,
      resourceName: resource.name,
      dateStr,
      startTimeStr,
      endTimeStr,
      startMs: newStartMs,
      endMs: newEndMs,
      status: 'CONFIRMADA',
      createdAtMs: Date.now()
    };
    await addDoc(collection(db, 'bookings'), payload);
  }

  async getBookingsByClient(clientId: string): Promise<Booking[]> {
    const q = query(collection(db, 'bookings'), where('clientId', '==', clientId));
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as Booking)).sort((a, b) => b.startMs - a.startMs);
  }

  async getAllBookings(): Promise<Booking[]> {
    const snap = await getDocs(collection(db, 'bookings'));
    return snap.docs.map(d => ({ id: d.id, ...d.data() } as Booking)).sort((a, b) => b.startMs - a.startMs);
  }

  async cancelBooking(booking: Booking, isAdmin: boolean): Promise<void> {
    if (booking.status !== 'CONFIRMADA') throw new Error('Solo se cancelan reservas confirmadas.');
    if (!isAdmin && booking.startMs <= Date.now()) throw new Error('No puedes cancelar una reserva ya iniciada.');
    await updateDoc(doc(db, 'bookings', booking.id!), { status: 'CANCELADA' });
  }

  async markAsAttended(booking: Booking): Promise<void> {
    if (booking.status !== 'CONFIRMADA') throw new Error('Solo reservas confirmadas.');
    if (booking.endMs > Date.now()) throw new Error('Aún no finaliza el intervalo de esta reserva.');
    await updateDoc(doc(db, 'bookings', booking.id!), { status: 'ATENDIDA' });
  }
}
