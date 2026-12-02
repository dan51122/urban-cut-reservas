import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CatalogService } from '../../core/services/catalog.service';
import { BookingService, TimeSlot } from '../../core/services/booking.service';
import { AuthService } from '../../core/services/auth.service';
import { ServiceItem, ResourceItem } from '../../core/models/models';

@Component({
  selector: 'app-catalog-booking',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <!-- Banner principal con guía de pasos -->
    <section class="hero">
      <div class="container hero-inner">
        <div class="hero-text">
          <span class="badge badge-gold" style="margin-bottom:0.75rem;">
            ✂ RESERVAS EN LÍNEA · {{ bookingService.TIMEZONE_LABEL }}
          </span>
          <h1 class="hero-title">¿QUIERES HACER UNA RESERVA?</h1>
          <p class="hero-desc">
            Agenda tu turno en Urban Cut Studio en tres pasos sencillos y asegura tu sillón sin esperas.
          </p>
        </div>

        <div class="hero-steps">
          <div class="step-box">
            <strong>01. Ingresa con tu cuenta</strong>
            <span>Inicia sesión o regístrate</span>
          </div>
          <div class="step-box">
            <strong>02. Elige un servicio</strong>
            <span>Selecciona corte, barba o combo</span>
          </div>
          <div class="step-box">
            <strong>03. Elige el horario de tu conveniencia</strong>
            <span>Escoge barbero, fecha y hora libre</span>
          </div>
        </div>
      </div>
    </section>

    <div class="container">
      <!-- Paso 1: Catálogo de servicios -->
      <section aria-labelledby="titulo-catalogo">
        <div class="section-header">
          <div>
            <h2 id="titulo-catalogo" style="font-size:1.75rem; margin-bottom:0.2rem;">Nuestros Servicios</h2>
            <p style="margin:0; color:var(--text-muted); font-size:0.95rem;">
              Selecciona un servicio para ver su detalle y consultar horarios disponibles.
            </p>
          </div>
        </div>

        @if (loading()) {
          <div class="empty-state">Cargando catálogo de servicios...</div>
        } @else if (services().length === 0) {
          <div class="empty-state">
            No hay servicios activos disponibles en este momento.
          </div>
        } @else {
          <div class="services-grid">
            @for (srv of services(); track srv.id) {
              <article
                class="card service-card"
                [class.selected-card]="selectedService()?.id === srv.id"
              >
                @if (srv.imageUrl) {
                  <img
                    [src]="srv.imageUrl"
                    [alt]="srv.name"
                    class="service-img"
                    (error)="onImgError($event)"
                  />
                }

                <div class="service-body">
                  <div class="service-top">
                    <span class="badge badge-gold">{{ srv.category || 'Barbería' }}</span>
                    @if (srv.price !== undefined && srv.price !== null) {
                      <span class="price-tag">\${{ srv.price }}</span>
                    }
                  </div>

                  <h3 style="font-size:1.35rem; margin:0.65rem 0 0.4rem;">{{ srv.name }}</h3>
                  <p class="service-desc">{{ srv.description }}</p>

                  <div class="service-meta">
                    <span>⏱ Duración: <strong>{{ srv.durationMin }} min</strong></span>
                    <span>💺 Sillón individual</span>
                  </div>

                  <button
                    type="button"
                    class="btn"
                    [class.btn-primary]="selectedService()?.id === srv.id"
                    [class.btn-dark]="selectedService()?.id !== srv.id"
                    style="width:100%; margin-top:auto;"
                    (click)="selectService(srv)"
                  >
                    {{ selectedService()?.id === srv.id ? '✓ Servicio Seleccionado' : 'Seleccionar y ver horarios' }}
                  </button>
                </div>
              </article>
            }
          </div>
        }
      </section>

      <!-- Paso 2: Panel de disponibilidad y reserva -->
      @if (selectedService(); as srv) {
        <section id="panel-reserva" class="card booking-panel" aria-labelledby="titulo-agendar">
          <div class="booking-header">
            <div>
              <span class="badge badge-gold">PASO 2 · DISPONIBILIDAD EN TIEMPO REAL</span>
              <h2 id="titulo-agendar" style="font-size:1.65rem; margin:0.4rem 0 0.2rem;">
                Agendar: {{ srv.name }}
              </h2>
              <p style="margin:0; color:var(--text-muted); font-size:0.92rem;">
                {{ srv.description }} · <strong>{{ srv.durationMin }} minutos</strong>
                @if (srv.price) { · <strong>\${{ srv.price }}</strong> }
              </p>
            </div>
            <button type="button" class="btn btn-outline btn-sm" (click)="selectedService.set(null)">
              Cerrar panel
            </button>
          </div>

          <div class="booking-grid">
            <div class="form-group">
              <label for="select-barbero">1. Elige tu Barbero / Sillón</label>
              <select
                id="select-barbero"
                class="form-control"
                [ngModel]="selectedResourceId()"
                (ngModelChange)="onResourceChange($event)"
              >
                @for (res of resources(); track res.id) {
                  <option [value]="res.id">{{ res.name }} — {{ res.specialty }}</option>
                }
              </select>
            </div>

            <div class="form-group">
              <label for="input-fecha">2. Fecha de atención ({{ bookingService.TIMEZONE_LABEL }})</label>
              <input
                id="input-fecha"
                type="date"
                class="form-control"
                [min]="minDate"
                [ngModel]="selectedDate()"
                (ngModelChange)="onDateChange($event)"
              />
            </div>
          </div>

          <div style="margin-top:0.5rem;">
            <label style="display:block; font-weight:600; font-size:0.92rem; margin-bottom:0.5rem;">
              3. Franjas horarias disponibles para el {{ selectedDate() }}:
            </label>

            @if (loadingSlots()) {
              <p style="color:var(--text-muted);">Consultando disponibilidad en Firebase...</p>
            } @else if (slots().length === 0) {
              <div class="empty-state" style="padding:1.25rem;">
                No hay horarios disponibles para esta fecha o barbero (día sin atención o franjas ya ocupadas). Prueba otro día o barbero.
              </div>
            } @else {
              <div class="slots-grid" role="group" aria-label="Horarios disponibles">
                @for (slot of slots(); track slot.startMs) {
                  <button
                    type="button"
                    class="slot-btn"
                    [class.slot-selected]="selectedSlot()?.startMs === slot.startMs"
                    (click)="selectedSlot.set(slot)"
                  >
                    <strong>{{ slot.startStr }}</strong>
                    <span>a {{ slot.endStr }}</span>
                  </button>
                }
              </div>
            }
          </div>

          <div style="margin-top:1.25rem;">
            @if (feedbackError()) {
              <div class="alert alert-error" role="alert">{{ feedbackError() }}</div>
            }
            @if (feedbackSuccess()) {
              <div class="alert alert-success" role="alert">
                {{ feedbackSuccess() }}
                <a routerLink="/mis-reservas" style="margin-left:0.5rem; font-weight:700; color:inherit;">
                  Ver en Mis Reservas →
                </a>
              </div>
            }

            @if (authService.currentUser()) {
              <button
                type="button"
                class="btn btn-primary"
                [disabled]="!selectedSlot() || submitting()"
                (click)="confirmarReserva()"
              >
                {{ submitting() ? 'Confirmando reserva...' : 'Confirmar Reserva Ahora' }}
              </button>
            } @else {
              <div class="alert alert-info" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:0.75rem;">
                <span>Para confirmar tu reserva debes iniciar sesión o crear una cuenta de cliente.</span>
                <a routerLink="/acceso" class="btn btn-dark btn-sm">Ir a Ingresar / Registro</a>
              </div>
            }
          </div>
        </section>
      }
    </div>
  `,
  styles: [`
    .hero { background: linear-gradient(135deg, #141518 0%, #23252c 100%); color: #fff; padding: 2.75rem 0; border-bottom: 1px solid #2e313a; }
    .hero-inner { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1.5rem; }
    .hero-text { max-width: 500px; }
    .hero-title { font-size: 2.35rem; line-height: 1.12; margin: 0 0 0.65rem; color: #fff; }
    .hero-desc { margin: 0; color: #d4d4d8; font-size: 1rem; }
    .hero-steps { display: grid; gap: 0.65rem; min-width: 280px; flex: 1; max-width: 490px; }
    .step-box { background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.12); padding: 0.65rem 0.9rem; border-radius: 8px; display: flex; justify-content: space-between; align-items: center; gap: 0.75rem; font-size: 0.85rem; }
    .step-box strong { color: #fbbf24; }
    .step-box span { color: #e4e4e7; text-align: right; }
    .section-header { display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 1.25rem; }
    .services-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(290px, 1fr)); gap: 1.25rem; }
    .service-card { display: flex; flex-direction: column; padding: 0; overflow: hidden; transition: transform 0.15s ease, border-color 0.15s ease; }
    .service-card:hover { transform: translateY(-2px); border-color: var(--gold); }
    .selected-card { border: 2px solid var(--gold); background: #fffdf9; }
    .service-img { width: 100%; height: 190px; object-fit: cover; border-bottom: 3px solid var(--gold); display: block; }
    .service-body { padding: 1.35rem; flex: 1; display: flex; flex-direction: column; }
    .service-top { display: flex; justify-content: space-between; align-items: center; }
    .price-tag { font-family: 'Oswald', sans-serif; font-size: 1.35rem; font-weight: 700; color: var(--text-main); }
    .service-desc { color: var(--text-muted); font-size: 0.92rem; margin: 0.4rem 0 1rem; flex-grow: 1; }
    .service-meta { display: flex; justify-content: space-between; font-size: 0.85rem; color: #3f3f46; padding-top: 0.75rem; border-top: 1px solid var(--border); margin-bottom: 1rem; }
    .booking-panel { margin-top: 2rem; border: 2px solid var(--gold); }
    .booking-header { display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 1rem; padding-bottom: 1rem; border-bottom: 1px solid var(--border); margin-bottom: 1.25rem; }
    .booking-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 1rem; }
    .slots-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(115px, 1fr)); gap: 0.6rem; }
    .slot-btn { background: #fff; border: 1px solid #d4d0c8; border-radius: 8px; padding: 0.6rem 0.5rem; cursor: pointer; display: flex; flex-direction: column; align-items: center; transition: all 0.12s ease; }
    .slot-btn strong { font-size: 1rem; color: var(--text-main); }
    .slot-btn span { font-size: 0.75rem; color: var(--text-muted); }
    .slot-btn:hover { border-color: var(--gold); background: var(--gold-light); }
    .slot-selected { background: var(--bg-dark) !important; border-color: var(--bg-dark) !important; }
    .slot-selected strong, .slot-selected span { color: #fff !important; }
    @media (max-width: 640px) { .hero-title { font-size: 1.85rem; } }
  `]
})
export class CatalogBookingComponent implements OnInit {
  private catalogService = inject(CatalogService);
  bookingService = inject(BookingService);
  authService = inject(AuthService);

  services = signal<ServiceItem[]>([]);
  resources = signal<ResourceItem[]>([]);
  loading = signal(true);

  selectedService = signal<ServiceItem | null>(null);
  selectedResourceId = signal('');
  minDate = this.bookingService.getTodayGuayaquilStr();
  selectedDate = signal(this.minDate);

  slots = signal<TimeSlot[]>([]);
  loadingSlots = signal(false);
  selectedSlot = signal<TimeSlot | null>(null);

  submitting = signal(false);
  feedbackError = signal('');
  feedbackSuccess = signal('');

  async ngOnInit() {
    try {
      const [allServices, allResources] = await Promise.all([
        this.catalogService.getServices(),
        this.catalogService.getResources()
      ]);
      this.services.set(allServices.filter(s => s.active));
      const activeResources = allResources.filter(r => r.active);
      this.resources.set(activeResources);
      if (activeResources.length > 0 && activeResources[0].id) {
        this.selectedResourceId.set(activeResources[0].id);
      }
    } finally {
      this.loading.set(false);
    }
  }

  onImgError(event: Event) {
    const img = event.target as HTMLImageElement;
    img.style.display = 'none';
  }

  async selectService(srv: ServiceItem) {
    this.selectedService.set(srv);
    this.feedbackError.set('');
    this.feedbackSuccess.set('');
    await this.cargarHorarios();
    setTimeout(() => {
      document.getElementById('panel-reserva')?.scrollIntoView({ behavior: 'smooth' });
    }, 50);
  }

  async onResourceChange(resourceId: string) {
    this.selectedResourceId.set(resourceId);
    await this.cargarHorarios();
  }

  async onDateChange(dateStr: string) {
    this.selectedDate.set(dateStr);
    await this.cargarHorarios();
  }

  async cargarHorarios() {
    const srv = this.selectedService();
    const res = this.resources().find(r => r.id === this.selectedResourceId());
    const dateStr = this.selectedDate();

    this.selectedSlot.set(null);
    if (!srv || !res || !dateStr) {
      this.slots.set([]);
      return;
    }

    this.loadingSlots.set(true);
    try {
      const disponibles = await this.bookingService.getAvailableSlots(srv, res, dateStr);
      this.slots.set(disponibles);
    } finally {
      this.loadingSlots.set(false);
    }
  }

  async confirmarReserva() {
    const user = this.authService.currentUser();
    const srv = this.selectedService();
    const res = this.resources().find(r => r.id === this.selectedResourceId());
    const slot = this.selectedSlot();

    if (!user || !srv || !res || !slot) return;

    this.submitting.set(true);
    this.feedbackError.set('');
    this.feedbackSuccess.set('');

    try {
      await this.bookingService.createBooking({
        clientId: user.uid,
        clientName: user.fullName,
        service: srv,
        resource: res,
        dateStr: this.selectedDate(),
        slot
      });
      this.feedbackSuccess.set(
        `¡Reserva confirmada para ${srv.name} el ${this.selectedDate()} de ${slot.startStr} a ${slot.endStr}!`
      );
      await this.cargarHorarios();
    } catch (err: any) {
      this.feedbackError.set(err?.message || 'No se pudo completar la reserva.');
    } finally {
      this.submitting.set(false);
    }
  }
}
