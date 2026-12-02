import { Component, inject } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { AuthService } from './core/services/auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="layout-wrapper">
      <header class="navbar">
        <div class="nav-container">
          <a routerLink="/catalogo" class="brand">
            <span class="brand-icon" aria-hidden="true">✂</span>
            <div>
              <span class="brand-title brand-font">URBAN CUT STUDIO</span>
              <span class="brand-sub">Barbería &amp; Grooming</span>
            </div>
          </a>

          <nav aria-label="Menú principal" class="nav-links">
            <a routerLink="/catalogo" routerLinkActive="active">Servicios</a>

            @if (authService.currentUser(); as user) {
              <a routerLink="/mis-reservas" routerLinkActive="active">Mis Reservas</a>

              @if (user.role === 'ADMIN') {
                <a routerLink="/admin" routerLinkActive="active" class="admin-link">Administración</a>
              }

              <div class="user-pill">
                <span class="user-name">{{ user.fullName }}</span>
                <span class="role-tag">{{ user.role }}</span>
                <button type="button" class="btn-logout" (click)="logout()">Salir</button>
              </div>
            } @else {
              <a routerLink="/acceso" routerLinkActive="active" class="btn btn-primary btn-sm">
                Ingresar / Registro
              </a>
            }
          </nav>
        </div>
      </header>

      <main class="main-content">
        <router-outlet></router-outlet>
      </main>

      <footer class="footer">
        <div class="container footer-grid">
          <div>
            <strong class="brand-font" style="font-size:1.1rem; color:#fff;">URBAN CUT STUDIO</strong>
            <p style="margin:0.35rem 0 0; font-size:0.88rem; color:#a1a1aa;">
              Cortes clásicos, fades y ritual tradicional de barba con reserva por turnos.
            </p>
          </div>
          <div style="font-size:0.88rem; color:#a1a1aa;">
            <div><strong style="color:#e4e4e7;">Horario:</strong> Lunes a Viernes 09:00 - 18:00 · Sábados 09:00 - 16:00</div>
            <div><strong style="color:#e4e4e7;">Zona Horaria:</strong> America/Guayaquil (UTC-5) · Cuenca, Ecuador</div>
          </div>
        </div>
      </footer>
    </div>
  `,
  styles: [`
    .layout-wrapper { min-height: 100vh; display: flex; flex-direction: column; }
    .main-content { flex: 1; }
    .navbar { background: var(--bg-dark); color: #fff; border-bottom: 3px solid var(--gold); position: sticky; top: 0; z-index: 20; }
    .nav-container { max-width: 1120px; margin: 0 auto; padding: 0.75rem 1.25rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 0.85rem; }
    .brand { display: flex; align-items: center; gap: 0.65rem; text-decoration: none; color: #fff; }
    .brand-icon { width: 38px; height: 38px; border-radius: 8px; background: var(--gold); color: #fff; display: grid; place-items: center; font-size: 1.25rem; font-weight: 700; }
    .brand-title { display: block; font-size: 1.25rem; font-weight: 700; line-height: 1.1; }
    .brand-sub { display: block; font-size: 0.72rem; color: #d4d4d8; text-transform: uppercase; letter-spacing: 0.08em; }
    .nav-links { display: flex; align-items: center; gap: 1.15rem; flex-wrap: wrap; }
    .nav-links a:not(.btn) { color: #d4d4d8; text-decoration: none; font-weight: 500; font-size: 0.95rem; padding: 0.3rem 0; border-bottom: 2px solid transparent; }
    .nav-links a:not(.btn):hover, .nav-links a.active:not(.btn) { color: #fff; border-bottom-color: var(--gold); }
    .admin-link { color: #fbbf24 !important; }
    .user-pill { display: flex; align-items: center; gap: 0.5rem; background: var(--bg-dark-soft); padding: 0.3rem 0.45rem 0.3rem 0.75rem; border-radius: 999px; border: 1px solid #2e313a; }
    .user-name { font-size: 0.85rem; font-weight: 600; color: #fff; }
    .role-tag { font-size: 0.7rem; background: rgba(200, 138, 46, 0.2); color: #fbbf24; padding: 0.12rem 0.45rem; border-radius: 999px; font-weight: 700; }
    .btn-logout { background: #2e313a; color: #fff; border: none; border-radius: 999px; padding: 0.28rem 0.7rem; font-size: 0.8rem; font-weight: 600; cursor: pointer; }
    .btn-logout:hover { background: var(--danger); }
    .footer { background: var(--bg-dark); color: #fff; padding: 1.75rem 0; margin-top: 3rem; border-top: 1px solid #27272a; }
    .footer-grid { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem; }
  `]
})
export class AppComponent {
  authService = inject(AuthService);
  private router = inject(Router);

  async logout() {
    await this.authService.logout();
    this.router.navigate(['/catalogo']);
  }
}
