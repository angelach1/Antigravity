import {ChangeDetectionStrategy, Component, effect, input, output} from '@angular/core';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {MatIconModule} from '@angular/material/icon';
import {TaskItem, TaskPriority, TaskProject, TaskStatus} from '../models/task.model';
import {TODAY_ISO} from '../state/task-store';

export interface TaskFormPayload {
  title: string;
  description: string;
  project: TaskProject;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string;
  dueTime: string;
  durationMinutes: number;
}

@Component({
  selector: 'app-task-modal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, MatIconModule],
  host: {
    '(document:keydown.escape)': 'onEscape()',
  },
  template: `
    @if (open()) {
      <div
        class="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
        role="dialog"
        aria-modal="true"
        [attr.aria-label]="editingTask() ? 'Editar tarea' : 'Nueva tarea'"
      >
        <div
          class="w-full max-w-lg rounded-xl border border-border-subtle bg-surface-lowest text-on-surface shadow-lg"
        >
          <div class="flex items-center justify-between border-b border-border-subtle px-6 py-4">
            <div>
              <h2 class="text-lg font-semibold tracking-tight text-on-surface">
                {{ editingTask() ? 'Editar tarea' : 'Nueva tarea' }}
              </h2>
              <p class="mt-0.5 text-xs text-on-surface-variant">
                Define el objetivo, prioridad y programación en tu agenda.
              </p>
            </div>
            <button
              type="button"
              (click)="closed.emit()"
              aria-label="Cerrar ventana"
              class="inline-flex h-9 w-9 items-center justify-center rounded-lg text-on-surface-variant transition-colors hover:bg-surface-container hover:text-on-surface focus-visible:outline-2 focus-visible:outline-primary"
            >
              <mat-icon class="text-[20px]!">close</mat-icon>
            </button>
          </div>

          <form [formGroup]="form" (ngSubmit)="submit()" class="space-y-4 px-6 py-5">
            <div>
              <label for="task-title" class="mb-1.5 block text-xs font-medium text-on-surface">
                Título de la tarea
              </label>
              <input
                id="task-title"
                type="text"
                formControlName="title"
                placeholder="Ej. Preparar revisión de objetivos Q4"
                class="w-full rounded-lg border border-border-subtle bg-surface px-3.5 py-2 text-sm text-on-surface placeholder:text-outline focus:border-primary focus:outline-none"
              />
              @if (form.controls.title.touched && form.controls.title.invalid) {
                <p class="mt-1 text-xs text-error">El título es obligatorio (mínimo 3 caracteres).</p>
              }
            </div>

            <div>
              <label for="task-desc" class="mb-1.5 block text-xs font-medium text-on-surface">
                Notas o contexto
              </label>
              <textarea
                id="task-desc"
                rows="3"
                formControlName="description"
                placeholder="Detalles clave, enlaces o criterios de aceptación..."
                class="w-full resize-none rounded-lg border border-border-subtle bg-surface px-3.5 py-2 text-sm text-on-surface placeholder:text-outline focus:border-primary focus:outline-none"
              ></textarea>
            </div>

            <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label for="task-project" class="mb-1.5 block text-xs font-medium text-on-surface">
                  Proyecto
                </label>
                <select
                  id="task-project"
                  formControlName="project"
                  class="w-full rounded-lg border border-border-subtle bg-surface px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none"
                >
                  <option value="Producto">Producto</option>
                  <option value="Operaciones">Operaciones</option>
                  <option value="Clientes">Clientes</option>
                  <option value="Diseño">Diseño</option>
                </select>
              </div>

              <div>
                <label for="task-priority" class="mb-1.5 block text-xs font-medium text-on-surface">
                  Prioridad
                </label>
                <select
                  id="task-priority"
                  formControlName="priority"
                  class="w-full rounded-lg border border-border-subtle bg-surface px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none"
                >
                  <option value="alta">Alta</option>
                  <option value="media">Media</option>
                  <option value="baja">Baja</option>
                </select>
              </div>

              <div>
                <label for="task-status" class="mb-1.5 block text-xs font-medium text-on-surface">
                  Estado
                </label>
                <select
                  id="task-status"
                  formControlName="status"
                  class="w-full rounded-lg border border-border-subtle bg-surface px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none"
                >
                  <option value="pendiente">Pendiente</option>
                  <option value="en_curso">En curso</option>
                  <option value="completada">Completada</option>
                </select>
              </div>
            </div>

            <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label for="task-date" class="mb-1.5 block text-xs font-medium text-on-surface">
                  Fecha límite
                </label>
                <input
                  id="task-date"
                  type="date"
                  formControlName="dueDate"
                  class="tabular-nums w-full rounded-lg border border-border-subtle bg-surface px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label for="task-time" class="mb-1.5 block text-xs font-medium text-on-surface">
                  Hora
                </label>
                <input
                  id="task-time"
                  type="time"
                  formControlName="dueTime"
                  class="tabular-nums w-full rounded-lg border border-border-subtle bg-surface px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label for="task-duration" class="mb-1.5 block text-xs font-medium text-on-surface">
                  Duración (min)
                </label>
                <input
                  id="task-duration"
                  type="number"
                  min="5"
                  max="480"
                  step="5"
                  formControlName="durationMinutes"
                  class="tabular-nums w-full rounded-lg border border-border-subtle bg-surface px-3 py-2 text-sm text-on-surface focus:border-primary focus:outline-none"
                />
              </div>
            </div>

            <div class="flex items-center justify-end gap-3 border-t border-border-subtle pt-4">
              <button
                type="button"
                (click)="closed.emit()"
                class="inline-flex items-center gap-1.5 rounded-lg border border-border-subtle px-4 py-2 text-sm font-medium text-on-surface-variant transition-colors hover:bg-surface-container hover:text-on-surface whitespace-nowrap shrink-0"
              >
                <mat-icon class="text-[18px]!">close</mat-icon>
                Cancelar
              </button>
              <button
                type="submit"
                class="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-on-primary transition-colors hover:bg-primary-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary whitespace-nowrap shrink-0"
              >
                <mat-icon class="text-[18px]!">{{ editingTask() ? 'save' : 'add' }}</mat-icon>
                {{ editingTask() ? 'Guardar cambios' : 'Crear tarea' }}
              </button>
            </div>
          </form>
        </div>
      </div>
    }
  `,
})
export class TaskModal {
  readonly open = input<boolean>(false);
  readonly editingTask = input<TaskItem | null>(null);
  readonly defaultDate = input<string>(TODAY_ISO);

