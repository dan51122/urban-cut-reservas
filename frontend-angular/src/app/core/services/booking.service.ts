import { Injectable } from '@angular/core';
import {
  collection, getDocs, addDoc, updateDoc, doc, query, where
} from 'firebase/firestore';
import { db } from './firebase.config';
import { BookingItem, BookingStatus, ResourceItem, ServiceItem } from '../models/models';

export interface TimeSlot {
  startStr: string;
  endStr: string;
  startMs: number;
  endMs: number;
}

@Injectable({ providedIn: 'root' })
export class BookingService {

  readonly TIMEZONE_LABEL = 'America/Guayaquil (UTC-5)';

  toGuayaquilMs(dateStr: string, timeStr: string): number {
    return new Date(`${dateStr}T${timeStr}:00-05:00`).getTime();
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

  getDayOfWeekGuayaquil(dateStr: string): number {
    return new Date(`${dateStr}T12:00:00-05:00`).getUTCDay();
  }

  getTodayGuayaquilStr(): string {
    const nowUtc5 = new Date(Date.now() - 5 * 60 * 60 * 1000);
    return nowUtc5.toISOString().split('T')[0];
  }

  // Regla central: existe solapamiento si nuevoInicio < finExistente y nuevoFin > inicioExistente
  hasOverlap(
    newStartMs: number,
    newEndMs: number,
    existingBookings: BookingItem[]
  ): boolean {
    return existingBookings.some(
      b => b.status === 'CONFIRMADA' && newStartMs < b.endMs && newEndMs > b.startMs
    );
  }

  // Consulta por fecha y filtra recurso/estado en memoria (evita errores de índice compuesto en Firestore)
  async getConfirmedBookingsForResourceDate(
    resourceId: string,
    dateStr: string
  ): Promise<BookingItem[]> {
    const q = query(
      collection(db, 'bookings'),
      where('dateStr', '==', dateStr)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map(d => ({ id: d.id, ...(d.data() as BookingItem) }))
      .filter(b => b.resourceId === resourceId && b.status === 'CONFIRMADA');
  }

  async getAvailableSlots(
    service: ServiceItem,
    resource: ResourceItem,
    dateStr: string
  ): Promise<TimeSlot[]> {
    if (!service.active || !resource.active) return [];

    if (
      resource.compatibleServiceIds &&
      resource.compatibleServiceIds.length > 0 &&
      service.id &&
      !resource.compatibleServiceIds.includes(service.id)
    ) {
      return [];
    }

    const dayOfWeek = this.getDayOfWeekGuayaquil(dateStr);
    const daySchedule = resource.schedule?.[dayOfWeek];
    if (!daySchedule || !daySchedule.enabled) return [];

    const openMin = this.timeStrToMinutes(daySchedule.start);
    const closeMin = this.timeStrToMinutes(daySchedule.end);
    const duration = service.durationMin;
    const nowMs = Date.now();

    const existing = await this.getConfirmedBookingsForResourceDate(resource.id!, dateStr);
    const freeSlots: TimeSlot[] = [];

    for (let startMin = openMin; startMin + duration <= closeMin; startMin += 30) {
      const endMin = startMin + duration;
      const startStr = this.minutesToTimeStr(startMin);
      const endStr = this.minutesToTimeStr(endMin);
      const startMs = this.toGuayaquilMs(dateStr, startStr);
      const endMs = this.toGuayaquilMs(dateStr, endStr);

      if (startMs > nowMs && !this.hasOverlap(startMs, endMs, existing)) {
        freeSlots.push({ startStr, endStr, startMs, endMs });
      }
    }

    return freeSlots;
  }

  async createBooking(data: {
    clientId: string;
    clientName: string;
    service: ServiceItem;
    resource: ResourceItem;
    dateStr: string;
    slot: TimeSlot;
  }): Promise<void> {
    if (data.slot.startMs <= Date.now()) {
      throw new Error('No se pueden agendar horarios pasados.');
    }

    const existing = await this.getConfirmedBookingsForResourceDate(
      data.resource.id!,
      data.dateStr
    );

    if (this.hasOverlap(data.slot.startMs, data.slot.endMs, existing)) {
      throw new Error('El horario seleccionado ya fue ocupado. Elige otra franja.');
    }

    const booking: Omit<BookingItem, 'id'> = {
      clientId: data.clientId,
      clientName: data.clientName,
      serviceId: data.service.id!,
      serviceName: data.service.name,
      resourceId: data.resource.id!,
      resourceName: data.resource.name,
      dateStr: data.dateStr,
      startTimeStr: data.slot.startStr,
      endTimeStr: data.slot.endStr,
      startMs: data.slot.startMs,
      endMs: data.slot.endMs,
      status: 'CONFIRMADA',
      createdAtMs: Date.now()
    };

    await addDoc(collection(db, 'bookings'), booking);
  }

  async getClientBookings(clientId: string): Promise<BookingItem[]> {
    const q = query(collection(db, 'bookings'), where('clientId', '==', clientId));
    const snap = await getDocs(q);
    return snap.docs
      .map(d => ({ id: d.id, ...(d.data() as BookingItem) }))
      .sort((a, b) => b.startMs - a.startMs);
  }

  async getAllBookings(): Promise<BookingItem[]> {
    const snap = await getDocs(collection(db, 'bookings'));
    return snap.docs
      .map(d => ({ id: d.id, ...(d.data() as BookingItem) }))
      .sort((a, b) => b.startMs - a.startMs);
  }

  async updateBookingStatus(bookingId: string, status: BookingStatus): Promise<void> {
    await updateDoc(doc(db, 'bookings', bookingId), { status });
  }
}
