import { JsonPipe } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { API_URL, AuthService } from '../auth/auth.service';

@Component({
  selector: 'app-board-page',
  imports: [JsonPipe],
  template: `
    <h1>Мои отклики</h1>
    <button type="button" (click)="auth.logout()">Выйти</button>
    <pre>{{ items() | json }}</pre>
  `,
})
export class BoardPage {
  protected readonly auth = inject(AuthService);
  private readonly http = inject(HttpClient);
  protected readonly items = toSignal(
    this.http.get<unknown[]>(`${API_URL}/applications`),
    { initialValue: [] },
  );
}