  readonly closed = output<void>();
  readonly saved = output<TaskFormPayload>();

  readonly form = new FormGroup({
    title: new FormControl('', {nonNullable: true, validators: [Validators.required, Validators.minLength(3)]}),
    description: new FormControl('', {nonNullable: true}),
    project: new FormControl<TaskProject>('Producto', {nonNullable: true}),
    priority: new FormControl<TaskPriority>('media', {nonNullable: true}),
    status: new FormControl<TaskStatus>('pendiente', {nonNullable: true}),
    dueDate: new FormControl(TODAY_ISO, {nonNullable: true, validators: [Validators.required]}),
    dueTime: new FormControl('10:00', {nonNullable: true, validators: [Validators.required]}),
    durationMinutes: new FormControl(45, {nonNullable: true, validators: [Validators.min(5)]}),
  });

  constructor() {
    effect(() => {
      if (!this.open()) return;
      const task = this.editingTask();
      if (task) {
        this.form.reset({
          title: task.title,
          description: task.description,
          project: task.project,
          priority: task.priority,
          status: task.status,
          dueDate: task.dueDate,
          dueTime: task.dueTime,
          durationMinutes: task.durationMinutes,
        });
      } else {
        this.form.reset({
          title: '',
          description: '',
          project: 'Producto',
          priority: 'media',
          status: 'pendiente',
          dueDate: this.defaultDate() || TODAY_ISO,
          dueTime: '10:00',
          durationMinutes: 45,
        });
      }
    });
  }

  onEscape(): void {
    if (this.open()) {
      this.closed.emit();
    }
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const raw = this.form.getRawValue();
    this.saved.emit(raw);
  }
}
