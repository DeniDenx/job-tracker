import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';

type Mode = 'login' | 'register';

@Component({
  selector: 'app-login-page',
  imports: [ReactiveFormsModule],
  template: `
    <form class="auth" [formGroup]="form" (ngSubmit)="submit()">
      <h1>{{ mode() === 'login' ? 'Вход' : 'Регистрация' }}</h1>

      <label for="email">Email</label>
      <input id="email" type="email" formControlName="email" autocomplete="email" />

      <label for="password">Пароль</label>
      <input
        id="password"
        type="password"
        formControlName="password"
        [attr.autocomplete]="mode() === 'login' ? 'current-password' : 'new-password'"
      />

      @if (error()) {
        <p class="error" role="alert">{{ error() }}</p>
      }

      <button type="submit" [disabled]="form.invalid || loading()">
        {{ mode() === 'login' ? 'Войти' : 'Зарегистрироваться' }}
      </button>
      <button type="button" class="link" (click)="toggleMode()">
        {{ mode() === 'login' ? 'Нет аккаунта? Зарегистрироваться' : 'Уже есть аккаунт? Войти' }}
      </button>
    </form>
  `,
  styles: `
    .auth { display: flex; flex-direction: column; gap: 8px; max-width: 360px; margin: 80px auto; }
    input { height: 40px; padding: 0 12px; font: inherit; }
    button { height: 40px; font: inherit; cursor: pointer; }
    .link { border: 0; background: none; color: #2f5bea; }
    .error { color: #b3261e; margin: 0; }
  `,
})
export class LoginPage {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly fb = inject(FormBuilder).nonNullable;

  readonly form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
  });

  readonly mode = signal<Mode>('login');
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  toggleMode() {
    this.mode.update((m) => (m === 'login' ? 'register' : 'login'));
    this.error.set(null);
  }

  submit() {
    if (this.form.invalid) return;

    const { email, password } = this.form.getRawValue();
    this.loading.set(true);
    this.error.set(null);

    const request$ =
      this.mode() === 'login'
        ? this.auth.login(email, password)
        : this.auth.register(email, password);

    request$.subscribe({
      next: () => this.router.navigateByUrl('/'),
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);
        this.error.set(this.messageFor(err));
      },
    });
  }

  private messageFor(err: HttpErrorResponse): string {
    switch (err.status) {
      case 401:
        return 'Неверный email или пароль';
      case 409:
        return 'Этот email уже зарегистрирован';
      case 400:
        return 'Проверьте email и пароль (минимум 8 символов)';
      default:
        return 'Не удалось связаться с сервером';
    }
  }
}
