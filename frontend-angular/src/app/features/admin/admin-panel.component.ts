import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CatalogService } from '../../core/services/catalog.service';
import { BookingService } from '../../core/services/booking.service';
import { ServiceItem, ResourceItem, BookingItem } from '../../core/models/models';

@Component({
  selector: 'app-admin-panel',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="container">
      <div class="admin-top">
        <div>
          <span class="badge badge-gold">ROL ADMINISTRADOR</span>
          <h1 style="font-size:1.95rem; margin:0.35rem 0 0.2rem;">Panel de Gestión · Urban Cut Studio</h1>
          <p style="margin:0; color:var(--text-muted);">
            Administra servicios, disponibilidad de barberos y el estado de las reservas.
          </p>
        </div>
        <button type="button" class="btn btn-dark btn-sm" (click)="cargarDatosDemo()">
          Cargar Datos Ficticios de Prueba
        </button>
      </div>

      @if (msgSuccess()) {
        <div class="alert alert-success" role="alert">{{ msgSuccess() }}</div>
      }
      @if (msgError()) {
        <div class="alert alert-error" role="alert">{{ msgError() }}</div>
      }

      <div class="admin-grid">
        <!-- Columna 1: Crear o Editar Servicio -->
        <section class="card" aria-labelledby="titulo-form-servicio">
          <h2 id="titulo-form-servicio" style="font-size:1.4rem;">
            {{ editingServiceId() ? 'Editar Servicio' : 'Nuevo Servicio' }}
          </h2>

          <form (ngSubmit)="guardarServicio()">
            <div class="form-group">
              <label for="srv-name">Nombre del servicio</label>
              <input id="srv-name" type="text" class="form-control" [(ngModel)]="srvName" name="srvName" required />
            </div>

            <div class="form-group">
              <label for="srv-desc">Descripción</label>
              <input id="srv-desc" type="text" class="form-control" [(ngModel)]="srvDesc" name="srvDesc" required />
            </div>

            <div style="display:grid; grid-template-columns:1fr 1fr; gap:0.75rem;">
              <div class="form-group">
                <label for="srv-dur">Duración (min)</label>
                <input id="srv-dur" type="number" min="15" step="15" class="form-control" [(ngModel)]="srvDuration" name="srvDuration" required />
              </div>

              <div class="form-group">
                <label for="srv-price">Precio ($ opcional)</label>
                <input id="srv-price" type="number" min="0" step="1" class="form-control" [(ngModel)]="srvPrice" name="srvPrice" />
              </div>
            </div>

            <div class="form-group">
              <label for="srv-img">Ruta de imagen (ej. images/corte.jpg)</label>
              <input id="srv-img" type="text" class="form-control" [(ngModel)]="srvImageUrl" name="srvImageUrl" placeholder="images/corte.jpg" />
            </div>

            <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
              <button type="submit" class="btn btn-primary">
                {{ editingServiceId() ? 'Guardar Cambios' : 'Crear Servicio' }}
              </button>
              @if (editingServiceId()) {
                <button type="button" class="btn btn-outline" (click)="cancelarEdicion()">
                  Cancelar
                </button>
              }
            </div>
          </form>
        </section>

        <!-- Columna 2: Barberos y Configuración de Horarios -->
        <section class="card" aria-labelledby="titulo-barberos">
          <h2 id="titulo-barberos" style="font-size:1.4rem;">Barberos y Franjas de Atención</h2>

          @for (res of resources(); track res.id) {
            <div class="resource-box">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:0.5rem; flex-wrap:wrap;">
                <div>
                  <strong>{{ res.name }}</strong>
                  <div style="font-size:0.82rem; color:var(--text-muted);">{{ res.specialty }}</div>
                </div>
                <div style="display:flex; gap:0.4rem;">
                  <button
                    type="button"
                    class="btn btn-outline btn-sm"
                    (click)="abrirHorario(res)"
                  >
                    Horario
                  </button>
                  <button
                    type="button"
                    class="btn btn-sm"
                    [class.btn-danger]="res.active"
                    [class.btn-primary]="!res.active"
                    (click)="toggleBarbero(res)"
                  >
                    {{ res.active ? 'Desactivar' : 'Activar' }}
                  </button>
                </div>
              </div>

              @if (editingScheduleResource()?.id === res.id) {
                <div class="schedule-editor">
                  <p style="margin:0 0 0.5rem; font-size:0.85rem; font-weight:600;">
                    Franja de atención Lunes a Viernes:
                  </p>
                  <div style="display:flex; gap:0.5rem; align-items:center; flex-wrap:wrap;">
                    <input type="time" class="form-control" style="padding:0.35rem;" [(ngModel)]="schedStart" name="schedStart" />
                    <span>a</span>
                    <input type="time" class="form-control" style="padding:0.35rem;" [(ngModel)]="schedEnd" name="schedEnd" />
                    <button type="button" class="btn btn-primary btn-sm" (click)="guardarHorario(res)">
                      Guardar Franja
                    </button>
                  </div>
                </div>
              }
            </div>
          }
        </section>
      </div>

      <!-- Listado de Servicios existentes -->
      <section class="card" style="margin-top:1.5rem;" aria-labelledby="titulo-lista-srv">
        <h2 id="titulo-lista-srv" style="font-size:1.4rem;">Catálogo Registrado</h2>
        <div class="table-list">
          @for (s of services(); track s.id) {
            <div class="list-row">
              <div>
                <strong>{{ s.name }}</strong> ({{ s.durationMin }} min · \${{ s.price || 0 }})
                <span class="badge" [class.badge-green]="s.active" [class.badge-gray]="!s.active" style="margin-left:0.5rem;">
                  {{ s.active ? 'ACTIVO' : 'INACTIVO' }}
                </span>
                <div style="font-size:0.85rem; color:var(--text-muted);">{{ s.description }}</div>
              </div>
              <div style="display:flex; gap:0.45rem;">
                <button type="button" class="btn btn-outline btn-sm" (click)="editarServicio(s)">Editar</button>
                <button type="button" class="btn btn-dark btn-sm" (click)="toggleServicio(s)">
                  {{ s.active ? 'Desactivar' : 'Activar' }}
                </button>
              </div>
            </div>
          }
        </div>
      </section>

      <!-- Gestión de Reservas con filtro por fecha y estado -->
      <section class="card" style="margin-top:1.5rem;" aria-labelledby="titulo-gestion-reservas">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:1rem; margin-bottom:1rem;">
          <h2 id="titulo-gestion-reservas" style="font-size:1.4rem; margin:0;">Gestión de Reservas</h2>
          <div style="display:flex; gap:0.65rem; flex-wrap:wrap;">
            <input
              type="date"
              class="form-control"
              aria-label="Filtrar por fecha"
              [ngModel]="filterDate()"
              (ngModelChange)="filterDate.set($event)"
            />
            <select
              class="form-control"
              aria-label="Filtrar por estado"
              [ngModel]="filterStatus()"
              (ngModelChange)="filterStatus.set($event)"
            >
              <option value="TODAS">Todos los estados</option>
              <option value="CONFIRMADA">CONFIRMADA</option>
              <option value="ATENDIDA">ATENDIDA</option>
              <option value="CANCELADA">CANCELADA</option>
            </select>
            @if (filterDate() || filterStatus() !== 'TODAS') {
              <button type="button" class="btn btn-outline btn-sm" (click)="limpiarFiltros()">Limpiar</button>
            }
          </div>
        </div>

        @if (filteredBookings().length === 0) {
          <div class="empty-state" style="padding:1.5rem;">No hay reservas que coincidan con el filtro actual.</div>
        } @else {
          <div class="table-list">
            @for (b of filteredBookings(); track b.id) {
              <div class="list-row">
                <div>
                  <span
                    class="badge"
                    [class.badge-green]="b.status === 'CONFIRMADA'"
                    [class.badge-gray]="b.status === 'ATENDIDA'"
                    [class.badge-red]="b.status === 'CANCELADA'"
                  >
                    {{ b.status }}
                  </span>
                  <strong style="margin-left:0.5rem;">{{ b.dateStr }} · {{ b.startTimeStr }}-{{ b.endTimeStr }}</strong>
                  <div style="font-size:0.9rem; margin-top:0.2rem;">
                    Cliente: <strong>{{ b.clientName }}</strong> · {{ b.serviceName }} ({{ b.resourceName }})
                  </div>
                </div>

                @if (b.status === 'CONFIRMADA') {
                  <div style="display:flex; gap:0.45rem; flex-wrap:wrap;">
                    <button type="button" class="btn btn-primary btn-sm" (click)="cambiarEstadoReserva(b, 'ATENDIDA')">
                      Marcar Atendida
                    </button>
                    <button type="button" class="btn btn-danger btn-sm" (click)="cambiarEstadoReserva(b, 'CANCELADA')">
                      Cancelar
                    </button>
                  </div>
                }
              </div>
            }
          </div>
        }
      </section>
    </div>
  `,
  styles: [`
    .admin-top { display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 1rem; margin-bottom: 1.5rem; }
    .admin-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 1.25rem; }
    .resource-box { padding: 0.85rem 0; border-bottom: 1px solid var(--border); }
    .resource-box:last-child { border-bottom: none; }
    .schedule-editor { margin-top: 0.75rem; padding: 0.75rem; background: var(--bg-page); border-radius: 8px; }
    .table-list { display: grid; gap: 0.75rem; }
    .list-row { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.75rem; padding: 0.85rem; border: 1px solid var(--border); border-radius: 8px; background: #fff; }
  `]
})
export class AdminPanelComponent implements OnInit {
  private catalogService = inject(CatalogService);
  private bookingService = inject(BookingService);

  services = signal<ServiceItem[]>([]);
  resources = signal<ResourceItem[]>([]);
  bookings = signal<BookingItem[]>([]);

  editingServiceId = signal<string | null>(null);
  srvName = '';
  srvDesc = '';
  srvDuration = 30;
  srvPrice: number | undefined = 10;
  srvImageUrl = 'images/corte.jpg';

  editingScheduleResource = signal<ResourceItem | null>(null);
  schedStart = '09:00';
  schedEnd = '18:00';

  filterDate = signal('');
  filterStatus = signal('TODAS');

  msgSuccess = signal('');
  msgError = signal('');

  filteredBookings = computed(() => {
    return this.bookings().filter(b => {
      const matchDate = !this.filterDate() || b.dateStr === this.filterDate();
      const matchStatus = this.filterStatus() === 'TODAS' || b.status === this.filterStatus();
      return matchDate && matchStatus;
    });
  });

  async ngOnInit() {
    await this.recargarTodo();
  }

  async recargarTodo() {
    const [srvs, ress, bks] = await Promise.all([
      this.catalogService.getServices(),
      this.catalogService.getResources(),
      this.bookingService.getAllBookings()
    ]);
    this.services.set(srvs);
    this.resources.set(ress);
    this.bookings.set(bks);
  }

  editarServicio(s: ServiceItem) {
    this.editingServiceId.set(s.id || null);
    this.srvName = s.name;
    this.srvDesc = s.description;
    this.srvDuration = s.durationMin;
    this.srvPrice = s.price;
    this.srvImageUrl = s.imageUrl || 'images/corte.jpg';
  }

  cancelarEdicion() {
    this.editingServiceId.set(null);
    this.srvName = '';
    this.srvDesc = '';
    this.srvDuration = 30;
    this.srvPrice = 10;
    this.srvImageUrl = 'images/corte.jpg';
  }

  async guardarServicio() {
    this.msgError.set('');
    this.msgSuccess.set('');
    if (!this.srvName.trim() || !this.srvDesc.trim() || this.srvDuration < 15) {
      this.msgError.set('Completa nombre, descripción y una duración válida (mínimo 15 min).');
      return;
    }

    const editId = this.editingServiceId();
    if (editId) {
      await this.catalogService.updateService(editId, {
        name: this.srvName.trim(),
        description: this.srvDesc.trim(),
        durationMin: Number(this.srvDuration),
        price: this.srvPrice,
        imageUrl: this.srvImageUrl.trim()
      });
      this.msgSuccess.set('Servicio actualizado correctamente.');
    } else {
      await this.catalogService.createService({
        name: this.srvName.trim(),
        description: this.srvDesc.trim(),
        durationMin: Number(this.srvDuration),
        price: this.srvPrice,
        imageUrl: this.srvImageUrl.trim(),
        category: 'Barbería',
        active: true
      });
      this.msgSuccess.set('Nuevo servicio creado y publicado en el catálogo.');
    }

    this.cancelarEdicion();
    await this.recargarTodo();
  }

  async toggleServicio(s: ServiceItem) {
    if (!s.id) return;
    await this.catalogService.toggleServiceActive(s.id, !s.active);
    this.msgSuccess.set(`Estado del servicio "${s.name}" actualizado.`);
    await this.recargarTodo();
  }

  async toggleBarbero(r: ResourceItem) {
    if (!r.id) return;
    await this.catalogService.toggleResourceActive(r.id, !r.active);
    this.msgSuccess.set(`Disponibilidad de ${r.name} actualizada.`);
    await this.recargarTodo();
  }

  abrirHorario(r: ResourceItem) {
    this.editingScheduleResource.set(r);
    this.schedStart = r.schedule?.[1]?.start || '09:00';
    this.schedEnd = r.schedule?.[1]?.end || '18:00';
  }

  async guardarHorario(r: ResourceItem) {
    if (!r.id || this.schedStart >= this.schedEnd) {
      this.msgError.set('La hora de inicio debe ser menor a la hora de cierre.');
      return;
    }

    const conflict = this.bookings().some(b =>
      b.resourceId === r.id &&
      b.status === 'CONFIRMADA' &&
      b.startMs > Date.now() &&
      (b.startTimeStr < this.schedStart || b.endTimeStr > this.schedEnd)
    );

    if (conflict) {
      this.msgError.set('No se puede reducir la franja porque existen reservas futuras confirmadas fuera de ese horario.');
      return;
    }

    const updatedSchedule = { ...r.schedule };
    for (const day of [1, 2, 3, 4, 5]) {
      updatedSchedule[day] = { enabled: true, start: this.schedStart, end: this.schedEnd };
    }

    await this.catalogService.updateResourceSchedule(r.id, updatedSchedule);
    this.editingScheduleResource.set(null);
    this.msgSuccess.set(`Horario de ${r.name} actualizado (${this.schedStart} - ${this.schedEnd}).`);
    await this.recargarTodo();
  }

  async cambiarEstadoReserva(b: BookingItem, nuevoEstado: 'ATENDIDA' | 'CANCELADA') {
    if (!b.id) return;
    this.msgError.set('');
    if (nuevoEstado === 'ATENDIDA' && b.endMs > Date.now()) {
      this.msgError.set('Solo puedes marcar como ATENDIDA una reserva cuyo horario ya finalizó.');
      return;
    }
    await this.bookingService.updateBookingStatus(b.id, nuevoEstado);
    this.msgSuccess.set(`Reserva actualizada a ${nuevoEstado}.`);
    await this.recargarTodo();
  }

  limpiarFiltros() {
    this.filterDate.set('');
    this.filterStatus.set('TODAS');
  }

  async cargarDatosDemo() {
    await this.catalogService.seedDemoData();
    this.msgSuccess.set('Los 3 servicios y los 2 barberos se cargaron correctamente.');
    await this.recargarTodo();
  }
}
