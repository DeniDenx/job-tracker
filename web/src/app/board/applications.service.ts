import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { tap } from 'rxjs';
import { API_URL } from '../auth/auth.service';
import { Application, ApplicationStatus, NewApplication } from './application.model';

@Injectable({ providedIn: 'root' })
export class ApplicationsService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/applications`;
  private readonly state = signal<Application[]>([]);

  readonly byStatus = computed(() => {
    const groups: Record<ApplicationStatus, Application[]> = {
      applied: [],
      interview: [],
      offer: [],
      rejected: [],
    };
    for (const item of this.state()) {
      groups[item.status].push(item);
    }
    return groups;
  });

  load() {
    return this.http.get<Application[]>(this.url).pipe(tap((items) => this.state.set(items)));
  }

  create(dto: NewApplication) {
    return this.http
      .post<Application>(this.url, dto)
      .pipe(tap((created) => this.state.update((items) => [created, ...items])));
  }

  changeStatus(id: number, status: ApplicationStatus) {
    return this.http.patch<Application>(`${this.url}/${id}`, { status }).pipe(
      tap((updated) =>
        this.state.update((items) => items.map((i) => (i.id === updated.id ? updated : i))),
      ),
    );
  }

  remove(id: number) {
    return this.http
      .delete<void>(`${this.url}/${id}`)
      .pipe(tap(() => this.state.update((items) => items.filter((i) => i.id !== id))));
  }
}
