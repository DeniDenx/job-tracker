import { Component, OnInit, inject, signal } from '@angular/core';
import { AuthService } from '../auth/auth.service';
import { ApplicationCard } from './application-card';
import { ApplicationForm } from './application-form';
import { ApplicationStatus, NewApplication, STATUSES, STATUS_LABELS } from './application.model';
import { ApplicationsService } from './applications.service';

@Component({
  selector: 'app-board-page',
  imports: [ApplicationCard, ApplicationForm],
  template: `
    <header class="top">
      <h1>Мои отклики</h1>
      <div class="top-actions">
        <button type="button" class="primary" (click)="showForm.set(true)">+ Новый отклик</button>
        <button type="button" (click)="auth.logout()">Выйти</button>
      </div>
    </header>

    @if (error()) {
      <p class="error" role="alert">{{ error() }}</p>
    }

    @if (showForm()) {
      <app-application-form (submitted)="create($event)" (cancelled)="showForm.set(false)" />
    }

    <div class="board">
      @for (status of statuses; track status) {
        <section class="col" [attr.aria-label]="labels[status]">
          <div class="ch">
            <span>{{ labels[status] }}</span>
            <span class="cnt">{{ service.byStatus()[status].length }}</span>
          </div>
          @for (item of service.byStatus()[status]; track item.id) {
            <app-application-card
              [application]="item"
              (statusChange)="changeStatus(item.id, $event)"
              (remove)="remove(item.id)"
            />
          } @empty {
            <p class="empty">Пока пусто</p>
          }
        </section>
      }
    </div>
  `,
  styles: `
    :host { display: block; padding: 28px 40px 40px; }
    .top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; }
    h1 { margin: 0; font-size: 28px; }
    .top-actions { display: flex; gap: 8px; }
    button { height: 40px; padding: 0 16px; font: inherit; cursor: pointer; }
    .primary { border: 0; border-radius: 8px; background: #2f5bea; color: #fff; font-weight: 600; }
    .board { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 20px; align-items: start; }
    .col { background: #edeff3; border-radius: 12px; padding: 12px; display: flex; flex-direction: column; gap: 12px; }
    .ch { display: flex; justify-content: space-between; font-size: 14px; font-weight: 600; padding: 4px 4px 0; }
    .cnt { background: #fff; border-radius: 999px; padding: 2px 8px; font-size: 12px; }
    .empty { margin: 0; padding: 8px 4px; font-size: 13px; color: #5b6472; }
    .error { color: #b3261e; }
  `,
})
export class BoardPage implements OnInit {
  protected readonly auth = inject(AuthService);
  protected readonly service = inject(ApplicationsService);

  protected readonly statuses = STATUSES;
  protected readonly labels = STATUS_LABELS;
  protected readonly showForm = signal(false);
  protected readonly error = signal<string | null>(null);

  ngOnInit() {
    this.service.load().subscribe({
      error: () => this.error.set('Не удалось загрузить отклики'),
    });
  }

  create(dto: NewApplication) {
    this.error.set(null);
    this.service.create(dto).subscribe({
      next: () => this.showForm.set(false),
      error: () => this.error.set('Не удалось сохранить отклик'),
    });
  }

  changeStatus(id: number, status: ApplicationStatus) {
    this.error.set(null);
    this.service.changeStatus(id, status).subscribe({
      error: () => this.error.set('Не удалось изменить статус'),
    });
  }

  remove(id: number) {
    if (!confirm('Удалить отклик?')) return;
    this.error.set(null);
    this.service.remove(id).subscribe({
      error: () => this.error.set('Не удалось удалить отклик'),
    });
  }
}
