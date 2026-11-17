import {ChangeDetectionStrategy, Component, computed, inject, signal} from '@angular/core';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {MatIconModule} from '@angular/material/icon';
import {TaskFormPayload, TaskModal} from '../components/task-modal';
import {TaskItem, TaskPriority, TaskStatus} from '../models/task.model';
import {NavigationState} from '../state/navigation';
import {TODAY_ISO, TaskStore} from '../state/task-store';

type StatusFilter = 'todas' | TaskStatus;
type PriorityFilter = 'todas' | TaskPriority;
type SortMode = 'fecha' | 'prioridad' | 'titulo';

@Component({
  selector: 'app-dashboard-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, MatIconModule, TaskModal],
  template: `
    <div class="space-y-6">
      <!-- Page Header -->
      <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p class="text-xs font-medium text-on-surface-variant">
            Martes, 17 de noviembre de 2026
          </p>
          <h1 class="mt-1 text-2xl font-bold tracking-tight text-on-surface sm:text-[28px]">
            Gestor de Tareas
          </h1>
        </div>

        <div class="flex items-center gap-3 shrink-0">
          <button
            type="button"
            (click)="openCreateModal()"
            class="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-on-primary transition-colors hover:bg-primary-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary whitespace-nowrap shrink-0"
          >
            <mat-icon class="text-[18px]!">add</mat-icon>
            Nueva tarea
          </button>
        </div>
      </div>

      <!-- 4-Column KPI Summary Strip -->
      <section aria-label="Resumen operativo" class="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div class="rounded-xl border border-border-subtle bg-surface-lowest px-5 py-4">
          <p class="text-xs font-medium text-on-surface-variant">Pendientes hoy</p>
          <p class="mt-2 font-mono text-2xl font-semibold tabular-nums text-on-surface">
            {{ store.pendingTodayCount() }}
          </p>
        </div>

        <div class="rounded-xl border border-border-subtle bg-surface-lowest px-5 py-4">
          <p class="text-xs font-medium text-on-surface-variant">Prioridad alta</p>
          <p class="mt-2 font-mono text-2xl font-semibold tabular-nums text-primary">
            {{ store.highPriorityCount() }}
          </p>
        </div>

        <div class="rounded-xl border border-border-subtle bg-surface-lowest px-5 py-4">
          <p class="text-xs font-medium text-on-surface-variant">Completadas</p>
          <p class="mt-2 font-mono text-2xl font-semibold tabular-nums text-on-surface">
            {{ store.completedCount() }}
          </p>
        </div>

        <div class="rounded-xl border border-border-subtle bg-surface-lowest px-5 py-4">
          <p class="text-xs font-medium text-on-surface-variant">Cumplimiento</p>
          <p class="mt-2 font-mono text-2xl font-semibold tabular-nums text-on-surface">
            {{ store.completionRate() }}%
          </p>
        </div>
      </section>

      <!-- Filter & Sort Toolbar -->
      <section
        aria-label="Filtros de tareas"
        class="flex flex-col gap-3 rounded-xl border border-border-subtle bg-surface-lowest p-3 sm:flex-row sm:items-center sm:justify-between"
      >
        <div class="flex flex-wrap items-center gap-1 rounded-lg bg-surface-container p-1">
          @for (tab of statusTabs; track tab.value) {
            <button
              type="button"
              (click)="statusFilter.set(tab.value)"
              [class.bg-surface-lowest]="statusFilter() === tab.value"
              [class.text-on-surface]="statusFilter() === tab.value"
              [class.shadow-xs]="statusFilter() === tab.value"
              [class.text-on-surface-variant]="statusFilter() !== tab.value"
              class="rounded-md px-3 py-1.5 text-xs font-medium transition-colors hover:text-on-surface whitespace-nowrap shrink-0"
            >
              {{ tab.label }}
            </button>
          }
        </div>

        <div class="flex flex-wrap items-center gap-2.5">
          <label class="sr-only" for="filter-priority">Filtrar por prioridad</label>
          <select
            id="filter-priority"
            [value]="priorityFilter()"
            (change)="onPriorityChange($event)"
            class="rounded-lg border border-border-subtle bg-surface px-3 py-1.5 text-xs font-medium text-on-surface focus:border-primary focus:outline-none"
          >
            <option value="todas">Todas las prioridades</option>
            <option value="alta">Prioridad alta</option>
            <option value="media">Prioridad media</option>
            <option value="baja">Prioridad baja</option>
          </select>

          <label class="sr-only" for="sort-mode">Ordenar tareas</label>
          <select
            id="sort-mode"
            [value]="sortMode()"
            (change)="onSortChange($event)"
            class="rounded-lg border border-border-subtle bg-surface px-3 py-1.5 text-xs font-medium text-on-surface focus:border-primary focus:outline-none"
          >
            <option value="fecha">Orden: Fecha límite</option>
            <option value="prioridad">Orden: Prioridad</option>
            <option value="titulo">Orden: Título</option>
          </select>

          @if (hasActiveFilters()) {
            <button
              type="button"
              (click)="clearFilters()"
              class="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-primary hover:bg-primary-fixed/60 whitespace-nowrap shrink-0"
            >
              <mat-icon class="text-[16px]!">filter_alt_off</mat-icon>
              Limpiar
            </button>
          }
        </div>
      </section>

      <!-- Workspace Split: Task List + Detail Inspector -->
      <div class="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        <!-- Task List -->
        <div class="lg:col-span-7 xl:col-span-8">
          <div class="overflow-hidden rounded-xl border border-border-subtle bg-surface-lowest">
            <div class="flex items-center justify-between border-b border-border-subtle px-5 py-3.5">
              <h2 class="text-sm font-semibold text-on-surface">
                Lista de tareas
                <span class="ml-1.5 font-mono text-xs font-normal tabular-nums text-outline">
                  ({{ filteredTasks().length }})
                </span>
              </h2>
              @if (store.activeProjectFilter() !== 'Todos') {
                <span class="text-xs font-medium text-primary">
                  Área: {{ store.activeProjectFilter() }}
                </span>
              }
            </div>

            @if (filteredTasks().length === 0) {
              <div class="flex flex-col items-center justify-center px-6 py-14 text-center">
                <mat-icon class="text-[36px]! text-outline">inventory_2</mat-icon>
                <p class="mt-3 text-sm font-semibold text-on-surface">
                  No hay tareas que coincidan
                </p>
                <p class="mt-1 max-w-sm text-xs text-on-surface-variant">
                  Ajusta los filtros de búsqueda o crea una nueva tarea para este bloque de trabajo.
                </p>
                <div class="mt-5 flex items-center gap-3">
                  @if (hasActiveFilters()) {
                    <button
                      type="button"
                      (click)="clearFilters()"
                      class="inline-flex items-center gap-1.5 rounded-lg border border-border-subtle px-3.5 py-2 text-xs font-medium text-on-surface hover:bg-surface-container"
                    >
                      <mat-icon class="text-[16px]!">restart_alt</mat-icon>
                      Restablecer filtros
                    </button>
                  }
                  <button
                    type="button"
                    (click)="openCreateModal()"
                    class="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-xs font-medium text-on-primary hover:bg-primary-container"
                  >
                    <mat-icon class="text-[16px]!">add</mat-icon>
                    Crear primera tarea
                  </button>
                </div>
              </div>
            } @else {
              <ul class="divide-y divide-border-subtle">
                @for (task of filteredTasks(); track task.id) {
                  <li
                    [class.bg-surface-low]="selectedTaskId() === task.id"
                    [class.py-2.5]="store.settings().density === 'compact'"
                    [class.py-3.5]="store.settings().density !== 'compact'"
                    class="group flex items-start gap-3.5 px-5 transition-colors hover:bg-surface-low/80"
                  >
                    <!-- Square Completion Checkbox -->
                    <button
                      type="button"
                      (click)="store.toggleTaskComplete(task.id)"
                      [attr.aria-label]="
                        task.status === 'completada'
                          ? 'Marcar como pendiente: ' + task.title
                          : 'Completar tarea: ' + task.title
                      "
                      [class.bg-primary]="task.status === 'completada'"
                      [class.border-primary]="task.status === 'completada'"
                      [class.text-on-primary]="task.status === 'completada'"
                      [class.border-outline]="task.status !== 'completada'"
                      class="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[5px] border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                    >
                      @if (task.status === 'completada') {
                        <mat-icon class="text-[15px]! leading-none!">check</mat-icon>
                      }
                    </button>

                    <!-- Task Content Trigger -->
                    <button
                      type="button"
                      (click)="selectedTaskId.set(task.id)"
                      class="min-w-0 flex-1 text-left focus-visible:outline-none"
                    >
                      <p
                        [class.line-through]="task.status === 'completada'"
                        [class.text-outline]="task.status === 'completada'"
                        [class.text-on-surface]="task.status !== 'completada'"
                        class="text-sm font-medium leading-snug"
                      >
                        {{ task.title }}
                      </p>

                      <!-- Unboxed Inline Metadata with Typographic Separators -->
                      <div
                        class="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-on-surface-variant"
                      >
                        <span>{{ task.project }}</span>
                        <span aria-hidden="true">·</span>
                        <span class="tabular-nums font-mono text-[11px]">
                          {{ formatShortDate(task.dueDate) }} {{ task.dueTime }}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span class="tabular-nums">{{ task.durationMinutes }} min</span>
                        @if (task.subtasks.length > 0) {
                          <span aria-hidden="true">·</span>
                          <span class="tabular-nums">
                            {{ completedSubtasks(task) }}/{{ task.subtasks.length }} subtareas
                          </span>
                        }
                      </div>
                    </button>

                    <!-- Priority & Status Indicator (Icon + Explicit Text) -->
                    <div class="flex items-center gap-3 shrink-0">
                      <span
                        [class.text-primary]="task.priority === 'alta'"
                        [class.font-semibold]="task.priority === 'alta'"
                        [class.text-tertiary]="task.priority === 'media'"
                        [class.text-on-surface-variant]="task.priority === 'baja'"
                        class="hidden sm:inline-flex items-center gap-1 text-xs whitespace-nowrap"
                      >
                        <mat-icon class="text-[15px]!">
                          {{ priorityIcon(task.priority) }}
                        </mat-icon>
                        {{ priorityLabel(task.priority) }}
                      </span>

                      <button
                        type="button"
                        (click)="openEditModal(task)"
                        aria-label="Editar tarea"
                        class="inline-flex h-8 w-8 items-center justify-center rounded-lg text-on-surface-variant opacity-70 transition-colors hover:bg-surface-container hover:text-on-surface hover:opacity-100"
                      >
                        <mat-icon class="text-[17px]!">edit</mat-icon>
                      </button>
                    </div>
                  </li>
                }
              </ul>
            }
          </div>
        </div>

        <!-- Detail Inspector Panel -->
        <aside class="lg:col-span-5 xl:col-span-4">
          @if (selectedTask(); as task) {
            <div class="rounded-xl border border-border-subtle bg-surface-lowest p-5 space-y-5">
              <div class="flex items-start justify-between gap-3">
                <div class="min-w-0">
                  <p class="text-xs font-medium text-on-surface-variant">
                    {{ task.project }} · {{ statusLabel(task.status) }}
                  </p>
                  <h2 class="mt-1 text-base font-semibold leading-snug text-on-surface">
                    {{ task.title }}
                  </h2>
                </div>
                <button
                  type="button"
                  (click)="openEditModal(task)"
                  aria-label="Modificar tarea"
                  class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border-subtle text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
                >
                  <mat-icon class="text-[17px]!">edit</mat-icon>
                </button>
              </div>

              @if (task.description) {
                <p class="text-sm leading-relaxed text-on-surface-variant">
                  {{ task.description }}
                </p>
              }

              <!-- Structured Attributes -->
              <div class="grid grid-cols-2 gap-3 border-y border-border-subtle py-4 text-xs">
                <div>
                  <span class="block text-outline">Fecha límite</span>
                  <span class="mt-1 block font-mono font-medium tabular-nums text-on-surface">
                    {{ formatShortDate(task.dueDate) }} · {{ task.dueTime }}
                  </span>
                </div>
                <div>
                  <span class="block text-outline">Prioridad</span>
                  <span class="mt-1 inline-flex items-center gap-1 font-medium text-on-surface">
                    <mat-icon class="text-[15px]! text-primary">
                      {{ priorityIcon(task.priority) }}
                    </mat-icon>
                    {{ priorityLabel(task.priority) }}
                  </span>
                </div>
                <div>
                  <span class="block text-outline">Estado</span>
                  <select
                    aria-label="Cambiar estado de tarea"
                    [value]="task.status"
                    (change)="onDetailStatusChange(task.id, $event)"
                    class="mt-1 w-full rounded-md border border-border-subtle bg-surface px-2 py-1 text-xs font-medium text-on-surface focus:border-primary focus:outline-none"
                  >
                    <option value="pendiente">Pendiente</option>
                    <option value="en_curso">En curso</option>
                    <option value="completada">Completada</option>
                  </select>
                </div>
                <div>
                  <span class="block text-outline">Duración</span>
                  <span class="mt-1 block font-mono font-medium tabular-nums text-on-surface">
                    {{ task.durationMinutes }} min
                  </span>
                </div>
              </div>

              <!-- Subtasks Checklist -->
              <div>
                <h3 class="text-xs font-semibold tracking-wide text-on-surface uppercase">
                  Subtareas ({{ completedSubtasks(task) }}/{{ task.subtasks.length }})
                </h3>

                @if (task.subtasks.length > 0) {
                  <ul class="mt-2.5 space-y-2">
                    @for (sub of task.subtasks; track sub.id) {
                      <li class="flex items-center gap-2.5">
                        <button
                          type="button"
                          (click)="store.toggleSubtask(task.id, sub.id)"
                          [attr.aria-label]="'Alternar subtarea ' + sub.title"
                          [class.bg-primary]="sub.done"
                          [class.border-primary]="sub.done"
                          [class.text-on-primary]="sub.done"
                          [class.border-outline]="!sub.done"
                          class="flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border transition-colors"
                        >
                          @if (sub.done) {
                            <mat-icon class="text-[12px]! leading-none!">check</mat-icon>
                          }
                        </button>
                        <span
                          [class.line-through]="sub.done"
                          [class.text-outline]="sub.done"
                          class="text-xs text-on-surface"
                        >
                          {{ sub.title }}
                        </span>
                      </li>
                    }
                  </ul>
                }

                <form [formGroup]="subtaskForm" (ngSubmit)="submitSubtask(task.id)" class="mt-3 flex gap-2">
                  <input
                    type="text"
                    formControlName="title"
                    placeholder="Añadir subtarea..."
                    aria-label="Nueva subtarea"
                    class="min-w-0 flex-1 rounded-lg border border-border-subtle bg-surface px-3 py-1.5 text-xs text-on-surface placeholder:text-outline focus:border-primary focus:outline-none"
                  />
                  <button
                    type="submit"
                    class="inline-flex items-center gap-1 rounded-lg border border-border-subtle px-2.5 py-1.5 text-xs font-medium text-on-surface hover:bg-surface-container shrink-0"
                  >
                    <mat-icon class="text-[15px]!">add</mat-icon>
                    Añadir
                  </button>
                </form>
              </div>

              <!-- Quick Actions -->
              <div class="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-4">
                <button
                  type="button"
                  (click)="store.rescheduleByDays(task.id, 1)"
                  class="inline-flex items-center gap-1.5 rounded-lg border border-border-subtle px-3 py-1.5 text-xs font-medium text-on-surface hover:bg-surface-container whitespace-nowrap"
                >
                  <mat-icon class="text-[16px]!">event</mat-icon>
                  Mover +1 día
                </button>

                <button
                  type="button"
                  (click)="deleteSelectedTask(task.id)"
                  class="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-error hover:bg-error-container whitespace-nowrap"
                >
                  <mat-icon class="text-[16px]!">delete_outline</mat-icon>
                  Eliminar
                </button>
              </div>
            </div>
          } @else {
            <div
              class="rounded-xl border border-border-subtle bg-surface-lowest px-5 py-10 text-center"
            >
              <mat-icon class="text-[30px]! text-outline">fact_check</mat-icon>
              <p class="mt-2 text-sm font-medium text-on-surface">
                Selecciona una tarea
              </p>
              <p class="mt-1 text-xs text-on-surface-variant">
                Haz clic en cualquier fila para ver sus notas, subtareas y programación.
              </p>
            </div>
          }
        </aside>
      </div>
    </div>

    <app-task-modal
      [open]="modalOpen()"
      [editingTask]="editingTask()"
      [defaultDate]="todayIso"
      (closed)="modalOpen.set(false)"
      (saved)="handleModalSave($event)"
    />
  `,
})
export class DashboardScreen {
  readonly store = inject(TaskStore);
  private readonly nav = inject(NavigationState);
  readonly todayIso = TODAY_ISO;

