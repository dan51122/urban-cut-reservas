import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-auth-page',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="container" style="max-width:460px; margin-top:1.5rem;">
      <div class="card">
        <div style="text-align:center; margin-bottom:1.25rem;">
          <span class="badge badge-gold">ACCESO DE CLIENTES Y ADMINISTRACIÓN</span>
          <h1 style="font-size:1.85rem; margin:0.5rem 0 0.25rem;">
            {{ isRegisterMode() ? 'Crear Cuenta de Cliente' : 'Iniciar Sesión' }}
          </h1>
          <p style="margin:0; color:var(--text-muted); font-size:0.9rem;">
            {{ isRegisterMode()
              ? 'Regístrate para agendar y gestionar tus citas en Urban Cut Studio.'
              : 'Ingresa tus credenciales para reservar o administrar el estudio.' }}
          </p>
        </div>

        @if (errorMsg()) {
          <div class="alert alert-error" role="alert">{{ errorMsg() }}</div>
        }

        <form (ngSubmit)="onSubmit()">
          @if (isRegisterMode()) {
            <div class="form-group">
              <label for="input-fullname">Nombre completo</label>
              <input
                id="input-fullname"
                type="text"
                class="form-control"
                [(ngModel)]="fullName"
                name="fullName"
                placeholder="Ej. Juan Pérez"
                required
              />
            </div>
          }

          <div class="form-group">
            <label for="input-email">Correo electrónico</label>
            <input
              id="input-email"
              type="email"
              class="form-control"
              [(ngModel)]="email"
              name="email"
              placeholder="correo@ejemplo.com"
              required
            />
          </div>

          <div class="form-group">
            <label for="input-password">Contraseña (mínimo 6 caracteres)</label>
            <input
              id="input-password"
              type="password"
              class="form-control"
              [(ngModel)]="password"
              name="password"
              placeholder="••••••"
              required
            />
          </div>

          <button type="submit" class="btn btn-primary" style="width:100%;" [disabled]="loading()">
            {{ loading() ? 'Procesando...' : (isRegisterMode() ? 'Registrarme como Cliente' : 'Ingresar') }}
          </button>
        </form>

        <div style="text-align:center; margin-top:1.25rem; padding-top:1rem; border-top:1px solid var(--border);">
          <button
            type="button"
            class="btn btn-outline btn-sm"
            (click)="toggleMode()"
          >
            {{ isRegisterMode() ? '¿Ya tienes cuenta? Inicia sesión' : '¿Nuevo cliente? Regístrate aquí' }}
          </button>
        </div>
      </div>
    </div>
  `
})
export class AuthPageComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  isRegisterMode = signal(false);
  fullName = '';
  email = '';
  password = '';
  loading = signal(false);
  errorMsg = signal('');

  toggleMode() {
    this.isRegisterMode.update(v => !v);
    this.errorMsg.set('');
  }

  async onSubmit() {
    this.errorMsg.set('');

    if (!this.email.includes('@') || this.password.length < 6) {
      this.errorMsg.set('Ingresa un correo válido y una contraseña de al menos 6 caracteres.');
      return;
    }

    if (this.isRegisterMode() && this.fullName.trim().length < 3) {
      this.errorMsg.set('Ingresa tu nombre completo (mínimo 3 caracteres).');
      return;
    }

    this.loading.set(true);
    try {
      if (this.isRegisterMode()) {
        await this.authService.registerClient(this.fullName.trim(), this.email.trim(), this.password);
      } else {
        await this.authService.login(this.email.trim(), this.password);
      }
      this.router.navigate(['/catalogo']);
    } catch (err: any) {
      this.errorMsg.set('No se pudo autenticar. Verifica tus credenciales o si el correo ya está registrado.');
    } finally {
      this.loading.set(false);
    }
  }
}
