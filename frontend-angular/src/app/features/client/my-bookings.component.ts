import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BookingService } from '../../core/services/booking.service';
import { AuthService } from '../../core/services/auth.service';
import { BookingItem } from '../../core/models/models';

@Component({
  selector: 'app-my-bookings',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="container">
      <div class="header-row">
        <div>
          <h1 style="font-size:1.95rem; margin-bottom:0.2rem;">Mis Reservas</h1>
          <p style="margin:0; color:var(--text-muted);">
            Consulta el estado de tus citas en <strong>{{ bookingService.TIMEZONE_LABEL }}</strong>. Puedes cancelar citas futuras confirmadas.
          </p>
        </div>
        <a routerLink="/catalogo" class="btn btn-primary">+ Nueva Reserva</a>
      </div>

      @if (feedback()) {
        <div class="alert alert-success" role="alert">{{ feedback() }}</div>
      }

      @if (loading()) {
        <div class="empty-state">Cargando tus reservas desde Firestore...</div>
      } @else if (bookings().length === 0) {
        <div class="empty-state">
          <p style="margin-top:0;">Aún no tienes reservas registradas.</p>
          <a routerLink="/catalogo" class="btn btn-dark">Explorar Servicios</a>
        </div>
      } @else {
        <div class="bookings-list">
          @for (b of bookings(); track b.id) {
            <article class="card booking-item">
              <div>
                <div style="display:flex; align-items:center; gap:0.6rem; flex-wrap:wrap; margin-bottom:0.45rem;">
                  <span
                    class="badge"
                    [class.badge-green]="b.status === 'CONFIRMADA'"
                    [class.badge-red]="b.status === 'CANCELADA'"
                    [class.badge-gray]="b.status === 'ATENDIDA'"
                  >
                    {{ b.status }}
                  </span>
                  <span style="font-size:0.85rem; color:var(--text-muted);">
                    📅 {{ b.dateStr }} · ⏰ {{ b.startTimeStr }} - {{ b.endTimeStr }}
                  </span>
                </div>

                <h2 style="font-size:1.3rem; margin:0 0 0.25rem;">{{ b.serviceName }}</h2>
                <p style="margin:0; font-size:0.92rem; color:var(--text-muted);">
                  Profesional asignado: <strong>{{ b.resourceName }}</strong>
                </p>
              </div>

              <div>
                @if (canCancel(b)) {
                  <button
                    type="button"
                    class="btn btn-danger btn-sm"
                    (click)="cancelarCita(b)"
                  >
                    Cancelar Reserva
                  </button>
                } @else if (b.status === 'CONFIRMADA') {
                  <span class="badge badge-gray">Horario ya iniciado</span>
                }
              </div>
            </article>
          }
        </div>
      }
    </div>
  `,
  styles: [`
    .header-row { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; margin-bottom: 1.5rem; }
    .bookings-list { display: grid; gap: 1rem; }
    .booking-item { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; }
  `]
})
export class MyBookingsComponent implements OnInit {
  bookingService = inject(BookingService);
  private authService = inject(AuthService);

  bookings = signal<BookingItem[]>([]);
  loading = signal(true);
  feedback = signal('');

  async ngOnInit() {
    await this.cargarMisReservas();
  }

  async cargarMisReservas() {
    const user = this.authService.currentUser();
    if (!user) return;
    this.loading.set(true);
    try {
      const lista = await this.bookingService.getClientBookings(user.uid);
      this.bookings.set(lista);
    } finally {
      this.loading.set(false);
    }
  }

  // Solo se puede cancelar una cita CONFIRMADA antes de su hora de inicio
  canCancel(b: BookingItem): boolean {
    return b.status === 'CONFIRMADA' && b.startMs > Date.now();
  }

  async cancelarCita(b: BookingItem) {
    if (!b.id) return;
    await this.bookingService.updateBookingStatus(b.id, 'CANCELADA');
    this.feedback.set(`Reserva de "${b.serviceName}" (${b.dateStr} ${b.startTimeStr}) cancelada. El horario quedó libre.`);
    await this.cargarMisReservas();
  }
}
