import {ChangeDetectionStrategy, Component, computed, inject, signal} from '@angular/core';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {MatIconModule} from '@angular/material/icon';
import {TaskFormPayload, TaskModal} from '../components/task-modal';
import {TaskItem, TaskPriority, TaskProject} from '../models/task.model';
import {NavigationState} from '../state/navigation';
import {TODAY_ISO, TaskStore} from '../state/task-store';

interface CalendarDayCell {
  iso: string;
  dayNumber: number;
  inCurrentMonth: boolean;
  isToday: boolean;
  tasks: TaskItem[];
}

const MONTH_NAMES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

@Component({
  selector: 'app-calendar-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, MatIconModule, TaskModal],
  template: `
    <div class="space-y-6">
      <!-- Page Header -->
      <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p class="text-xs font-medium text-on-surface-variant">
            Planificación visual de entregas y bloques de tiempo
          </p>
          <h1 class="mt-1 text-2xl font-bold tracking-tight text-on-surface sm:text-[28px]">
            Calendario
          </h1>
        </div>

        <div class="flex flex-wrap items-center gap-2.5 shrink-0">
          <!-- View Mode Switch -->
          <div class="flex items-center gap-1 rounded-lg bg-surface-container p-1">
            <button
              type="button"
              (click)="viewMode.set('month')"
              [class.bg-surface-lowest]="viewMode() === 'month'"
              [class.text-on-surface]="viewMode() === 'month'"
              [class.text-on-surface-variant]="viewMode() !== 'month'"
              class="rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap"
            >
              Vista mensual
            </button>
            <button
              type="button"
              (click)="viewMode.set('week')"
              [class.bg-surface-lowest]="viewMode() === 'week'"
              [class.text-on-surface]="viewMode() === 'week'"
              [class.text-on-surface-variant]="viewMode() !== 'week'"
              class="rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap"
            >
              Vista semanal
            </button>
          </div>

          <button
            type="button"
            (click)="openCreateForSelectedDay()"
            class="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-on-primary transition-colors hover:bg-primary-container whitespace-nowrap shrink-0"
          >
            <mat-icon class="text-[18px]!">add</mat-icon>
            Programar tarea
          </button>
        </div>
      </div>

      <!-- Calendar Split Grid -->
      <div class="grid grid-cols-1 gap-6 xl:grid-cols-12 items-start">
        <!-- Main Calendar Grid -->
        <section
          aria-label="Cuadrícula del calendario"
          class="xl:col-span-8 overflow-hidden rounded-xl border border-border-subtle bg-surface-lowest"
        >
          <!-- Month Controls -->
          <div class="flex items-center justify-between border-b border-border-subtle px-5 py-3.5">
            <h2 class="text-base font-semibold text-on-surface">
              {{ currentMonthLabel() }}
            </h2>
            <div class="flex items-center gap-1.5">
              <button
                type="button"
                (click)="shiftPeriod(-1)"
                aria-label="Mes anterior"
                class="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-subtle text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
              >
                <mat-icon class="text-[18px]!">chevron_left</mat-icon>
              </button>
              <button
                type="button"
                (click)="jumpToToday()"
                class="inline-flex items-center gap-1 rounded-lg border border-border-subtle px-3 py-1.5 text-xs font-medium text-on-surface hover:bg-surface-container whitespace-nowrap"
              >
                <mat-icon class="text-[15px]!">today</mat-icon>
                Hoy
              </button>
              <button
                type="button"
                (click)="shiftPeriod(1)"
                aria-label="Mes siguiente"
                class="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border-subtle text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
              >
                <mat-icon class="text-[18px]!">chevron_right</mat-icon>
              </button>
            </div>
          </div>

          <!-- Weekday Headers -->
          <div class="grid grid-cols-7 border-b border-border-subtle bg-surface-low">
            @for (dayName of weekdayHeaders(); track dayName) {
              <div
                class="px-2 py-2.5 text-center text-[11px] font-semibold tracking-wider text-on-surface-variant uppercase"
              >
                {{ dayName }}
              </div>
            }
          </div>

          <!-- Day Cells -->
          <div class="grid grid-cols-7 divide-x divide-y divide-border-subtle">
            @for (cell of visibleCells(); track cell.iso) {
              <div
                role="button"
                tabindex="0"
                (click)="selectedDate.set(cell.iso)"
                (keydown.enter)="selectedDate.set(cell.iso)"
                (keydown.space)="$event.preventDefault(); selectedDate.set(cell.iso)"
                [class.bg-primary-fixed]="selectedDate() === cell.iso"
                [class.bg-surface-low]="!cell.inCurrentMonth && selectedDate() !== cell.iso"
                [class.min-h-[104px]]="viewMode() === 'month'"
                [class.min-h-[220px]]="viewMode() === 'week'"
                class="flex flex-col p-2 text-left transition-colors hover:bg-surface-low/80 cursor-pointer focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-primary"
              >
                <div class="flex items-center justify-between">
                  <span
                    [class.bg-primary]="cell.isToday"
                    [class.text-on-primary]="cell.isToday"
                    [class.text-outline]="!cell.inCurrentMonth && !cell.isToday"
                    [class.text-on-surface]="cell.inCurrentMonth && !cell.isToday"
                    class="inline-flex h-6 w-6 items-center justify-center rounded-full font-mono text-xs font-semibold tabular-nums"
                  >
                    {{ cell.dayNumber }}
                  </span>
                  @if (cell.tasks.length > 0) {
                    <span class="font-mono text-[10px] tabular-nums text-outline">
                      {{ cell.tasks.length }}
                    </span>
                  }
                </div>

                <div class="mt-1.5 space-y-1">
                  @for (task of cell.tasks.slice(0, viewMode() === 'week' ? 6 : 2); track task.id) {
                    <div
                      [class.opacity-55]="task.status === 'completada'"
                      [class.line-through]="task.status === 'completada'"
                      class="truncate rounded px-1.5 py-0.5 text-[11px] font-medium border border-border-subtle bg-surface-lowest text-on-surface"
                    >
                      <span class="font-mono text-[10px] text-primary tabular-nums">
                        {{ task.dueTime }}
                      </span>
                      {{ task.title }}
                    </div>
                  }
                  @if (viewMode() === 'month' && cell.tasks.length > 2) {
                    <p class="px-1 text-[10px] font-medium text-primary tabular-nums">
                      +{{ cell.tasks.length - 2 }} más
                    </p>
                  }
                </div>
              </div>
            }
          </div>
        </section>

        <!-- Selected Day Agenda Panel -->
        <aside class="xl:col-span-4 space-y-5">
          <div class="rounded-xl border border-border-subtle bg-surface-lowest p-5">
            <div class="flex items-center justify-between border-b border-border-subtle pb-3.5">
              <div>
                <p class="text-xs font-medium text-on-surface-variant">Agenda del día</p>
                <h2 class="mt-0.5 font-mono text-base font-semibold tabular-nums text-on-surface">
                  {{ formatFullSpanishDate(selectedDate()) }}
                </h2>
              </div>
              <span class="font-mono text-xs font-medium tabular-nums text-primary">
                {{ selectedDayTasks().length }} tareas
              </span>
            </div>

            @if (selectedDayTasks().length === 0) {
              <div class="py-8 text-center">
                <mat-icon class="text-[28px]! text-outline">event_available</mat-icon>
                <p class="mt-2 text-sm font-medium text-on-surface">Día despejado</p>
                <p class="mt-1 text-xs text-on-surface-variant">
                  No hay entregas programadas para esta fecha.
                </p>
              </div>
            } @else {
              <ul class="divide-y divide-border-subtle">
                @for (task of selectedDayTasks(); track task.id) {
                  <li class="flex items-start gap-3 py-3.5">
                    <button
                      type="button"
                      (click)="store.toggleTaskComplete(task.id)"
                      [attr.aria-label]="'Completar ' + task.title"
                      [class.bg-primary]="task.status === 'completada'"
                      [class.border-primary]="task.status === 'completada'"
                      [class.text-on-primary]="task.status === 'completada'"
                      [class.border-outline]="task.status !== 'completada'"
                      class="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[5px] border transition-colors"
                    >
                      @if (task.status === 'completada') {
                        <mat-icon class="text-[14px]! leading-none!">check</mat-icon>
                      }
                    </button>

                    <div class="min-w-0 flex-1">
                      <p
                        [class.line-through]="task.status === 'completada'"
                        [class.text-outline]="task.status === 'completada'"
                        class="text-sm font-medium text-on-surface"
                      >
                        {{ task.title }}
                      </p>
                      <p class="mt-0.5 text-xs text-on-surface-variant tabular-nums">
                        <span class="font-mono">{{ task.dueTime }}</span> · {{ task.project }} ·
                        {{ task.durationMinutes }} min · {{ priorityLabel(task.priority) }}
                      </p>
                    </div>

                    <button
                      type="button"
                      (click)="openEditModal(task)"
                      aria-label="Editar tarea programada"
                      class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
                    >
                      <mat-icon class="text-[17px]!">edit</mat-icon>
                    </button>
                  </li>
                }
              </ul>
            }

            <!-- Quick Schedule Inline Form -->
            <form
              [formGroup]="quickForm"
              (ngSubmit)="submitQuickTask()"
              class="mt-4 space-y-3 border-t border-border-subtle pt-4"
            >
              <p class="text-xs font-semibold text-on-surface">
                Añadir rápido para este día
              </p>
              <input
                type="text"
                formControlName="title"
                placeholder="Título de la entrega..."
                aria-label="Título de tarea rápida"
                class="w-full rounded-lg border border-border-subtle bg-surface px-3 py-2 text-sm text-on-surface placeholder:text-outline focus:border-primary focus:outline-none"
              />
              <div class="grid grid-cols-2 gap-2.5">
                <input
                  type="time"
                  formControlName="dueTime"
                  aria-label="Hora"
                  class="tabular-nums rounded-lg border border-border-subtle bg-surface px-3 py-1.5 text-xs text-on-surface focus:border-primary focus:outline-none"
                />
                <select
                  formControlName="project"
                  aria-label="Proyecto"
                  class="rounded-lg border border-border-subtle bg-surface px-2.5 py-1.5 text-xs text-on-surface focus:border-primary focus:outline-none"
                >
                  <option value="Producto">Producto</option>
                  <option value="Operaciones">Operaciones</option>
                  <option value="Clientes">Clientes</option>
                  <option value="Diseño">Diseño</option>
                </select>
              </div>
              <button
                type="submit"
                class="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-xs font-medium text-on-primary transition-colors hover:bg-primary-container"
              >
                <mat-icon class="text-[16px]!">schedule</mat-icon>
                Añadir al {{ selectedDate() }}
              </button>
            </form>
          </div>
        </aside>
      </div>
    </div>

    <app-task-modal
      [open]="modalOpen()"
      [editingTask]="editingTask()"
      [defaultDate]="selectedDate()"
      (closed)="modalOpen.set(false)"
      (saved)="handleModalSave($event)"
    />
  `,
})
export class CalendarScreen {
  readonly store = inject(TaskStore);
  private readonly nav = inject(NavigationState);

