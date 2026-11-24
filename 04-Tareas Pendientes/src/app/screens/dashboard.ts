import {ChangeDetectionStrategy, Component, computed, inject, signal} from '@angular/core';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {MatIconModule} from '@angular/material/icon';
import {TaskFormPayload, TaskModal} from '../components/task-modal';
import {TaskItem, TaskPriority, TaskStatus} from '../models/task.model';
import {NavigationState} from '../state/navigation';
import {TODAY_ISO, TaskStore} from '../state/task-store';

/** Modos de filtrado por estado: todas, pendientes (no completadas), en_curso o completada */
type StatusFilter = 'todas' | TaskStatus;
type PriorityFilter = 'todas' | TaskPriority;
type SortMode = 'fecha' | 'prioridad' | 'titulo';

/**
 * Pantalla principal del Gestor de Tareas Pendientes (DashboardScreen).
 * Implementa todos los requisitos funcionales definidos en AGENTS.md:
 * - Lista de tareas responsive
 * - Formulario rápido y modal para agregar tarea
 * - Checkbox para marcar como completada / pendiente
 * - Botón directo para eliminar tarea (con opción de Deshacer)
 * - Filtro para mostrar todas, pendientes, en curso o completadas
 * - Feedback visual en tiempo real y verificación de persistencia en localStorage
 */
