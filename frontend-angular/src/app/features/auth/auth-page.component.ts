import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-auth-page',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="card" style="max-width: 440px; margin: 2rem auto;">
      <h1>{{ isRegister() ? 'Crear Cuenta de Cliente' : 'Iniciar Sesión' }}</h1>
      <form [formGroup]="form" (ngSubmit)="submit()">
        @if (isRegister()) {
          <div class="field">
            <label for="fullName">Nombre completo</label>
            <input id="fullName" formControlName="fullName" placeholder="Ej. Ana Pérez" />
          </div>
        }
        <div class="field">
          <label for="email">Correo electrónico</label>
          <input id="email" type="email" formControlName="email" placeholder="correo@ejemplo.com" />
        </div>
        <div class="field">
          <label for="password">Contraseña (mín. 6 caracteres)</label>
          <input id="password" type="password" formControlName="password" />
        </div>
        @if (errorMsg()) { <p class="alert-err" role="alert">{{ errorMsg() }}</p> }
        <button type="submit" [disabled]="form.invalid || loading()">
          {{ loading() ? 'Procesando...' : (isRegister() ? 'Registrarme' : 'Entrar') }}
        </button>
      </form>
      <p style="margin-top: 1rem;">
        <button type="button" class="btn-secondary" (click)="toggleMode()">
          {{ isRegister() ? '¿Ya tienes cuenta? Inicia sesión' : '¿Nuevo cliente? Regístrate aquí' }}
        </button>
      </p>
    </div>
  `
})
export class AuthPageComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  isRegister = signal(false);
  loading = signal(false);
  errorMsg = signal('');

  form = this.fb.group({
    fullName: [''],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  toggleMode() {
    this.isRegister.update(v => !v);
    this.errorMsg.set('');
  }

  async submit() {
    if (this.form.invalid) return;
    this.loading.set(true);
    this.errorMsg.set('');
    const { fullName, email, password } = this.form.value;
    try {
      if (this.isRegister()) {
        if (!fullName?.trim()) throw new Error('Ingresa tu nombre completo.');
        await this.auth.register(fullName.trim(), email!, password!);
      } else {
        await this.auth.login(email!, password!);
      }
      this.router.navigate(['/catalogo']);
    } catch (e: any) {
      this.errorMsg.set(e.message || 'Error de autenticación.');
    } finally {
      this.loading.set(false);
    }
  }
}
