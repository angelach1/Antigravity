export type ScreenId = 'dashboard' | 'calendar' | 'settings';

export type TaskPriority = 'high' | 'medium' | 'low';

export type TaskStatus = 'pending' | 'in_progress' | 'completed';

export interface Subtask {
  id: string;
  title: string;
  completed: boolean;
}

export interface TaskItem {
  id: string;
  title: string;
  description: string;
  project: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string; // YYYY-MM-DD
  startTime?: string; // HH:mm
  durationMinutes: number;
  assignee: string;
  subtasks: Subtask[];
  createdAt: string;
}

export interface WorkspaceSettings {
  userName: string;
  userRole: string;
  userEmail: string;
  timezone: string;
  theme: 'light' | 'dark';
  density: 'compact' | 'comfortable';
  weekStartsOn: 'monday' | 'sunday';
  dailyDigest: boolean;
  hideCompleted: boolean;
  confirmDelete: boolean;
  workStartHour: string;
  workEndHour: string;
}

export const PROJECTS = [
  'Lanzamiento Q4',
  'Operaciones',
  'Diseño de Producto',
  'Cliente Meridian',
] as const;

export const TODAY_ISO = '2026-11-17';
