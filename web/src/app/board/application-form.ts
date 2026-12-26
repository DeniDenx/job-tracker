import { Component, inject, output } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { NewApplication } from './application.model';

@Component({
  selector: 'app-application-form',
  imports: [ReactiveFormsModule],
  template: `
    <form class="form" [formGroup]="form" (ngSubmit)="submit()">
      <h2>Новый отклик</h2>

      <label for="company">Компания</label>
      <input id="company" formControlName="company" />

      <label for="position">Должность</label>
      <input id="position" formControlName="position" />

      <label for="salary">Вилка (необязательно)</label>
      <input id="salary" formControlName="salary" placeholder="например, 250–300 тыс. ₽" />

      <label for="url">Ссылка на вакансию (необязательно)</label>
      <input id="url" formControlName="url" placeholder="https://..." />
      @if (form.controls.url.invalid && form.controls.url.touched) {
        <p class="error" role="alert">Ссылка должна начинаться с http:// или https://</p>
      }

      <div class="buttons">
        <button type="submit" class="primary" [disabled]="form.invalid">Сохранить</button>
        <button type="button" (click)="cancelled.emit()">Отмена</button>
      </div>
    </form>
  `,
  styles: `
    .form { display: flex; flex-direction: column; gap: 6px; max-width: 420px; padding: 16px;
      background: #fff; border: 1px solid #dde1e8; border-radius: 12px; margin-bottom: 20px; }
    h2 { margin: 0 0 8px; font-size: 18px; }
    input { height: 40px; padding: 0 12px; font: inherit; }
    .buttons { display: flex; gap: 8px; margin-top: 8px; }
    button { height: 40px; padding: 0 16px; font: inherit; cursor: pointer; }
    .primary { border: 0; border-radius: 8px; background: #2f5bea; color: #fff; font-weight: 600; }
    .primary:disabled { opacity: 0.5; cursor: default; }
    .error { color: #b3261e; margin: 0; font-size: 13px; }
  `,
})
export class ApplicationForm {
  private readonly fb = inject(FormBuilder).nonNullable;

  readonly submitted = output<NewApplication>();
  readonly cancelled = output<void>();

  readonly form = this.fb.group({
    company: ['', [Validators.required, Validators.pattern(/\S/)]],
    position: ['', [Validators.required, Validators.pattern(/\S/)]],
    salary: [''],
    url: ['', [Validators.pattern(/^https?:\/\/\S+$/)]],
  });

  submit() {
    if (this.form.invalid) return;
    const v = this.form.getRawValue();
    this.submitted.emit({
      company: v.company.trim(),
      position: v.position.trim(),
      salary: v.salary.trim() || undefined,
      url: v.url.trim() || undefined,
    });
  }
}
