import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CatalogService } from '../../core/services/catalog.service';
import { BookingService } from '../../core/services/booking.service';
import { Booking, ResourceItem, ServiceItem } from '../../core/models/models';

@Component({
  selector: 'app-admin-panel',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <h1>Panel de Administración</h1>
    @if (msg()) { <p class="alert-ok" role="alert">{{ msg() }}</p> }
    @if (err()) { <p class="alert-err" role="alert">{{ err() }}</p> }

    <div class="card">
      <h2>Inicialización Rápida de Catálogo</h2>
      <button type="button" class="btn-secondary" (click)="seed()">Cargar Datos Ficticios de Prueba (Servicios + Barberos)</button>
    </div>

    <div class="grid">
      <section class="card">
        <h2>Nuevo Servicio</h2>
        <div class="field"><label for="sName">Nombre</label><input id="sName" [(ngModel)]="newSvc.name" /></div>
        <div class="field"><label for="sDesc">Descripción</label><input id="sDesc" [(ngModel)]="newSvc.description" /></div>
        <div class="field"><label for="sDur">Duración (min)</label><input id="sDur" type="number" [(ngModel)]="newSvc.durationMin" /></div>
        <div class="field"><label for="sPrice">Precio ($)</label><input id="sPrice" type="number" [(ngModel)]="newSvc.price" /></div>
        <button type="button" (click)="addService()">Guardar Servicio</button>

        <h3>Servicios Existentes</h3>
        @for (s of services(); track s.id) {
          <div style="border-top: 1px solid #e2e8f0; padding: 0.5rem 0;">
            <strong>{{ s.name }}</strong> ({{ s.durationMin }} min) - {{ s.active ? 'Activo' : 'Inactivo' }}
            <button type="button" class="btn-secondary" style="margin-left:0.5rem; padding:0.25rem 0.5rem;" (click)="toggleService(s)">
              {{ s.active ? 'Desactivar' : 'Activar' }}
            </button>
          </div>
        }
      </section>

      <section class="card">
        <h2>Recursos / Barberos</h2>
        @for (r of resources(); track r.id) {
          <div style="border-top: 1px solid #e2e8f0; padding: 0.5rem 0;">
            <strong>{{ r.name }}</strong> · {{ r.active ? 'Activo' : 'Inactivo' }}
            <button type="button" class="btn-secondary" style="margin-left:0.5rem; padding:0.25rem 0.5rem;" (click)="toggleResource(r)">
              {{ r.active ? 'Desactivar' : 'Activar' }}
            </button>
          </div>
        }
      </section>
    </div>

    <section class="card">
      <h2>Gestión de Reservas</h2>
      <div class="grid">
        <div class="field"><label for="fDate">Filtrar por fecha</label><input id="fDate" type="date" [(ngModel)]="filterDate" /></div>
        <div class="field">
          <label for="fStatus">Filtrar por estado</label>
          <select id="fStatus" [(ngModel)]="filterStatus">
            <option value="">Todos</option>
            <option value="CONFIRMADA">CONFIRMADA</option>
            <option value="CANCELADA">CANCELADA</option>
            <option value="ATENDIDA">ATENDIDA</option>
          </select>
        </div>
      </div>

      @for (b of filteredBookings(); track b.id) {
        <div style="border-top: 1px solid #e2e8f0; padding: 0.75rem 0;">
          <strong>{{ b.dateStr }} {{ b.startTimeStr }}-{{ b.endTimeStr }}</strong> | {{ b.serviceName }} con {{ b.resourceName }} | Cliente: {{ b.clientName }} | <span class="badge">{{ b.status }}</span>
          @if (b.status === 'CONFIRMADA') {
            <div style="margin-top: 0.4rem; display: flex; gap: 0.5rem;">
              <button type="button" class="btn-danger" (click)="adminCancel(b)">Cancelar</button>
              <button type="button" class="btn-ok" (click)="adminAttend(b)">Marcar Atendida</button>
            </div>
          }
        </div>
      }
    </section>
  `
})
export class AdminPanelComponent implements OnInit {
  private catalog = inject(CatalogService);
  private bookingSvc = inject(BookingService);

  services = signal<ServiceItem[]>([]);
  resources = signal<ResourceItem[]>([]);
  bookings = signal<Booking[]>([]);
  msg = signal('');
  err = signal('');

  filterDate = '';
  filterStatus = '';
  newSvc: ServiceItem = { name: '', description: '', durationMin: 30, price: 10, active: true };

  async ngOnInit() { await this.refresh(); }

  async refresh() {
    const [s, r, b] = await Promise.all([this.catalog.getServices(), this.catalog.getResources(), this.bookingSvc.getAllBookings()]);
    this.services.set(s);
    this.resources.set(r);
    this.bookings.set(b);
  }

  filteredBookings() {
    return this.bookings().filter(b =>
      (!this.filterDate || b.dateStr === this.filterDate) &&
      (!this.filterStatus || b.status === this.filterStatus)
    );
  }

  async seed() {
    await this.catalog.seedInitialData();
    this.msg.set('Datos ficticios cargados.');
    await this.refresh();
  }

  async addService() {
    if (!this.newSvc.name.trim() || this.newSvc.durationMin <= 0) return;
    await this.catalog.saveService({ ...this.newSvc });
    this.newSvc = { name: '', description: '', durationMin: 30, price: 10, active: true };
    this.msg.set('Servicio guardado.');
    await this.refresh();
  }

  async toggleService(s: ServiceItem) {
    await this.catalog.saveService({ ...s, active: !s.active });
    await this.refresh();
  }

  async toggleResource(r: ResourceItem) {
    await this.catalog.saveResource({ ...r, active: !r.active });
    await this.refresh();
  }

  async adminCancel(b: Booking) {
    this.err.set('');
    try { await this.bookingSvc.cancelBooking(b, true); this.msg.set('Reserva cancelada.'); await this.refresh(); }
    catch (e: any) { this.err.set(e.message); }
  }

  async adminAttend(b: Booking) {
    this.err.set('');
    try { await this.bookingSvc.markAsAttended(b); this.msg.set('Marcada como atendida.'); await this.refresh(); }
    catch (e: any) { this.err.set(e.message); }
  }
}
