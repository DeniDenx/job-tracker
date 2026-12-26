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
    <main class="wrap">
      <form class="auth" [formGroup]="form" (ngSubmit)="submit()">
        <div class="brand"><span class="logo" aria-hidden="true"></span>Job Tracker</div>
        <h1>{{ mode() === 'login' ? 'Вход' : 'Регистрация' }}</h1>

        <div class="field">
          <label class="label" for="email">Email</label>
          <input id="email" class="input" type="email" formControlName="email" autocomplete="email" />
        </div>

        <div class="field">
          <label class="label" for="password">Пароль</label>
          <input
            id="password"
            class="input"
            type="password"
            formControlName="password"
            [attr.autocomplete]="mode() === 'login' ? 'current-password' : 'new-password'"
          />
        </div>

        @if (error()) {
          <p class="alert" role="alert">{{ error() }}</p>
        }

        <button type="submit" class="btn btn-primary" [disabled]="form.invalid || loading()">
          {{ mode() === 'login' ? 'Войти' : 'Зарегистрироваться' }}
        </button>
        <button type="button" class="btn btn-link" (click)="toggleMode()">
          {{ mode() === 'login' ? 'Нет аккаунта? Зарегистрироваться' : 'Уже есть аккаунт? Войти' }}
        </button>
      </form>
    </main>
  `,
  styles: `
    .wrap { display: grid; place-items: center; min-height: 100vh; padding: 24px; }
    .auth {
      display: flex; flex-direction: column; gap: 16px; width: min(380px, 100%); padding: 28px;
      background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-lg);
    }
    h1 { font-size: 22px; font-weight: 700; }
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