  readonly viewMode = signal<'month' | 'week'>('month');
  readonly activeYear = signal(2026);
  readonly activeMonth = signal(10); // 0-indexed: 10 = Noviembre
  readonly selectedDate = signal<string>(TODAY_ISO);
  readonly modalOpen = signal(false);
  readonly editingTask = signal<TaskItem | null>(null);

  readonly quickForm = new FormGroup({
    title: new FormControl('', {nonNullable: true, validators: [Validators.required, Validators.minLength(2)]}),
    dueTime: new FormControl('12:00', {nonNullable: true, validators: [Validators.required]}),
    project: new FormControl<TaskProject>('Producto', {nonNullable: true}),
  });

  readonly weekdayHeaders = computed(() =>
    this.store.settings().weekStartsOn === 'sunday'
      ? ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']
      : ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'],
  );

  readonly currentMonthLabel = computed(() => {
    const monthName = MONTH_NAMES[this.activeMonth()] ?? '';
    return `${monthName} ${this.activeYear()}`;
  });

  readonly monthCells = computed<CalendarDayCell[]>(() => {
    const year = this.activeYear();
    const month = this.activeMonth();
    const weekStartsOn = this.store.settings().weekStartsOn;
    const firstDay = new Date(Date.UTC(year, month, 1));
    const jsDay = firstDay.getUTCDay(); // 0=Sun..6=Sat
    const startOffset =
      weekStartsOn === 'sunday' ? jsDay : jsDay === 0 ? 6 : jsDay - 1;

    const gridStart = new Date(Date.UTC(year, month, 1 - startOffset));
    const tasksByDate = new Map<string, TaskItem[]>();
    for (const task of this.store.tasks()) {
      const bucket = tasksByDate.get(task.dueDate) ?? [];
      bucket.push(task);
      tasksByDate.set(task.dueDate, bucket);
    }

    const cells: CalendarDayCell[] = [];
    for (let i = 0; i < 42; i++) {
      const d = new Date(
        Date.UTC(
          gridStart.getUTCFullYear(),
          gridStart.getUTCMonth(),
          gridStart.getUTCDate() + i,
        ),
      );
      const iso = d.toISOString().slice(0, 10);
      const dayTasks = (tasksByDate.get(iso) ?? [])
        .slice()
        .sort((a, b) => a.dueTime.localeCompare(b.dueTime));

      cells.push({
        iso,
        dayNumber: d.getUTCDate(),
        inCurrentMonth: d.getUTCMonth() === month,
        isToday: iso === TODAY_ISO,
        tasks: dayTasks,
      });
    }
    return cells;
  });

