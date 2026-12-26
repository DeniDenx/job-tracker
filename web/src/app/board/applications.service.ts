import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { catchError, defer, tap, throwError } from 'rxjs';
import { API_URL } from '../auth/auth.service';
import { Application, ApplicationInput, ApplicationStatus } from './application.model';

@Injectable({ providedIn: 'root' })
export class ApplicationsService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/applications`;
  private readonly state = signal<Application[]>([]);
  readonly total = computed(() => this.state().length);

  readonly query = signal('');

  private readonly filtered = computed(() => {
    const q = this.query().trim().toLowerCase();
    if (!q) return this.state();
    return this.state().filter(
      (i) => i.company.toLowerCase().includes(q) || i.position.toLowerCase().includes(q),
    );
  });

  readonly byStatus = computed(() => {
    const groups: Record<ApplicationStatus, Application[]> = {
      applied: [],
      interview: [],
      offer: [],
      rejected: [],
    };
    for (const item of this.filtered()) {
      groups[item.status].push(item);
    }
    return groups;
  });

  load() {
    return this.http.get<Application[]>(this.url).pipe(tap((items) => this.state.set(items)));
  }

  create(dto: ApplicationInput) {
    return this.http
      .post<Application>(this.url, dto)
      .pipe(tap((created) => this.state.update((items) => [created, ...items])));
  }

  update(id: number, dto: ApplicationInput) {
    return this.http
      .patch<Application>(`${this.url}/${id}`, dto)
      .pipe(
        tap((updated) =>
          this.state.update((items) => items.map((i) => (i.id === updated.id ? updated : i))),
        ),
      );
  }

  changeStatus(id: number, status: ApplicationStatus) {
    return defer(() => {
      const previous = this.state().find((i) => i.id === id)?.status;
      this.setStatus(id, status);

      return this.http.patch<Application>(`${this.url}/${id}`, { status }).pipe(
        tap((updated) =>
          this.state.update((items) => items.map((i) => (i.id === updated.id ? updated : i))),
        ),
        catchError((err) => {
          if (previous) this.setStatus(id, previous);
          return throwError(() => err);
        }),
      );
    });
  }

  remove(id: number) {
    return this.http
      .delete<void>(`${this.url}/${id}`)
      .pipe(tap(() => this.state.update((items) => items.filter((i) => i.id !== id))));
  }

  private setStatus(id: number, status: ApplicationStatus) {
    this.state.update((items) => items.map((i) => (i.id === id ? { ...i, status } : i)));
  }
}
