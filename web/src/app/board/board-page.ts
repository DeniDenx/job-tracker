import { CdkDrag, CdkDragDrop, CdkDragHandle, CdkDropList, CdkDropListGroup } from '@angular/cdk/drag-drop';
import { Component, OnInit, inject, signal } from '@angular/core';
import { AuthService } from '../auth/auth.service';
import { ApplicationCard } from './application-card';
import { ApplicationForm } from './application-form';
import { ApplicationStatus, NewApplication, STATUSES, STATUS_LABELS } from './application.model';
import { ApplicationsService } from './applications.service';

@Component({
  selector: 'app-board-page',
  imports: [
    ApplicationCard,
    ApplicationForm,
    CdkDropListGroup,
    CdkDropList,
    CdkDrag,
    CdkDragHandle,
  ],
  template: `
    <header class="top">
      <h1>Мои отклики</h1>
      <div class="top-actions">
        <button type="button" class="primary" (click)="showForm.set(true)">+ Новый отклик</button>
        <button type="button" (click)="auth.logout()">Выйти</button>
      </div>
    </header>

    <input
      type="search"
      class="search"
      aria-label="Поиск по компании или должности"
      placeholder="Поиск по компании или должности"
      [value]="service.query()"
      (input)="onSearch($event)"
    />

    @if (error()) {
      <p class="error" role="alert">{{ error() }}</p>
    }

    @if (showForm()) {
      <app-application-form (submitted)="create($event)" (cancelled)="showForm.set(false)" />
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
            <span>{{ labels[status] }}</span>
            <span class="cnt">{{ service.byStatus()[status].length }}</span>
          </div>
          @for (item of service.byStatus()[status]; track item.id) {
            <div cdkDrag [cdkDragData]="item.id">
              <span cdkDragHandle class="handle" aria-hidden="true">⠿</span>
              <app-application-card
                [application]="item"
                (statusChange)="changeStatus(item.id, $event)"
                (remove)="remove(item.id)"
              />
            </div>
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
    .search { width: 320px; max-width: 100%; height: 40px; padding: 0 12px; margin-bottom: 20px;
      border: 1px solid #c9cfd9; border-radius: 8px; font: inherit; }
    .board { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 20px; align-items: start; }
    .col { background: #edeff3; border-radius: 12px; padding: 12px; min-height: 120px;
      display: flex; flex-direction: column; gap: 12px; }
    .ch { display: flex; justify-content: space-between; font-size: 14px; font-weight: 600; padding: 4px 4px 0; }
    .cnt { background: #fff; border-radius: 999px; padding: 2px 8px; font-size: 12px; }
    .empty { margin: 0; padding: 8px 4px; font-size: 13px; color: #5b6472; }
    .handle { display: block; text-align: center; cursor: grab; color: #5b6472; font-size: 14px;
      line-height: 14px; padding: 2px 0 4px; user-select: none; }
    .handle:active { cursor: grabbing; }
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

  onSearch(event: Event) {
    this.service.query.set((event.target as HTMLInputElement).value);
  }

  onDrop(event: CdkDragDrop<ApplicationStatus, ApplicationStatus, number>, target: ApplicationStatus) {
    if (event.previousContainer.data === target) return;
    this.changeStatus(event.item.data, target);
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
