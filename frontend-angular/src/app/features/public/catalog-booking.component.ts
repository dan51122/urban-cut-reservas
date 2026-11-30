import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CatalogService } from '../../core/services/catalog.service';
import { BookingService } from '../../core/services/booking.service';
import { AuthService } from '../../core/services/auth.service';
import { ResourceItem, ServiceItem } from '../../core/models/models';

@Component({
  selector: 'app-catalog-booking',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <h1>Catálogo de Servicios · Urban Cut Studio</h1>
    <p>Zona horaria de atención: <strong>America/Guayaquil (UTC-5)</strong></p>

    @if (services().length === 0) {
      <div class="card">No hay servicios activos disponibles en este momento.</div>
    }

    <div class="grid">
      @for (s of services(); track s.id) {
        <article class="card">
          <h3>{{ s.name }}</h3>
          <p>{{ s.description }}</p>
          <p><strong>Duración:</strong> {{ s.durationMin }} min @if (s.price) { · <strong>\${{ s.price }}</strong> }</p>
          <button type="button" (click)="selectService(s)">Seleccionar y ver horarios</button>
        </article>
      }
    </div>

    @if (selectedService()) {
      <section class="card" aria-labelledby="titulo-agendar">
        <h2 id="titulo-agendar">Reservar: {{ selectedService()!.name }} ({{ selectedService()!.durationMin }} min)</h2>

        <div class="grid">
          <div class="field">
            <label for="resSelect">Profesional / Puesto</label>
            <select id="resSelect" [(ngModel)]="selectedResourceId" (change)="loadSlots()">
              <option value="">-- Elige un profesional --</option>
              @for (r of compatibleResources(); track r.id) {
                <option [value]="r.id">{{ r.name }} ({{ r.specialty }})</option>
              }
            </select>
          </div>

          <div class="field">
            <label for="dateInput">Fecha de cita</label>
            <input id="dateInput" type="date" [(ngModel)]="selectedDate" (change)="loadSlots()" />
          </div>
        </div>

        @if (selectedResourceId && selectedDate) {
          <div class="field">
            <label>Horarios disponibles:</label>
            @if (slots().length === 0) {
              <p class="alert-err">No hay horarios libres para esta fecha o duración (cerrado o franjas ocupadas).</p>
            } @else {
              <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
                @for (slot of slots(); track slot) {
                  <button type="button"
                    [class.btn-secondary]="selectedSlot !== slot"
                    (click)="selectedSlot = slot">
                    {{ slot }}
                  </button>
                }
              </div>
            }
          </div>
        }

        @if (feedbackErr()) { <p class="alert-err" role="alert">{{ feedbackErr() }}</p> }
        @if (feedbackOk()) { <p class="alert-ok" role="alert">{{ feedbackOk() }}</p> }

        @if (!auth.currentUser()) {
          <p>Debes <a routerLink="/acceso">iniciar sesión o registrarte</a> para confirmar tu reserva.</p>
        } @else {
          <button type="button" [disabled]="!selectedSlot || submitting()" (click)="confirmBooking()">
            {{ submitting() ? 'Confirmando...' : 'Confirmar Reserva (' + (selectedSlot || 'elige hora') + ')' }}
          </button>
        }
      </section>
    }
  `
})
export class CatalogBookingComponent implements OnInit {
  private catalog = inject(CatalogService);
  private bookingSvc = inject(BookingService);
  auth = inject(AuthService);

  services = signal<ServiceItem[]>([]);
  resources = signal<ResourceItem[]>([]);
  selectedService = signal<ServiceItem | null>(null);
  compatibleResources = signal<ResourceItem[]>([]);
  slots = signal<string[]>([]);

  selectedResourceId = '';
  selectedDate = '';
  selectedSlot = '';
  submitting = signal(false);
  feedbackErr = signal('');
  feedbackOk = signal('');

  async ngOnInit() {
    const [svcs, ress] = await Promise.all([this.catalog.getServices(), this.catalog.getResources()]);
    this.services.set(svcs.filter(s => s.active));
    this.resources.set(ress.filter(r => r.active));
  }

  selectService(s: ServiceItem) {
    this.selectedService.set(s);
    this.compatibleResources.set(this.resources().filter(r => r.compatibleServiceIds.includes(s.id!)));
    this.selectedResourceId = '';
    this.selectedSlot = '';
    this.slots.set([]);
    this.feedbackErr.set('');
    this.feedbackOk.set('');
  }

  async loadSlots() {
    this.selectedSlot = '';
    this.feedbackErr.set('');
    const svc = this.selectedService();
    const res = this.resources().find(r => r.id === this.selectedResourceId);
    if (!svc || !res || !this.selectedDate) return;
    const free = await this.bookingSvc.getAvailableSlots(this.selectedDate, svc, res);
    this.slots.set(free);
  }

  async confirmBooking() {
    const user = this.auth.currentUser();
    const svc = this.selectedService();
    const res = this.resources().find(r => r.id === this.selectedResourceId);
    if (!user || !svc || !res || !this.selectedDate || !this.selectedSlot) return;

    this.submitting.set(true);
    this.feedbackErr.set('');
    this.feedbackOk.set('');
    try {
      await this.bookingSvc.createBooking(user, svc, res, this.selectedDate, this.selectedSlot);
      this.feedbackOk.set(`¡Reserva confirmada! ${svc.name} el ${this.selectedDate} a las ${this.selectedSlot}.`);
      await this.loadSlots();
    } catch (e: any) {
      this.feedbackErr.set(e.message || 'No se pudo confirmar la reserva.');
    } finally {
      this.submitting.set(false);
    }
  }
}
