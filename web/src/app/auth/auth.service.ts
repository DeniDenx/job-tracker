import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { tap } from 'rxjs';
import { environment } from '../../environments/environment';


export const API_URL = environment.apiUrl;
const TOKEN_KEY = 'access_token';

interface TokenResponse {
  accessToken: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly tokenState = signal<string | null>(localStorage.getItem(TOKEN_KEY));

  readonly token = this.tokenState.asReadonly();
  readonly isLoggedIn = computed(() => this.tokenState() !== null);

  login(email: string, password: string) {
    return this.http
      .post<TokenResponse>(`${API_URL}/auth/login`, { email, password })
      .pipe(tap((res) => this.saveToken(res.accessToken)));
  }

  register(email: string, password: string) {
    return this.http
      .post<TokenResponse>(`${API_URL}/auth/register`, { email, password })
      .pipe(tap((res) => this.saveToken(res.accessToken)));
  }

  logout() {
    localStorage.removeItem(TOKEN_KEY);
    this.tokenState.set(null);
    this.router.navigateByUrl('/login');
  }

  private saveToken(token: string) {
    localStorage.setItem(TOKEN_KEY, token);
    this.tokenState.set(token);
  }
}