  readonly statusFilter = signal<StatusFilter>('todas');
  readonly priorityFilter = signal<PriorityFilter>('todas');
  readonly sortMode = signal<SortMode>('fecha');
  readonly selectedTaskId = signal<string | null>('tsk-101');
  readonly modalOpen = signal(false);
  readonly editingTask = signal<TaskItem | null>(null);

  readonly statusTabs: {value: StatusFilter; label: string}[] = [
    {value: 'todas', label: 'Todas'},
    {value: 'pendiente', label: 'Pendientes'},
    {value: 'en_curso', label: 'En curso'},
    {value: 'completada', label: 'Completadas'},
  ];

  readonly subtaskForm = new FormGroup({
    title: new FormControl('', {nonNullable: true, validators: [Validators.required]}),
  });

  readonly filteredTasks = computed(() => {
    const query = this.store.searchQuery().trim().toLowerCase();
    const project = this.store.activeProjectFilter();
    const status = this.statusFilter();
    const priority = this.priorityFilter();
    const showCompleted = this.store.settings().showCompleted;
    const sort = this.sortMode();

    const priorityRank: Record<TaskPriority, number> = {alta: 0, media: 1, baja: 2};

    return this.store
      .tasks()
      .filter((t) => {
        if (!showCompleted && status === 'todas' && t.status === 'completada') return false;
        if (project !== 'Todos' && t.project !== project) return false;
        if (status !== 'todas' && t.status !== status) return false;
        if (priority !== 'todas' && t.priority !== priority) return false;
        if (
          query &&
          !t.title.toLowerCase().includes(query) &&
          !t.description.toLowerCase().includes(query) &&
          !t.project.toLowerCase().includes(query)
        ) {
          return false;
        }
        return true;
      })
      .slice()
      .sort((a, b) => {
        if (sort === 'prioridad') {
          return priorityRank[a.priority] - priorityRank[b.priority];
        }
        if (sort === 'titulo') {
          return a.title.localeCompare(b.title, 'es');
        }
        const dateCmp = a.dueDate.localeCompare(b.dueDate);
        return dateCmp !== 0 ? dateCmp : a.dueTime.localeCompare(b.dueTime);
      });
  });

