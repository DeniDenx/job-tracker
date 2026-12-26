import {
  AfterViewInit, Component, ElementRef, OnInit, inject, input, output, viewChild,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Application, ApplicationInput } from './application.model';

@Component({
  selector: 'app-application-form',
  imports: [ReactiveFormsModule],
  template: `
    <dialog #dlg class="modal" (cancel)="cancelled.emit()" (click)="onBackdropClick($event)">
      <form class="form" [formGroup]="form" (ngSubmit)="submit()">
        <h2>{{ initial() ? 'Редактирование отклика' : 'Новый отклик' }}</h2>

        <div class="field">
          <label class="label" for="company">Компания</label>
          <input id="company" class="input" formControlName="company" />
        </div>

        <div class="field">
          <label class="label" for="position">Должность</label>
          <input id="position" class="input" formControlName="position" />
        </div>

        <div class="field">
          <label class="label" for="salary">Вилка (необязательно)</label>
          <input id="salary" class="input" formControlName="salary" placeholder="например, 250–300 тыс. ₽" />
        </div>

        <div class="field">
          <label class="label" for="url">Ссылка на вакансию (необязательно)</label>
          <input id="url" class="input" formControlName="url" placeholder="https://..." />
          @if (form.controls.url.invalid && form.controls.url.touched) {
            <p class="alert hint" role="alert">Ссылка должна начинаться с http:// или https://</p>
          }
        </div>

        <div class="field">
          <label class="label" for="notes">Заметки (необязательно)</label>
          <textarea id="notes" class="input" formControlName="notes" rows="3"></textarea>
        </div>

        <div class="buttons">
          <button type="button" class="btn" (click)="cancelled.emit()">Отмена</button>
          <button type="submit" class="btn btn-primary" [disabled]="form.invalid">Сохранить</button>
        </div>
      </form>
    </dialog>
  `,
  styles: `
    .modal {
      width: min(460px, calc(100vw - 32px)); padding: 0; border: 0;
      border-radius: var(--radius-lg); background: var(--surface); color: var(--text);
      box-shadow: var(--shadow-lift);
    }
    .modal::backdrop { background: rgb(16 24 40 / 45%); }
    .form { display: flex; flex-direction: column; gap: 14px; padding: 24px; }
    h2 { font-size: 20px; font-weight: 700; }
    .hint { margin-top: 6px; font-size: 13px; }
    .buttons { display: flex; justify-content: flex-end; gap: 8px; margin-top: 4px; }
  `,
})
export class ApplicationForm implements OnInit, AfterViewInit {
  private readonly fb = inject(FormBuilder).nonNullable;
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dlg');

  readonly initial = input<Application | null>(null);
  readonly submitted = output<ApplicationInput>();
  readonly cancelled = output<void>();

  readonly form = this.fb.group({
    company: ['', [Validators.required, Validators.pattern(/\S/)]],
    position: ['', [Validators.required, Validators.pattern(/\S/)]],
    salary: [''],
    url: ['', [Validators.pattern(/^https?:\/\/\S+$/)]],
    notes: [''],
  });

  ngOnInit() {
    const item = this.initial();
    if (item) {
      this.form.patchValue({
        company: item.company,
        position: item.position,
        salary: item.salary ?? '',
        url: item.url ?? '',
        notes: item.notes ?? '',
      });
    }
  }

  ngAfterViewInit() {
    this.dialog().nativeElement.showModal();
  }

  onBackdropClick(event: MouseEvent) {
    if (event.target === this.dialog().nativeElement) {
      this.cancelled.emit();
    }
  }

  submit() {
    if (this.form.invalid) return;
    const v = this.form.getRawValue();
    this.submitted.emit({
      company: v.company.trim(),
      position: v.position.trim(),
      salary: v.salary.trim() || null,
      url: v.url.trim() || null,
      notes: v.notes.trim() || null,
    });
  }
}