@Component({
  selector: 'app-dashboard-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, MatIconModule, TaskModal],
  template: `
    <div class="space-y-6">
      <!-- Cabecera de página e indicador de persistencia en localStorage -->
      <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div class="flex flex-wrap items-center gap-2.5">
            <p class="text-xs font-medium text-on-surface-variant">
              Martes, 17 de noviembre de 2026
            </p>
            <span
              class="inline-flex items-center gap-1 rounded-full bg-surface-container px-2.5 py-0.5 text-[11px] font-medium text-on-surface-variant"
              title="Los cambios se guardan automáticamente en el navegador (localStorage)"
            >
              <mat-icon class="text-[13px]! text-primary">
                {{ store.storageSynced() ? 'cloud_done' : 'cloud_off' }}
              </mat-icon>
              {{ store.storageSynced() ? 'Sincronizado en localStorage' : 'Modo sin almacenamiento' }}
            </span>
          </div>
          <h1 class="mt-1 text-2xl font-bold tracking-tight text-on-surface sm:text-[28px]">
            Gestor de Tareas Pendientes
          </h1>
        </div>

        <div class="flex items-center gap-3 shrink-0">
          <button
            type="button"
            (click)="openCreateModal()"
            class="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-on-primary transition-colors hover:bg-primary-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary whitespace-nowrap shrink-0 cursor-pointer"
          >
            <mat-icon class="text-[18px]!">add</mat-icon>
            Nueva tarea avanzada
          </button>
        </div>
      </div>

      <!-- Banner de Feedback Visual (Toast reactivo con opción de Deshacer) -->
      @if (store.feedback(); as notice) {
        <div
          role="status"
          aria-live="polite"
          [class.bg-primary-fixed]="notice.type === 'success' || notice.type === 'info'"
          [class.text-on-primary-fixed]="notice.type === 'success' || notice.type === 'info'"
          [class.bg-error-container]="notice.type === 'danger' || notice.type === 'warning'"
          [class.text-on-error-container]="notice.type === 'danger' || notice.type === 'warning'"
          class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-subtle px-4 py-3 text-sm font-medium shadow-xs transition-all"
        >
          <div class="flex items-center gap-2.5">
            <mat-icon class="text-[19px]!">
              {{
                notice.type === 'success'
                  ? 'check_circle'
                  : notice.type === 'danger'
                    ? 'delete_sweep'
                    : 'info'
              }}
            </mat-icon>
            <span>{{ notice.message }}</span>
          </div>

          <div class="flex items-center gap-2">
            @if (notice.canUndo && store.lastDeletedTask()) {
              <button
                type="button"
                (click)="undoDelete()"
                class="inline-flex items-center gap-1 rounded-lg bg-surface-lowest px-3 py-1 text-xs font-semibold text-on-surface shadow-xs hover:bg-surface-container cursor-pointer"
              >
                <mat-icon class="text-[15px]!">undo</mat-icon>
                Deshacer
              </button>
            }
            <button
              type="button"
              (click)="store.dismissFeedback()"
              aria-label="Cerrar notificación"
              class="inline-flex h-7 w-7 items-center justify-center rounded-lg opacity-75 hover:opacity-100 cursor-pointer"
            >
              <mat-icon class="text-[17px]!">close</mat-icon>
            </button>
          </div>
        </div>
      }

      <!-- Barra de creación rápida de tareas (Botón para agregar tarea en 1 paso) -->
      <section
        aria-label="Agregar tarea rápida"
        class="rounded-xl border border-border-subtle bg-surface-lowest p-4 shadow-2xs"
      >
        <form
          [formGroup]="quickTaskForm"
          (ngSubmit)="submitQuickTask()"
          class="flex flex-col gap-3 sm:flex-row sm:items-center"
        >
          <div class="relative flex-1">
            <mat-icon
              class="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[19px]! text-outline"
            >
              add_task
            </mat-icon>
            <input
              type="text"
              formControlName="title"
              placeholder="Escribe una nueva tarea pendiente y pulsa Enter o «Agregar tarea»..."
              aria-label="Título de la nueva tarea"
              class="w-full rounded-lg border border-border-subtle bg-surface py-2.5 pr-3.5 pl-10 text-sm text-on-surface placeholder:text-outline focus:border-primary focus:outline-none"
            />
          </div>

          <div class="flex items-center gap-2.5 shrink-0">
            <label class="sr-only" for="quick-priority">Prioridad de la tarea</label>
            <select
              id="quick-priority"
              formControlName="priority"
              class="rounded-lg border border-border-subtle bg-surface px-3 py-2.5 text-xs font-medium text-on-surface focus:border-primary focus:outline-none"
            >
              <option value="alta">Prioridad Alta</option>
              <option value="media">Prioridad Media</option>
              <option value="baja">Prioridad Baja</option>
            </select>

            <button
              type="submit"
              class="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-on-primary transition-colors hover:bg-primary-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary whitespace-nowrap shrink-0 cursor-pointer"
            >
              <mat-icon class="text-[18px]!">add_circle</mat-icon>
              Agregar tarea
            </button>
          </div>
        </form>
        @if (quickTaskForm.controls.title.touched && quickTaskForm.controls.title.invalid) {
          <p class="mt-2 text-xs text-error">
            Escribe al menos 2 caracteres para agregar la tarea.
          </p>
        }
      </section>

      <!-- Resumen KPI de 4 columnas -->
      <section aria-label="Resumen operativo" class="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div class="rounded-xl border border-border-subtle bg-surface-lowest px-5 py-4">
          <p class="text-xs font-medium text-on-surface-variant">Total pendientes</p>
          <p class="mt-2 font-mono text-2xl font-semibold tabular-nums text-on-surface">
            {{ store.pendingCount() }}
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

      <!-- Barra de Filtros (Todas, Pendientes, En curso, Completadas) y Ordenación -->
      <section
        aria-label="Filtros de tareas"
        class="flex flex-col gap-3 rounded-xl border border-border-subtle bg-surface-lowest p-3 sm:flex-row sm:items-center sm:justify-between"
      >
        <div class="flex flex-wrap items-center gap-1 rounded-lg bg-surface-container p-1">
          @for (tab of statusTabs(); track tab.value) {
            <button
              type="button"
              (click)="statusFilter.set(tab.value)"
              [class.bg-surface-lowest]="statusFilter() === tab.value"
              [class.text-on-surface]="statusFilter() === tab.value"
              [class.shadow-xs]="statusFilter() === tab.value"
              [class.text-on-surface-variant]="statusFilter() !== tab.value"
              class="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors hover:text-on-surface whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{{ tab.label }}</span>
              <span
                [class.bg-primary]="statusFilter() === tab.value"
                [class.text-on-primary]="statusFilter() === tab.value"
                [class.bg-surface-container-high]="statusFilter() !== tab.value"
                class="rounded-full px-1.5 py-0.2 font-mono text-[10px] tabular-nums"
              >
                {{ tab.count }}
              </span>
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
              class="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-primary hover:bg-primary-fixed/60 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <mat-icon class="text-[16px]!">filter_alt_off</mat-icon>
              Ver todas
            </button>
          }
        </div>
      </section>

      <!-- División principal: Lista de Tareas + Panel Inspector de Detalle -->
      <div class="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        <!-- Columna izquierda: Lista de tareas -->
        <div class="lg:col-span-7 xl:col-span-8">
          <div class="overflow-hidden rounded-xl border border-border-subtle bg-surface-lowest">
            <div class="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle px-5 py-3.5">
              <h2 class="text-sm font-semibold text-on-surface">
                Lista de tareas
                <span class="ml-1.5 font-mono text-xs font-normal tabular-nums text-outline">
                  ({{ filteredTasks().length }})
                </span>
              </h2>

              <div class="flex items-center gap-3">
                @if (store.activeProjectFilter() !== 'Todos') {
                  <span class="text-xs font-medium text-primary">
                    Área: {{ store.activeProjectFilter() }}
                  </span>
                }
                @if (store.completedCount() > 0) {
                  <button
                    type="button"
                    (click)="store.clearCompletedTasks()"
                    class="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-on-surface-variant transition-colors hover:bg-error-container hover:text-on-error-container cursor-pointer"
                    title="Eliminar todas las tareas que ya están completadas"
                  >
                    <mat-icon class="text-[15px]!">cleaning_services</mat-icon>
                    Limpiar completadas ({{ store.completedCount() }})
                  </button>
                }
              </div>
            </div>

            @if (filteredTasks().length === 0) {
              <div class="flex flex-col items-center justify-center px-6 py-14 text-center">
                <mat-icon class="text-[36px]! text-outline">inventory_2</mat-icon>
                <p class="mt-3 text-sm font-semibold text-on-surface">
                  No hay tareas en esta vista
                </p>
                <p class="mt-1 max-w-sm text-xs text-on-surface-variant">
                  Ajusta los filtros activos o utiliza la barra superior para agregar una nueva tarea pendiente.
                </p>
                <div class="mt-5 flex flex-wrap items-center justify-center gap-3">
                  @if (hasActiveFilters()) {
                    <button
                      type="button"
                      (click)="clearFilters()"
                      class="inline-flex items-center gap-1.5 rounded-lg border border-border-subtle px-3.5 py-2 text-xs font-medium text-on-surface hover:bg-surface-container cursor-pointer"
                    >
                      <mat-icon class="text-[16px]!">restart_alt</mat-icon>
                      Mostrar todas las tareas
                    </button>
                  }
                  <button
                    type="button"
                    (click)="openCreateModal()"
                    class="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-xs font-medium text-on-primary hover:bg-primary-container cursor-pointer"
                  >
                    <mat-icon class="text-[16px]!">add</mat-icon>
                    Crear tarea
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
                    <!-- Checkbox para marcar tarea como completada o pendiente -->
                    <button
                      type="button"
                      role="checkbox"
                      [attr.aria-checked]="task.status === 'completada'"
                      (click)="store.toggleTaskComplete(task.id)"
                      [attr.aria-label]="
                        task.status === 'completada'
                          ? 'Marcar como pendiente: ' + task.title
                          : 'Marcar como completada: ' + task.title
                      "
                      [class.bg-primary]="task.status === 'completada'"
                      [class.border-primary]="task.status === 'completada'"
                      [class.text-on-primary]="task.status === 'completada'"
                      [class.border-outline]="task.status !== 'completada'"
                      class="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[5px] border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary cursor-pointer"
                    >
                      @if (task.status === 'completada') {
                        <mat-icon class="text-[15px]! leading-none!">check</mat-icon>
                      }
                    </button>

                    <!-- Contenido principal de la tarea -->
                    <button
                      type="button"
                      (click)="selectedTaskId.set(task.id)"
                      class="min-w-0 flex-1 text-left focus-visible:outline-none cursor-pointer"
                    >
                      <p
                        [class.line-through]="task.status === 'completada'"
                        [class.text-outline]="task.status === 'completada'"
                        [class.text-on-surface]="task.status !== 'completada'"
                        class="text-sm font-medium leading-snug transition-colors"
                      >
                        {{ task.title }}
                      </p>

                      <!-- Metadatos en línea -->
                      <div
                        class="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-on-surface-variant"
                      >
                        <span>{{ task.project }}</span>
                        <span aria-hidden="true">·</span>
                        <span class="tabular-nums font-mono text-[11px]">
                          {{ formatShortDate(task.dueDate) }} {{ task.dueTime }}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span
                          [class.text-primary]="task.status === 'en_curso'"
                          [class.font-medium]="task.status === 'en_curso'"
                        >
                          {{ statusLabel(task.status) }}
                        </span>
                        @if (task.subtasks.length > 0) {
                          <span aria-hidden="true">·</span>
                          <span class="tabular-nums">
                            {{ completedSubtasks(task) }}/{{ task.subtasks.length }} subtareas
                          </span>
                        }
                      </div>
                    </button>

                    <!-- Indicador de prioridad + Botón Editar + Botón Eliminar directo -->
                    <div class="flex items-center gap-1.5 shrink-0">
                      <span
                        [class.text-primary]="task.priority === 'alta'"
                        [class.font-semibold]="task.priority === 'alta'"
                        [class.text-tertiary]="task.priority === 'media'"
                        [class.text-on-surface-variant]="task.priority === 'baja'"
                        class="mr-1.5 hidden sm:inline-flex items-center gap-1 text-xs whitespace-nowrap"
                      >
                        <mat-icon class="text-[15px]!">
                          {{ priorityIcon(task.priority) }}
                        </mat-icon>
                        {{ priorityLabel(task.priority) }}
                      </span>

                      <button
                        type="button"
                        (click)="openEditModal(task)"
                        [attr.aria-label]="'Editar tarea: ' + task.title"
                        title="Editar tarea"
                        class="inline-flex h-8 w-8 items-center justify-center rounded-lg text-on-surface-variant opacity-75 transition-colors hover:bg-surface-container hover:text-on-surface hover:opacity-100 cursor-pointer"
                      >
                        <mat-icon class="text-[17px]!">edit</mat-icon>
                      </button>

                      <button
                        type="button"
                        (click)="deleteSelectedTask(task.id)"
                        [attr.aria-label]="'Eliminar tarea: ' + task.title"
                        title="Eliminar tarea"
                        class="inline-flex h-8 w-8 items-center justify-center rounded-lg text-on-surface-variant opacity-75 transition-colors hover:bg-error-container hover:text-error hover:opacity-100 cursor-pointer"
                      >
                        <mat-icon class="text-[18px]!">delete_outline</mat-icon>
                      </button>
                    </div>
                  </li>
                }
              </ul>
            }
          </div>
        </div>

        <!-- Columna derecha: Inspector de detalle de la tarea seleccionada -->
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
                  class="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border-subtle text-on-surface-variant hover:bg-surface-container hover:text-on-surface cursor-pointer"
                >
                  <mat-icon class="text-[17px]!">edit</mat-icon>
                </button>
              </div>

              @if (task.description) {
                <p class="text-sm leading-relaxed text-on-surface-variant">
                  {{ task.description }}
                </p>
              }

              <!-- Atributos estructurados -->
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

              <!-- Lista de subtareas -->
              <div>
                <h3 class="text-xs font-semibold tracking-wide text-on-surface uppercase">
                  Subtareas ({{ completedSubtasks(task) }}/{{ task.subtasks.length }})
                </h3>

                @if (task.subtasks.length > 0) {
                  <ul class="mt-2.5 space-y-2">
                    @for (sub of task.subtasks; track sub.id) {
                      <li class="flex items-center justify-between gap-2.5 group/sub">
                        <div class="flex items-center gap-2.5 min-w-0">
                          <button
                            type="button"
                            (click)="store.toggleSubtask(task.id, sub.id)"
                            [attr.aria-label]="'Alternar subtarea ' + sub.title"
                            [class.bg-primary]="sub.done"
                            [class.border-primary]="sub.done"
                            [class.text-on-primary]="sub.done"
                            [class.border-outline]="!sub.done"
                            class="flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border transition-colors cursor-pointer"
                          >
                            @if (sub.done) {
                              <mat-icon class="text-[12px]! leading-none!">check</mat-icon>
                            }
                          </button>
                          <span
                            [class.line-through]="sub.done"
                            [class.text-outline]="sub.done"
                            class="text-xs text-on-surface truncate"
                          >
                            {{ sub.title }}
                          </span>
                        </div>
                        <button
                          type="button"
                          (click)="store.deleteSubtask(task.id, sub.id)"
                          aria-label="Eliminar subtarea"
                          class="inline-flex h-6 w-6 items-center justify-center rounded text-outline opacity-0 group-hover/sub:opacity-100 hover:text-error transition-opacity cursor-pointer"
                        >
                          <mat-icon class="text-[14px]!">close</mat-icon>
                        </button>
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
                    class="inline-flex items-center gap-1 rounded-lg border border-border-subtle px-2.5 py-1.5 text-xs font-medium text-on-surface hover:bg-surface-container shrink-0 cursor-pointer"
                  >
                    <mat-icon class="text-[15px]!">add</mat-icon>
                    Añadir
                  </button>
                </form>
              </div>

              <!-- Acciones rápidas del panel de detalle -->
              <div class="flex flex-wrap items-center justify-between gap-2 border-t border-border-subtle pt-4">
                <button
                  type="button"
                  (click)="store.rescheduleByDays(task.id, 1)"
                  class="inline-flex items-center gap-1.5 rounded-lg border border-border-subtle px-3 py-1.5 text-xs font-medium text-on-surface hover:bg-surface-container whitespace-nowrap cursor-pointer"
                >
                  <mat-icon class="text-[16px]!">event</mat-icon>
                  Mover +1 día
                </button>

                <button
                  type="button"
                  (click)="deleteSelectedTask(task.id)"
                  class="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium text-error hover:bg-error-container whitespace-nowrap cursor-pointer"
                >
                  <mat-icon class="text-[16px]!">delete_outline</mat-icon>
                  Eliminar tarea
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

  /** Filtro principal de estado: 'todas' | 'pendiente' | 'en_curso' | 'completada' */
  readonly statusFilter = signal<StatusFilter>('todas');

  /** Filtro secundario por nivel de prioridad */
  readonly priorityFilter = signal<PriorityFilter>('todas');

  /** Criterio de ordenación de la lista */
  readonly sortMode = signal<SortMode>('fecha');

  /** ID de la tarea seleccionada actualmente en el panel lateral */
  readonly selectedTaskId = signal<string | null>('tsk-101');

  /** Control de apertura del modal de creación/edición */
  readonly modalOpen = signal(false);

  /** Tarea en edición dentro del modal (o null si se está creando una nueva) */
  readonly editingTask = signal<TaskItem | null>(null);

  /** Pestañas de filtrado con sus contadores reactivos en tiempo real */
  readonly statusTabs = computed<{value: StatusFilter; label: string; count: number}[]>(() => {
    const all = this.store.tasks();
    return [
      {value: 'todas', label: 'Todas', count: all.length},
      {
        value: 'pendiente',
        label: 'Pendientes',
        count: all.filter((t) => t.status !== 'completada').length,
      },
      {
        value: 'en_curso',
        label: 'En curso',
        count: all.filter((t) => t.status === 'en_curso').length,
      },
      {
        value: 'completada',
        label: 'Completadas',
        count: all.filter((t) => t.status === 'completada').length,
      },
    ];
  });

  /** Formulario reactivo para agregar una tarea rápida desde la barra superior */
  readonly quickTaskForm = new FormGroup({
    title: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2)],
    }),
    priority: new FormControl<TaskPriority>('media', {nonNullable: true}),
  });

  /** Formulario reactivo para agregar subtareas en el inspector */
  readonly subtaskForm = new FormGroup({
    title: new FormControl('', {nonNullable: true, validators: [Validators.required]}),
  });

  /**
   * Lista de tareas filtrada y ordenada reactivamente según estado, proyecto,
   * prioridad y texto de búsqueda.
   */
  readonly filteredTasks = computed(() => {
    const query = this.store.searchQuery().trim().toLowerCase();
    const project = this.store.activeProjectFilter();
    const status = this.statusFilter();
    const priority = this.priorityFilter();
    const sort = this.sortMode();

    const priorityRank: Record<TaskPriority, number> = {alta: 0, media: 1, baja: 2};

    return this.store
      .tasks()
      .filter((t) => {
        if (project !== 'Todos' && t.project !== project) return false;

        // Filtro por estado: 'pendiente' muestra todas las no completadas;
        // 'en_curso' y 'completada' filtran su estado exacto.
        if (status === 'pendiente' && t.status === 'completada') return false;
        if (status === 'en_curso' && t.status !== 'en_curso') return false;
        if (status === 'completada' && t.status !== 'completada') return false;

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

  /** Tarea activa en el panel de detalle */
  readonly selectedTask = computed(() => {
    const id = this.selectedTaskId();
    const list = this.store.tasks();
    if (id) {
      const match = list.find((t) => t.id === id);
      if (match) return match;
    }
    return this.filteredTasks()[0] ?? null;
  });

  /** Indica si hay algún filtro activo distinto de "Todas" */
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

  /** Agrega una tarea inmediatamente desde el formulario rápido */
  submitQuickTask(): void {
    if (this.quickTaskForm.invalid) {
      this.quickTaskForm.markAllAsTouched();
      return;
    }
    const {title, priority} = this.quickTaskForm.getRawValue();
    const created = this.store.quickAddTask(title, priority);
    if (created) {
      this.selectedTaskId.set(created.id);
      this.quickTaskForm.reset({title: '', priority: 'media'});
    }
  }

  /** Abre el modal vacío para crear una tarea con todos los campos */
  openCreateModal(): void {
    this.editingTask.set(null);
    this.modalOpen.set(true);
  }

  /** Abre el modal cargando los datos de la tarea a editar */
  openEditModal(task: TaskItem): void {
    this.editingTask.set(task);
    this.modalOpen.set(true);
  }

  /** Procesa el guardado del modal (creación o edición) */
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

  /** Elimina una tarea y selecciona automáticamente la siguiente disponible */
  deleteSelectedTask(id: string): void {
    this.store.deleteTask(id);
    const next = this.filteredTasks()[0] ?? null;
    this.selectedTaskId.set(next ? next.id : null);
  }

  /** Restaura la última tarea eliminada y la vuelve a seleccionar */
  undoDelete(): void {
    const deleted = this.store.lastDeletedTask();
    this.store.undoLastDelete();
    if (deleted) {
      this.selectedTaskId.set(deleted.id);
    }
  }

  /** Agrega una subtarea a la tarea seleccionada */
  submitSubtask(taskId: string): void {
    if (this.subtaskForm.invalid) return;
    this.store.addSubtask(taskId, this.subtaskForm.controls.title.value);
    this.subtaskForm.reset({title: ''});
  }

  /** Restablece todos los filtros para mostrar todas las tareas */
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
