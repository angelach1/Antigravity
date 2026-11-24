import {isPlatformBrowser} from '@angular/common';
import {Injectable, PLATFORM_ID, computed, effect, inject, signal} from '@angular/core';
import {
  FeedbackNotice,
  Subtask,
  TaskItem,
  TaskPriority,
  TaskProject,
  TaskStatus,
  UserSettings,
} from '../models/task.model';

/** Claves de almacenamiento en localStorage */
export const TASKS_STORAGE_KEY = 'taskflow_pro_tasks_v1';
export const SETTINGS_STORAGE_KEY = 'taskflow_pro_settings_v1';

/** Fecha base de referencia en formato ISO YYYY-MM-DD */
export const TODAY_ISO = '2026-11-17';

/** Configuración inicial por defecto del usuario */
const DEFAULT_SETTINGS: UserSettings = {
  fullName: 'Ángel Alhambra',
  role: 'Director de Producto',
  email: 'angel.alhambra@taskflow.pro',
  theme: 'light',
  weekStartsOn: 'monday',
  density: 'comfortable',
  showCompleted: true,
  dueReminders: true,
  dailyDigest: true,
  digestTime: '08:30',
};

/** Conjunto de tareas iniciales de demostración (solo cuando localStorage aún no ha sido inicializado) */
const INITIAL_TASKS: TaskItem[] = [
  {
    id: 'tsk-101',
    title: 'Aprobar arquitectura del lanzamiento Q4',
    description:
      'Revisar los entregables técnicos con ingeniería y validar los hitos de despliegue para la versión 3.2.',
    project: 'Producto',
    priority: 'alta',
    status: 'en_curso',
    dueDate: '2026-11-17',
    dueTime: '10:30',
    durationMinutes: 60,
    createdAt: '2026-11-14T09:00:00Z',
    subtasks: [
      {id: 'sub-1', title: 'Validar métricas de rendimiento SSR', done: true},
      {id: 'sub-2', title: 'Confirmar ventana de mantenimiento', done: false},
      {id: 'sub-3', title: 'Firmar plan de contingencia', done: false},
    ],
  },
  {
    id: 'tsk-102',
    title: 'Reunión de seguimiento con cuenta estratégica Iberia',
    description:
      'Presentar hoja de ruta trimestral y recoger feedback de los flujos de aprobación.',
    project: 'Clientes',
    priority: 'alta',
    status: 'pendiente',
    dueDate: '2026-11-17',
    dueTime: '13:00',
    durationMinutes: 45,
    createdAt: '2026-11-15T11:20:00Z',
    subtasks: [
      {id: 'sub-4', title: 'Actualizar presentación ejecutiva', done: true},
      {id: 'sub-5', title: 'Preparar resumen de SLAs', done: false},
    ],
  },
  {
    id: 'tsk-103',
    title: 'Auditoría de contraste y tipografía en vistas móviles',
    description:
      'Verificar jerarquía tipográfica, estados de foco y legibilidad AA en la nueva barra lateral.',
    project: 'Diseño',
    priority: 'media',
    status: 'pendiente',
    dueDate: '2026-11-17',
    dueTime: '16:30',
    durationMinutes: 50,
    createdAt: '2026-11-15T15:00:00Z',
    subtasks: [
      {id: 'sub-6', title: 'Revisar contraste de badges de urgencia', done: true},
      {id: 'sub-7', title: 'Ajustar espaciado en tarjetas de agenda', done: true},
    ],
  },
  {
    id: 'tsk-104',
    title: 'Cerrar presupuesto operativo de diciembre',
    description:
      'Consolidar previsiones de licencias cloud y aprobar partidas para el cierre fiscal.',
    project: 'Operaciones',
    priority: 'alta',
    status: 'pendiente',
    dueDate: '2026-11-18',
    dueTime: '09:30',
    durationMinutes: 90,
    createdAt: '2026-11-13T10:15:00Z',
    subtasks: [
      {id: 'sub-8', title: 'Verificar facturas de infraestructura', done: false},
      {id: 'sub-9', title: 'Enviar borrador a finanzas', done: false},
    ],
  },
  {
    id: 'tsk-105',
    title: 'Documentar guía de incorporación para nuevos analistas',
    description:
      'Actualizar manual operativo con flujos de priorización diaria y plantillas de seguimiento.',
    project: 'Operaciones',
    priority: 'baja',
    status: 'pendiente',
    dueDate: '2026-11-19',
    dueTime: '11:00',
    durationMinutes: 40,
    createdAt: '2026-11-12T16:40:00Z',
    subtasks: [],
  },
  {
    id: 'tsk-106',
    title: 'Prototipar vista compacta de tablero semanal',
    description:
      'Explorar densidad informativa y atajos de teclado para reprogramación rápida.',
    project: 'Diseño',
    priority: 'media',
    status: 'en_curso',
    dueDate: '2026-11-20',
    dueTime: '15:00',
    durationMinutes: 75,
    createdAt: '2026-11-14T14:00:00Z',
    subtasks: [
      {id: 'sub-10', title: 'Definir estados hover y focus', done: true},
      {id: 'sub-11', title: 'Validar comportamiento en 1440px', done: false},
    ],
  },
  {
    id: 'tsk-107',
    title: 'Enviar informe de métricas semanales a dirección',
    description:
      'Recopilar velocidad de entrega, bloqueos resueltos y cumplimiento de objetivos.',
    project: 'Producto',
    priority: 'media',
    status: 'completada',
    dueDate: '2026-11-16',
    dueTime: '17:00',
    durationMinutes: 30,
    createdAt: '2026-11-11T08:30:00Z',
    subtasks: [{id: 'sub-12', title: 'Exportar gráficos de avance', done: true}],
  },
  {
    id: 'tsk-108',
    title: 'Renovación de contrato anual — Grupo Atlántico',
    description:
      'Confirmar condiciones comerciales y activar módulos de reportes avanzados.',
    project: 'Clientes',
    priority: 'alta',
    status: 'completada',
    dueDate: '2026-11-15',
    dueTime: '12:00',
    durationMinutes: 45,
    createdAt: '2026-11-10T09:10:00Z',
    subtasks: [],
  },
  {
    id: 'tsk-109',
    title: 'Planificar sprint de integraciones ERP',
    description:
      'Estimar historias técnicas y asignar responsables para la primera semana de diciembre.',
    project: 'Producto',
    priority: 'media',
    status: 'pendiente',
    dueDate: '2026-11-23',
    dueTime: '10:00',
    durationMinutes: 60,
    createdAt: '2026-11-16T10:00:00Z',
    subtasks: [],
  },
  {
    id: 'tsk-110',
    title: 'Revisión trimestral de seguridad y permisos',
    description:
      'Auditar accesos administrativos y políticas de exportación de datos.',
    project: 'Operaciones',
    priority: 'baja',
    status: 'completada',
    dueDate: '2026-11-14',
    dueTime: '11:30',
    durationMinutes: 35,
    createdAt: '2026-11-09T12:00:00Z',
    subtasks: [],
  },
];