  readonly visibleCells = computed<CalendarDayCell[]>(() => {
    const all = this.monthCells();
    if (this.viewMode() === 'month') return all;
    const selected = this.selectedDate();
    const idx = all.findIndex((c) => c.iso === selected);
    const weekRow = idx >= 0 ? Math.floor(idx / 7) : 2;
    return all.slice(weekRow * 7, weekRow * 7 + 7);
  });

  readonly selectedDayTasks = computed(() =>
    this.store
      .tasks()
      .filter((t) => t.dueDate === this.selectedDate())
      .slice()
      .sort((a, b) => a.dueTime.localeCompare(b.dueTime)),
  );

  constructor() {
    this.nav.consumeTransition();
  }

  shiftPeriod(delta: number): void {
    const next = new Date(Date.UTC(this.activeYear(), this.activeMonth() + delta, 1));
    this.activeYear.set(next.getUTCFullYear());
    this.activeMonth.set(next.getUTCMonth());
  }

  jumpToToday(): void {
    this.activeYear.set(2026);
    this.activeMonth.set(10);
    this.selectedDate.set(TODAY_ISO);
  }

  openCreateForSelectedDay(): void {
    this.editingTask.set(null);
    this.modalOpen.set(true);
  }

  openEditModal(task: TaskItem): void {
    this.editingTask.set(task);
    this.modalOpen.set(true);
  }

