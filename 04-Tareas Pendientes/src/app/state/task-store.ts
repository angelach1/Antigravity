import {isPlatformBrowser} from '@angular/common';
import {Injectable, PLATFORM_ID, computed, effect, inject, signal} from '@angular/core';
import {
  Subtask,
  TaskItem,
  TaskPriority,
  TaskProject,
  TaskStatus,
  UserSettings,
} from '../models/task.model';

const TASKS_STORAGE_KEY = 'taskflow_pro_tasks_v1';
const SETTINGS_STORAGE_KEY = 'taskflow_pro_settings_v1';

export const TODAY_ISO = '2026-11-17';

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

@Injectable({providedIn: 'root'})
export class TaskStore {
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  readonly tasks = signal<TaskItem[]>(this.loadTasks());
  readonly settings = signal<UserSettings>(this.loadSettings());
  readonly activeProjectFilter = signal<TaskProject | 'Todos'>('Todos');
  readonly searchQuery = signal<string>('');

  readonly pendingTodayCount = computed(
    () =>
      this.tasks().filter((t) => t.dueDate === TODAY_ISO && t.status !== 'completada').length,
  );

  readonly highPriorityCount = computed(
    () =>
      this.tasks().filter((t) => t.priority === 'alta' && t.status !== 'completada').length,
  );

  readonly completedCount = computed(
    () => this.tasks().filter((t) => t.status === 'completada').length,
  );

  readonly totalCount = computed(() => this.tasks().length);

  readonly completionRate = computed(() => {
    const total = this.tasks().length;
    if (total === 0) return 0;
    return Math.round((this.completedCount() / total) * 100);
  });

  readonly profileInitials = computed(() => {
    const name = this.settings().fullName.trim();
    if (!name) return 'TF';
    const parts = name.split(' ').filter((p) => p.length > 0);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  });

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
    effect(() => {
      const currentTasks = this.tasks();
      if (this.isBrowser) {
        try {
          localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(currentTasks));
        } catch {
          // Ignore storage quota errors
        }
      }
    });

    effect(() => {
      const currentSettings = this.settings();
      if (this.isBrowser) {
        try {
          localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(currentSettings));
        } catch {
          // Ignore storage quota errors
        }
        document.documentElement.classList.toggle('dark', currentSettings.theme === 'dark');
      }
    });
  }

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
      id: `tsk-${Date.now()}`,
      title: input.title.trim(),
      description: input.description.trim(),
      project: input.project,
      priority: input.priority,
      status: input.status,
      dueDate: input.dueDate,
      dueTime: input.dueTime,
      durationMinutes: Number(input.durationMinutes) || 30,
      subtasks: [],
      createdAt: new Date().toISOString(),
    };
    this.tasks.update((prev) => [newTask, ...prev]);
    return newTask;
  }

  updateTask(id: string, patch: Partial<Omit<TaskItem, 'id' | 'createdAt'>>): void {
    this.tasks.update((prev) => prev.map((t) => (t.id === id ? {...t, ...patch} : t)));
  }

  deleteTask(id: string): void {
    this.tasks.update((prev) => prev.filter((t) => t.id !== id));
  }

  toggleTaskComplete(id: string): void {
    this.tasks.update((prev) =>
      prev.map((t) =>
        t.id === id
          ? {...t, status: t.status === 'completada' ? 'pendiente' : 'completada'}
          : t,
      ),
    );
  }

  setTaskStatus(id: string, status: TaskStatus): void {
    this.updateTask(id, {status});
  }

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
  }

  rescheduleByDays(id: string, daysDelta: number): void {
    const task = this.tasks().find((t) => t.id === id);
    if (!task) return;
    const [y, m, d] = task.dueDate.split('-').map(Number);
    const date = new Date(Date.UTC(y, m - 1, d + daysDelta));
    const nextIso = date.toISOString().slice(0, 10);
    this.updateTask(id, {dueDate: nextIso});
  }

  updateSettings(patch: Partial<UserSettings>): void {
    this.settings.update((prev) => ({...prev, ...patch}));
  }

  resetDemoData(): void {
    this.tasks.set(INITIAL_TASKS);
    this.settings.set(DEFAULT_SETTINGS);
    this.activeProjectFilter.set('Todos');
    this.searchQuery.set('');
  }

  private loadTasks(): TaskItem[] {
    if (!this.isBrowser) return INITIAL_TASKS;
    try {
      const raw = localStorage.getItem(TASKS_STORAGE_KEY);
      if (!raw) return INITIAL_TASKS;
      const parsed = JSON.parse(raw) as TaskItem[];
      return Array.isArray(parsed) && parsed.length > 0 ? parsed : INITIAL_TASKS;
    } catch {
      return INITIAL_TASKS;
    }
  }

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
