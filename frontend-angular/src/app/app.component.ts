import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { AuthService } from './core/services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink],
  template: `
    <header style="background:#0f172a; color:#fff; padding:0.9rem 0;">
      <nav class="container" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:1rem;">
        <a routerLink="/catalogo" style="color:#fff; font-weight:700; text-decoration:none; font-size:1.15rem;">Urban Cut Studio</a>
        <div style="display:flex; gap:1rem; align-items:center;">
          <a routerLink="/catalogo" style="color:#e2e8f0; text-decoration:none;">Servicios</a>
          @if (auth.currentUser()) {
            <a routerLink="/mis-reservas" style="color:#e2e8f0; text-decoration:none;">Mis Reservas</a>
            @if (auth.currentUser()?.role === 'ADMIN') {
              <a routerLink="/admin" style="color:#93c5fd; font-weight:700; text-decoration:none;">Administración</a>
            }
            <span style="font-size:0.85rem; color:#cbd5e1;">({{ auth.currentUser()?.fullName }})</span>
            <button type="button" class="btn-secondary" (click)="logout()">Salir</button>
          } @else {
            <a routerLink="/acceso" style="color:#93c5fd; font-weight:700; text-decoration:none;">Ingresar / Registro</a>
          }
        </div>
      </nav>
    </header>
    <main class="container">
      @if (auth.authReady()) { <router-outlet /> }
    </main>
  `
})
export class AppComponent {
  auth = inject(AuthService);
  private router = inject(Router);

  async logout() {
    await this.auth.logout();
    this.router.navigate(['/catalogo']);
  }
}