  handleModalSave(payload: TaskFormPayload): void {
    const current = this.editingTask();
    if (current) {
      this.store.updateTask(current.id, payload);
    } else {
      this.store.addTask(payload);
    }
    this.selectedDate.set(payload.dueDate);
    this.modalOpen.set(false);
  }

  submitQuickTask(): void {
    if (this.quickForm.invalid) {
      this.quickForm.markAllAsTouched();
      return;
    }
    const val = this.quickForm.getRawValue();
    this.store.addTask({
      title: val.title,
      description: '',
      project: val.project,
      priority: 'media',
      status: 'pendiente',
      dueDate: this.selectedDate(),
      dueTime: val.dueTime,
      durationMinutes: 45,
    });
    this.quickForm.reset({title: '', dueTime: '12:00', project: val.project});
  }

  priorityLabel(priority: TaskPriority): string {
    if (priority === 'alta') return 'Alta';
    if (priority === 'media') return 'Media';
    return 'Baja';
  }

  formatFullSpanishDate(iso: string): string {
    const parts = iso.split('-').map(Number);
    if (parts.length !== 3) return iso;
    const month = MONTH_NAMES[parts[1] - 1] ?? '';
    return `${parts[2]} de ${month.toLowerCase()} de ${parts[0]}`;
  }
}
