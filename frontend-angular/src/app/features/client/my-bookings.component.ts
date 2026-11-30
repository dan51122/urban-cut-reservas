import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BookingService } from '../../core/services/booking.service';
import { AuthService } from '../../core/services/auth.service';
import { Booking } from '../../core/models/models';

@Component({
  selector: 'app-my-bookings',
  standalone: true,
  imports: [CommonModule],
  template: `
    <h1>Mis Reservas</h1>
    @if (msg()) { <p class="alert-ok" role="alert">{{ msg() }}</p> }
    @if (err()) { <p class="alert-err" role="alert">{{ err() }}</p> }

    @if (bookings().length === 0) {
      <div class="card">Aún no tienes reservas registradas.</div>
    }

    @for (b of bookings(); track b.id) {
      <article class="card">
        <h3>{{ b.serviceName }} · <span class="badge">{{ b.status }}</span></h3>
        <p><strong>Profesional:</strong> {{ b.resourceName }}</p>
        <p><strong>Fecha y horario:</strong> {{ b.dateStr }} de {{ b.startTimeStr }} a {{ b.endTimeStr }} (UTC-5)</p>
        @if (b.status === 'CONFIRMADA' && b.startMs > nowMs) {
          <button type="button" class="btn-danger" (click)="cancel(b)">Cancelar Reserva</button>
        }
      </article>
    }
  `
})
export class MyBookingsComponent implements OnInit {
  private bookingSvc = inject(BookingService);
  private auth = inject(AuthService);

  bookings = signal<Booking[]>([]);
  msg = signal('');
  err = signal('');
  nowMs = Date.now();

  async ngOnInit() {
    await this.load();
  }

  async load() {
    const uid = this.auth.currentUser()?.uid;
    if (uid) this.bookings.set(await this.bookingSvc.getBookingsByClient(uid));
  }

  async cancel(b: Booking) {
    this.msg.set('');
    this.err.set('');
    try {
      await this.bookingSvc.cancelBooking(b, false);
      this.msg.set('Reserva cancelada y horario liberado.');
      await this.load();
    } catch (e: any) {
      this.err.set(e.message);
    }
  }
}