  readonly selectedTask = computed(() => {
    const id = this.selectedTaskId();
    const list = this.store.tasks();
    if (id) {
      const match = list.find((t) => t.id === id);
      if (match) return match;
    }
    return this.filteredTasks()[0] ?? null;
  });

  readonly hasActiveFilters = computed(
    () =>
      this.statusFilter() !== 'todas' ||
      this.priorityFilter() !== 'todas' ||
      this.store.activeProjectFilter() !== 'Todos' ||
      this.store.searchQuery().trim().length > 0,
  );

  constructor() {
    this.nav.consumeTransition();
  }

  openCreateModal(): void {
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
      this.selectedTaskId.set(current.id);
    } else {
      const created = this.store.addTask(payload);
      this.selectedTaskId.set(created.id);
    }
    this.modalOpen.set(false);
  }

  deleteSelectedTask(id: string): void {
    this.store.deleteTask(id);
    const next = this.filteredTasks()[0] ?? null;
    this.selectedTaskId.set(next ? next.id : null);
  }

  submitSubtask(taskId: string): void {
    if (this.subtaskForm.invalid) return;
    this.store.addSubtask(taskId, this.subtaskForm.controls.title.value);
    this.subtaskForm.reset({title: ''});
  }

  clearFilters(): void {
    this.statusFilter.set('todas');
    this.priorityFilter.set('todas');
    this.store.activeProjectFilter.set('Todos');
    this.store.searchQuery.set('');
  }

  onPriorityChange(event: Event): void {
    const val = (event.target as HTMLSelectElement).value as PriorityFilter;
    this.priorityFilter.set(val);
  }

  onSortChange(event: Event): void {
    const val = (event.target as HTMLSelectElement).value as SortMode;
    this.sortMode.set(val);
  }

  onDetailStatusChange(taskId: string, event: Event): void {
    const val = (event.target as HTMLSelectElement).value as TaskStatus;
    this.store.setTaskStatus(taskId, val);
  }

  completedSubtasks(task: TaskItem): number {
    return task.subtasks.filter((s) => s.done).length;
  }

  priorityIcon(priority: TaskPriority): string {
    if (priority === 'alta') return 'priority_high';
    if (priority === 'media') return 'drag_handle';
    return 'arrow_downward';
  }

  priorityLabel(priority: TaskPriority): string {
    if (priority === 'alta') return 'Alta';
    if (priority === 'media') return 'Media';
    return 'Baja';
  }

  statusLabel(status: TaskStatus): string {
    if (status === 'completada') return 'Completada';
    if (status === 'en_curso') return 'En curso';
    return 'Pendiente';
  }

  formatShortDate(iso: string): string {
    const months = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
    const parts = iso.split('-').map(Number);
    if (parts.length !== 3) return iso;
    const monthName = months[parts[1] - 1] ?? '';
    return `${parts[2]} ${monthName}`;
  }
}
