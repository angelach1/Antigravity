/**
 * ============================================================================
 * MODELOS DE DATOS E INTERFACES DE DOMINIO (TaskFlow Pro)
 * ============================================================================
 * Define las estructuras tipadas para tareas, subtareas, filtros,
 * notificaciones de feedback visual y preferencias de usuario.
 */

/** Niveles de prioridad disponibles para una tarea */
export type TaskPriority = 'alta' | 'media' | 'baja';

/** Estados del ciclo de vida de una tarea */
export type TaskStatus = 'pendiente' | 'en_curso' | 'completada';

/** Categorías o áreas de proyecto disponibles */
export type TaskProject = 'Producto' | 'Operaciones' | 'Clientes' | 'Diseño';

/**
 * Representa una subtarea o paso de verificación dentro de una tarea principal.
 */
export interface Subtask {
  id: string;
  title: string;
  done: boolean;
}

/**
 * Modelo principal de una Tarea pendiente o completada.
 */
export interface TaskItem {
  id: string;
  title: string;
  description: string;
  project: TaskProject;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string; // Formato ISO YYYY-MM-DD
  dueTime: string; // Formato HH:mm
  durationMinutes: number;
  subtasks: Subtask[];
  createdAt: string;
}

/**
 * Notificación de feedback visual (Toast/Banner) para confirmar acciones al usuario.
 */
export interface FeedbackNotice {
  id: string;
  message: string;
  type: 'success' | 'info' | 'warning' | 'danger';
  canUndo?: boolean;
}

/**
 * Preferencias de usuario persistidas en localStorage.
 */
export interface UserSettings {
  fullName: string;
  role: string;
  email: string;
  theme: 'light' | 'dark';
  weekStartsOn: 'monday' | 'sunday';
  density: 'compact' | 'comfortable';
  showCompleted: boolean;
  dueReminders: boolean;
  dailyDigest: boolean;
  digestTime: string;
}

export type TransitionType = 'none' | 'push';
