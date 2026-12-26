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
            <span>{{ salary }}</span>
          }
          @if (application().url; as url) {
            <a [href]="url" target="_blank" rel="noopener noreferrer">Вакансия</a>
          }
        </div>
      }

      <div class="actions">
        <select aria-label="Статус отклика" (change)="onStatusChange($event)">
          @for (s of statuses; track s) {
            <option [value]="s" [selected]="s === application().status">{{ labels[s] }}</option>
          }
        </select>
        <button type="button" (click)="remove.emit()">Удалить</button>
      </div>
    </article>
  `,
  styles: `
    .card { background: #fff; border: 1px solid #dde1e8; border-radius: 10px; padding: 14px;
      display: flex; flex-direction: column; gap: 6px; }
    .co { font-size: 15px; font-weight: 600; }
    .ps { font-size: 13px; color: #4a5362; }
    .meta { display: flex; gap: 12px; font-size: 12px; color: #5b6472; }
    .meta a { color: #1f3fb0; }
    .actions { display: flex; gap: 8px; margin-top: 8px; }
    select, button { height: 32px; font: inherit; font-size: 13px; }
    select { flex: 1; }
  `,
})
export class ApplicationCard {
  readonly application = input.required<Application>();
  readonly statusChange = output<ApplicationStatus>();
  readonly remove = output<void>();

  protected readonly statuses = STATUSES;
  protected readonly labels = STATUS_LABELS;

  protected onStatusChange(event: Event) {
    const value = (event.target as HTMLSelectElement).value as ApplicationStatus;
    this.statusChange.emit(value);
  }
}
