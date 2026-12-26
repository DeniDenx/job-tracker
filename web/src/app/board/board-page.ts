import { CdkDrag, CdkDragDrop, CdkDragHandle, CdkDropList, CdkDropListGroup } from '@angular/cdk/drag-drop';
import { Component, OnInit, inject, signal } from '@angular/core';
import { AuthService } from '../auth/auth.service';
import { ApplicationCard } from './application-card';
import { ApplicationForm } from './application-form';
import {
  Application, ApplicationInput, ApplicationStatus, STATUSES, STATUS_LABELS,
} from './application.model';
import { ApplicationsService } from './applications.service';

@Component({
  selector: 'app-board-page',
  imports: [ApplicationCard, ApplicationForm, CdkDropListGroup, CdkDropList, CdkDrag, CdkDragHandle],
  template: `
    <header class="appbar">
      <div class="brand"><span class="logo" aria-hidden="true"></span>Job Tracker</div>
      <button type="button" class="btn btn-sm" (click)="auth.logout()">Выйти</button>
    </header>

    <main class="page">
      <div class="title-row">
        <div>
          <h1>Мои отклики</h1>
          <p class="sub">Всего: {{ service.total() }}</p>
        </div>
        <button type="button" class="btn btn-primary" (click)="openCreate()">+ Новый отклик</button>
      </div>

      <input
        type="search"
        class="input search"
        aria-label="Поиск по компании или должности"
        placeholder="Поиск по компании или должности"
        [value]="service.query()"
        (input)="onSearch($event)"
      />

      @if (error()) {
        <p class="alert" role="alert">{{ error() }}</p>
      }

      @if (showForm()) {
        <app-application-form (submitted)="create($event)" (cancelled)="showForm.set(false)" />
      }
      @if (editing(); as item) {
        <app-application-form
          [initial]="item"
          (submitted)="update(item.id, $event)"
          (cancelled)="editing.set(null)"
        />
      }

      <div class="board" cdkDropListGroup>
        @for (status of statuses; track status) {
          <section
            class="col"
            [attr.aria-label]="labels[status]"
            cdkDropList
            cdkDropListSortingDisabled
            [cdkDropListData]="status"
            (cdkDropListDropped)="onDrop($event, status)"
          >
            <div class="ch">
              <span><i class="dot" [attr.data-status]="status"></i>{{ labels[status] }}</span>
              <span class="cnt">{{ service.byStatus()[status].length }}</span>
            </div>
            @for (item of service.byStatus()[status]; track item.id) {
              <div cdkDrag [cdkDragData]="item.id">
                <span cdkDragHandle class="handle" aria-hidden="true">⠿</span>
                <app-application-card
                  [application]="item"
                  (statusChange)="changeStatus(item.id, $event)"
                  (edit)="startEdit(item)"
                  (remove)="remove(item.id)"
                />
              </div>
            } @empty {
              <p class="empty">Пока пусто</p>
            }
          </section>
        }
      </div>
    </main>
  `,
  styles: `
    :host { display: block; }

    .appbar {
      position: sticky; top: 0; z-index: 10;
      display: flex; align-items: center; justify-content: space-between;
      height: 60px; padding: 0 40px;
      background: var(--surface); border-bottom: 1px solid var(--border);
    }

    .page { max-width: 1440px; margin: 0 auto; padding: 28px 40px 48px; }
    .title-row {
      display: flex; align-items: flex-end; justify-content: space-between;
      flex-wrap: wrap; gap: 16px; margin-bottom: 20px;
    }
    h1 { font-size: 28px; line-height: 1.2; font-weight: 700; letter-spacing: -0.01em; }
    .sub { margin-top: 4px; font-size: 14px; color: var(--muted); }
    .search { max-width: 340px; margin-bottom: 20px; }
    .alert { margin-bottom: 16px; }

    .board {
      display: grid; align-items: start; gap: 20px;
      grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
    }
    .col {
      display: flex; flex-direction: column; gap: 12px; min-height: 120px;
      padding: 12px; border-radius: var(--radius-lg); background: var(--surface-muted);
    }
    .ch {
      display: flex; align-items: center; justify-content: space-between;
      padding: 4px 4px 0; font-size: 14px; font-weight: 600;
    }
    .cnt {
      min-width: 24px; padding: 2px 8px; border-radius: 999px; text-align: center;
      background: var(--surface); font-size: 12px; font-weight: 600; color: #3a4250;
    }
    .empty { padding: 8px 4px; font-size: 13px; color: var(--muted); }

    .dot { display: inline-block; width: 8px; height: 8px; margin-right: 8px; border-radius: 50%; background: #8a93a1; }
    .dot[data-status='applied'] { background: #2f5bea; }
    .dot[data-status='interview'] { background: #c98a00; }
    .dot[data-status='offer'] { background: #1e8a4c; }
    .dot[data-status='rejected'] { background: #8a93a1; }

    .handle {
      display: block; padding: 0 0 4px; text-align: center;
      font-size: 14px; line-height: 14px; color: #6b7482; cursor: grab; user-select: none;
    }
    .handle:active { cursor: grabbing; }

    @media (max-width: 640px) {
      .appbar { padding: 0 16px; }
      .page { padding: 20px 16px 40px; }
    }
  `,
})
export class BoardPage implements OnInit {
  protected readonly auth = inject(AuthService);
  protected readonly service = inject(ApplicationsService);

  protected readonly statuses = STATUSES;
  protected readonly labels = STATUS_LABELS;
  protected readonly showForm = signal(false);
  protected readonly editing = signal<Application | null>(null);
  protected readonly error = signal<string | null>(null);

  ngOnInit() {
    this.service.load().subscribe({
      error: () => this.error.set('Не удалось загрузить отклики'),
    });
  }

  onSearch(event: Event) {
    this.service.query.set((event.target as HTMLInputElement).value);
  }

  onDrop(event: CdkDragDrop<ApplicationStatus, ApplicationStatus, number>, target: ApplicationStatus) {
    if (event.previousContainer.data === target) return;
    this.changeStatus(event.item.data, target);
  }

  openCreate() {
    this.editing.set(null);
    this.showForm.set(true);
  }

  startEdit(item: Application) {
    this.showForm.set(false);
    this.editing.set(item);
  }

  create(dto: ApplicationInput) {
    this.error.set(null);
    this.service.create(dto).subscribe({
      next: () => this.showForm.set(false),
      error: () => this.error.set('Не удалось сохранить отклик'),
    });
  }

  update(id: number, dto: ApplicationInput) {
    this.error.set(null);
    this.service.update(id, dto).subscribe({
      next: () => this.editing.set(null),
      error: () => this.error.set('Не удалось сохранить изменения'),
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
