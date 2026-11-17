import { TaskPriority, TaskStatus, TODAY_ISO } from '../types';

const MONTHS_ES = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];

const MONTHS_SHORT_ES = [
  'ene',
  'feb',
  'mar',
  'abr',
  'may',
  'jun',
  'jul',
  'ago',
  'sep',
  'oct',
  'nov',
  'dic',
];

const WEEKDAYS_ES = [
  'Domingo',
  'Lunes',
  'Martes',
  'Miércoles',
  'Jueves',
  'Viernes',
  'Sábado',
];

export function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatLongDateES(iso: string): string {
  const date = parseISODate(iso);
  const weekday = WEEKDAYS_ES[date.getDay()];
  const day = date.getDate();
  const month = MONTHS_ES[date.getMonth()];
  const year = date.getFullYear();
  return `${weekday}, ${day} de ${month} de ${year}`;
}

export function formatShortDateES(iso: string): string {
  if (iso === TODAY_ISO) return 'Hoy';
  const today = parseISODate(TODAY_ISO);
  const target = parseISODate(iso);
  const diffDays = Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays === 1) return 'Mañana';
  if (diffDays === -1) return 'Ayer';
  return `${target.getDate()} ${MONTHS_SHORT_ES[target.getMonth()]}`;
}

export function formatMonthYearES(year: number, monthIndex: number): string {
  const name = MONTHS_ES[monthIndex] ?? '';
  return `${name.charAt(0).toUpperCase()}${name.slice(1)} ${year}`;
}

export function formatDurationES(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `${h} h` : `${h} h ${m} m`;
}

export function getPriorityLabel(priority: TaskPriority): string {
  switch (priority) {
    case 'high':
      return 'Alta';
    case 'medium':
      return 'Media';
    case 'low':
      return 'Baja';
  }
}

export function getStatusLabel(status: TaskStatus): string {
  switch (status) {
    case 'pending':
      return 'Pendiente';
    case 'in_progress':
      return 'En progreso';
    case 'completed':
      return 'Completada';
  }
}

export function getPriorityRank(priority: TaskPriority): number {
  switch (priority) {
    case 'high':
      return 0;
    case 'medium':
      return 1;
    case 'low':
      return 2;
  }
}

export function formatTimeRange(startTime?: string, durationMinutes?: number): string | null {
  if (!startTime) return null;
  if (!durationMinutes) return startTime;
  const [h, m] = startTime.split(':').map(Number);
  const totalStart = h * 60 + m;
  const totalEnd = totalStart + durationMinutes;
  const endH = String(Math.floor(totalEnd / 60) % 24).padStart(2, '0');
  const endM = String(totalEnd % 60).padStart(2, '0');
  return `${startTime} – ${endH}:${endM}`;
}
