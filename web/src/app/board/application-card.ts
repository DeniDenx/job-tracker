import { Component, input, output } from '@angular/core';
import { Application, ApplicationStatus, STATUS_LABELS, STATUSES } from './application.model';

@Component({
  selector: 'app-application-card',
  template: `
    <article class="card">
      <div class="co">{{ application().company }}</div>
      <div class="ps">{{ application().position }}</div>

      @if (application().salary || application().url) {
        <div class="meta">
          @if (application().salary; as salary) {
            <span class="chip">{{ salary }}</span>
          }
          @if (application().url; as url) {
            <a [href]="url" target="_blank" rel="noopener noreferrer">Вакансия</a>
          }
        </div>
      }

      @if (application().notes; as notes) {
        <p class="notes">{{ notes }}</p>
      }

      <div class="actions">
        <select class="input input-sm" aria-label="Статус отклика" (change)="onStatusChange($event)">
          @for (s of statuses; track s) {
            <option [value]="s" [selected]="s === application().status">{{ labels[s] }}</option>
          }
        </select>
        <div class="buttons">
          <button type="button" class="btn btn-sm" (click)="edit.emit()">Изменить</button>
          <button type="button" class="btn btn-sm btn-danger" (click)="remove.emit()">Удалить</button>
        </div>
      </div>
    </article>
  `,
  styles: `
    .card {
      display: flex; flex-direction: column; gap: 6px; padding: 14px;
      background: var(--surface); border: 1px solid var(--border); border-radius: var(--radius-md);
    }
    .co { font-size: 15px; font-weight: 600; }
    .ps { font-size: 13px; color: var(--muted); }
    .meta { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; margin-top: 2px; font-size: 13px; }
    .meta a { color: var(--accent-ink); }
    .chip {
      padding: 2px 8px; border-radius: 6px;
      background: var(--accent-soft); color: var(--accent-ink); font-size: 12px; font-weight: 500;
    }
    .notes {
      display: -webkit-box; overflow: hidden; -webkit-line-clamp: 2; -webkit-box-orient: vertical;
      font-size: 12px; color: var(--muted);
    }
    .actions { display: flex; flex-direction: column; gap: 8px; margin-top: 8px; }
    .buttons { display: flex; gap: 8px; }
  `,
})
export class ApplicationCard {
  readonly application = input.required<Application>();
  readonly statusChange = output<ApplicationStatus>();
  readonly edit = output<void>();
  readonly remove = output<void>();

  protected readonly statuses = STATUSES;
  protected readonly labels = STATUS_LABELS;

  protected onStatusChange(event: Event) {
    const value = (event.target as HTMLSelectElement).value as ApplicationStatus;
    this.statusChange.emit(value);
  }
}
