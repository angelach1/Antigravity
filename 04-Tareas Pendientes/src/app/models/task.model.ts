export type TaskPriority = 'alta' | 'media' | 'baja';
export type TaskStatus = 'pendiente' | 'en_curso' | 'completada';
export type TaskProject = 'Producto' | 'Operaciones' | 'Clientes' | 'Diseño';

export interface Subtask {
  id: string;
  title: string;
  done: boolean;
}

export interface TaskItem {
  id: string;
  title: string;
  description: string;
  project: TaskProject;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string; // YYYY-MM-DD
  dueTime: string; // HH:mm
  durationMinutes: number;
  subtasks: Subtask[];
  createdAt: string;
}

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