/**
 * Servicio centralizado de gestión de estado de tareas y persistencia en localStorage.
 * Utiliza Signals de Angular para reactividad instantánea y sincronización automática.
 */
@Injectable({providedIn: 'root'})
export class TaskStore {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);
  private feedbackTimer: ReturnType<typeof setTimeout> | null = null;

  /** Lista reactiva de tareas sincronizada con localStorage */
  readonly tasks = signal<TaskItem[]>(this.loadTasks());

  /** Preferencias de usuario sincronizadas con localStorage */
  readonly settings = signal<UserSettings>(this.loadSettings());

  /** Filtro de área/proyecto seleccionado en la barra lateral */
  readonly activeProjectFilter = signal<TaskProject | 'Todos'>('Todos');

  /** Término de búsqueda global */
  readonly searchQuery = signal<string>('');

  /** Notificación de feedback visual activa (Toast) */
  readonly feedback = signal<FeedbackNotice | null>(null);

  /** Última tarea eliminada para permitir la acción "Deshacer" */
  readonly lastDeletedTask = signal<TaskItem | null>(null);

  /** Marca temporal de la última sincronización exitosa con localStorage */
  readonly storageSynced = signal<boolean>(this.isBrowser);

  /** Contador de tareas pendientes (incluye 'pendiente' y 'en_curso') */
  readonly pendingCount = computed(
    () => this.tasks().filter((t) => t.status !== 'completada').length,
  );

  /** Contador de tareas programadas para hoy que aún no están completadas */
  readonly pendingTodayCount = computed(
    () =>
      this.tasks().filter((t) => t.dueDate === TODAY_ISO && t.status !== 'completada').length,
  );

  /** Contador de tareas de prioridad alta no completadas */
  readonly highPriorityCount = computed(
    () =>
      this.tasks().filter((t) => t.priority === 'alta' && t.status !== 'completada').length,
  );

  /** Contador de tareas completadas */
  readonly completedCount = computed(
    () => this.tasks().filter((t) => t.status === 'completada').length,
  );

  /** Total de tareas registradas */
  readonly totalCount = computed(() => this.tasks().length);

  /** Porcentaje global de cumplimiento (0 a 100) */
  readonly completionRate = computed(() => {
    const total = this.tasks().length;
    if (total === 0) return 0;
    return Math.round((this.completedCount() / total) * 100);
  });

  /** Iniciales del usuario para el avatar de cabecera */
  readonly profileInitials = computed(() => {
    const name = this.settings().fullName.trim();
    if (!name) return 'TF';
    const parts = name.split(' ').filter((p) => p.length > 0);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  });

  /** Contadores de tareas pendientes desglosados por área/proyecto */
  readonly projectCounts = computed(() => {
    const list = this.tasks().filter((t) => t.status !== 'completada');
    return {
      Todos: list.length,
      Producto: list.filter((t) => t.project === 'Producto').length,
      Operaciones: list.filter((t) => t.project === 'Operaciones').length,
      Clientes: list.filter((t) => t.project === 'Clientes').length,
      Diseño: list.filter((t) => t.project === 'Diseño').length,
    };
  });

  constructor() {
    // Efecto reactivo: guarda automáticamente la lista de tareas en localStorage ante cualquier cambio
    effect(() => {
      const currentTasks = this.tasks();
      this.persistTasksToStorage(currentTasks);
    });

    // Efecto reactivo: guarda las preferencias de usuario y aplica el tema claro/oscuro
    effect(() => {
      const currentSettings = this.settings();
      if (this.isBrowser) {
        try {
          localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(currentSettings));
        } catch {
          // Ignorar errores de cuota de almacenamiento
        }
        document.documentElement.classList.toggle('dark', currentSettings.theme === 'dark');
      }
    });

    // Sincronización entre pestañas si localStorage cambia en otra ventana del navegador
    if (this.isBrowser && typeof window !== 'undefined') {
      window.addEventListener('storage', (event: StorageEvent) => {
        if (event.key === TASKS_STORAGE_KEY && event.newValue !== null) {
          try {
            const parsed = JSON.parse(event.newValue);
            if (Array.isArray(parsed)) {
              this.tasks.set(this.sanitizeTasks(parsed));
            }
          } catch {
            // Ignorar JSON malformado externo
          }
        }
      });
    }
  }

  /**
   * Crea una nueva tarea, la persiste y muestra feedback visual al usuario.
   */
  addTask(input: {
    title: string;
    description: string;
    project: TaskProject;
    priority: TaskPriority;
    status: TaskStatus;
    dueDate: string;
    dueTime: string;
    durationMinutes: number;
  }): TaskItem {
    const newTask: TaskItem = {
      id: `tsk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: input.title.trim(),
      description: input.description.trim(),
      project: input.project,
      priority: input.priority,
      status: input.status,
      dueDate: input.dueDate || TODAY_ISO,
      dueTime: input.dueTime || '10:00',
      durationMinutes: Number(input.durationMinutes) || 30,
      subtasks: [],
      createdAt: new Date().toISOString(),
    };
    this.tasks.update((prev) => [newTask, ...prev]);
    this.notify(`Tarea «${newTask.title}» agregada correctamente`, 'success');
    return newTask;
  }

  /**
   * Método rápido para agregar una tarea solo con su título y prioridad opcional.
   */
  quickAddTask(title: string, priority: TaskPriority = 'media'): TaskItem | null {
    const cleanTitle = title.trim();
    if (!cleanTitle) return null;
    const defaultProject =
      this.activeProjectFilter() !== 'Todos' ? this.activeProjectFilter() as TaskProject : 'Producto';

    return this.addTask({
      title: cleanTitle,
      description: '',
      project: defaultProject,
      priority,
      status: 'pendiente',
      dueDate: TODAY_ISO,
      dueTime: '12:00',
      durationMinutes: 30,
    });
  }

  /**
   * Actualiza los datos de una tarea existente.
   */
  updateTask(id: string, patch: Partial<Omit<TaskItem, 'id' | 'createdAt'>>): void {
    this.tasks.update((prev) => prev.map((t) => (t.id === id ? {...t, ...patch} : t)));
    this.notify('Cambios guardados en la tarea', 'info');
  }

  /**
   * Elimina una tarea por su ID y ofrece opción de deshacer en el banner de feedback.
   */
  deleteTask(id: string): void {
    const target = this.tasks().find((t) => t.id === id) ?? null;
    if (!target) return;
    this.lastDeletedTask.set(target);
    this.tasks.update((prev) => prev.filter((t) => t.id !== id));
    this.notify(`Tarea «${target.title}» eliminada`, 'danger', true);
  }

  /**
   * Restaura la última tarea eliminada.
   */
  undoLastDelete(): void {
    const deleted = this.lastDeletedTask();
    if (!deleted) return;
    this.tasks.update((prev) => [deleted, ...prev]);
    this.lastDeletedTask.set(null);
    this.notify(`Tarea «${deleted.title}» restaurada`, 'success');
  }

  /**
   * Elimina de una vez todas las tareas que ya están marcadas como completadas.
   */
  clearCompletedTasks(): void {
    const completedTotal = this.completedCount();
    if (completedTotal === 0) return;
    this.tasks.update((prev) => prev.filter((t) => t.status !== 'completada'));
    this.notify(`Se eliminaron ${completedTotal} tareas completadas`, 'info');
  }

  /**
   * Alterna el estado de una tarea entre 'completada' y 'pendiente' (Checkbox).
   */
  toggleTaskComplete(id: string): void {
    const target = this.tasks().find((t) => t.id === id);
    if (!target) return;

    const nextStatus: TaskStatus = target.status === 'completada' ? 'pendiente' : 'completada';
    this.tasks.update((prev) =>
      prev.map((t) => (t.id === id ? {...t, status: nextStatus} : t)),
    );

    const msg =
      nextStatus === 'completada'
        ? `¡Tarea «${target.title}» completada!`
        : `Tarea «${target.title}» marcada como pendiente`;
    this.notify(msg, nextStatus === 'completada' ? 'success' : 'info');
  }

  /**
   * Cambia explícitamente el estado de una tarea ('pendiente', 'en_curso' o 'completada').
   */
  setTaskStatus(id: string, status: TaskStatus): void {
    this.updateTask(id, {status});
  }

  /**
   * Alterna el estado completado/pendiente de una subtarea.
   */
  toggleSubtask(taskId: string, subtaskId: string): void {
    this.tasks.update((prev) =>
      prev.map((t) => {
        if (t.id !== taskId) return t;
        return {
          ...t,
          subtasks: t.subtasks.map((s) => (s.id === subtaskId ? {...s, done: !s.done} : s)),
        };
      }),
    );
  }

  /**
   * Agrega una nueva subtarea a una tarea principal.
   */
  addSubtask(taskId: string, title: string): void {
    const clean = title.trim();
    if (!clean) return;
    const newSub: Subtask = {
      id: `sub-${Date.now()}`,
      title: clean,
      done: false,
    };
    this.tasks.update((prev) =>
      prev.map((t) => (t.id === taskId ? {...t, subtasks: [...t.subtasks, newSub]} : t)),
    );
    this.notify('Subtarea agregada', 'success');
  }

  /**
   * Elimina una subtarea específica de una tarea principal.
   */
  deleteSubtask(taskId: string, subtaskId: string): void {
    this.tasks.update((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {...t, subtasks: t.subtasks.filter((s) => s.id !== subtaskId)}
          : t,
      ),
    );
  }

  /**
   * Reprograma la fecha límite de una tarea sumando o restando días.
   */
  rescheduleByDays(id: string, daysDelta: number): void {
    const task = this.tasks().find((t) => t.id === id);
    if (!task) return;
    const [y, m, d] = task.dueDate.split('-').map(Number);
    const date = new Date(Date.UTC(y, m - 1, d + daysDelta));
    const nextIso = date.toISOString().slice(0, 10);
    this.updateTask(id, {dueDate: nextIso});
  }

  /**
   * Actualiza las preferencias del usuario.
   */
  updateSettings(patch: Partial<UserSettings>): void {
    this.settings.update((prev) => ({...prev, ...patch}));
  }

  /**
   * Restaura los datos de demostración originales en localStorage.
   */
  resetDemoData(): void {
    this.tasks.set(INITIAL_TASKS);
    this.settings.set(DEFAULT_SETTINGS);
    this.activeProjectFilter.set('Todos');
    this.searchQuery.set('');
    this.lastDeletedTask.set(null);
    this.notify('Datos de demostración restaurados correctamente', 'info');
  }

  /**
   * Cierra manualmente la notificación de feedback visual activa.
   */
  dismissFeedback(): void {
    if (this.feedbackTimer) {
      clearTimeout(this.feedbackTimer);
      this.feedbackTimer = null;
    }
    this.feedback.set(null);
  }

  /**
   * Muestra una notificación temporal de feedback visual al usuario.
   */
  notify(
    message: string,
    type: FeedbackNotice['type'] = 'info',
    canUndo = false,
  ): void {
    if (this.feedbackTimer) {
      clearTimeout(this.feedbackTimer);
    }
    this.feedback.set({
      id: `fb-${Date.now()}`,
      message,
      type,
      canUndo,
    });
    this.feedbackTimer = setTimeout(() => {
      this.feedback.set(null);
      this.feedbackTimer = null;
    }, 4000);
  }

  /**
   * Guarda de forma segura la lista de tareas en localStorage.
   */
  private persistTasksToStorage(tasks: TaskItem[]): void {
    if (!this.isBrowser) return;
    try {
      localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
      this.storageSynced.set(true);
    } catch {
      this.storageSynced.set(false);
    }
  }

  /**
   * Carga las tareas desde localStorage.
   * IMPORTANTE: Respeta cuando el usuario ha vaciado la lista ([]), devolviendo
   * INITIAL_TASKS únicamente cuando la clave aún no existe en localStorage (raw === null).
   */
  private loadTasks(): TaskItem[] {
    if (!this.isBrowser) return INITIAL_TASKS;
    try {
      const raw = localStorage.getItem(TASKS_STORAGE_KEY);
      if (raw === null) {
        return INITIAL_TASKS;
      }
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) {
        return INITIAL_TASKS;
      }
      return this.sanitizeTasks(parsed);
    } catch {
      return INITIAL_TASKS;
    }
  }

  /**
   * Valida y normaliza cada tarea leída de localStorage para garantizar integridad de tipos.
   */
  private sanitizeTasks(items: unknown[]): TaskItem[] {
    const validProjects: TaskProject[] = ['Producto', 'Operaciones', 'Clientes', 'Diseño'];
    const validPriorities: TaskPriority[] = ['alta', 'media', 'baja'];
    const validStatuses: TaskStatus[] = ['pendiente', 'en_curso', 'completada'];

    return items
      .filter((item): item is Partial<TaskItem> => typeof item === 'object' && item !== null)
      .map((item, index) => ({
        id: typeof item.id === 'string' && item.id.trim() ? item.id : `tsk-restored-${index}`,
        title: typeof item.title === 'string' && item.title.trim() ? item.title.trim() : 'Tarea sin título',
        description: typeof item.description === 'string' ? item.description : '',
        project: validProjects.includes(item.project as TaskProject)
          ? (item.project as TaskProject)
          : 'Producto',
        priority: validPriorities.includes(item.priority as TaskPriority)
          ? (item.priority as TaskPriority)
          : 'media',
        status: validStatuses.includes(item.status as TaskStatus)
          ? (item.status as TaskStatus)
          : 'pendiente',
        dueDate:
          typeof item.dueDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(item.dueDate)
            ? item.dueDate
            : TODAY_ISO,
        dueTime:
          typeof item.dueTime === 'string' && /^\d{2}:\d{2}$/.test(item.dueTime)
            ? item.dueTime
            : '10:00',
        durationMinutes: Number(item.durationMinutes) > 0 ? Number(item.durationMinutes) : 30,
        createdAt: typeof item.createdAt === 'string' ? item.createdAt : new Date().toISOString(),
        subtasks: Array.isArray(item.subtasks)
          ? item.subtasks
              .filter((s): s is Subtask => typeof s === 'object' && s !== null && typeof s.title === 'string')
              .map((s, sIdx) => ({
                id: typeof s.id === 'string' ? s.id : `sub-${index}-${sIdx}`,
                title: s.title.trim(),
                done: Boolean(s.done),
              }))
          : [],
      }));
  }

  /**
   * Carga las preferencias de usuario desde localStorage con fallback seguro.
   */
  private loadSettings(): UserSettings {
    if (!this.isBrowser) return DEFAULT_SETTINGS;
    try {
      const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (!raw) return DEFAULT_SETTINGS;
      return {...DEFAULT_SETTINGS, ...(JSON.parse(raw) as Partial<UserSettings>)};
    } catch {
      return DEFAULT_SETTINGS;
    }
  }
}
