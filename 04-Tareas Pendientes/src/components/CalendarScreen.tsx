import React, { useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Plus,
} from 'lucide-react';
import { TaskItem, TODAY_ISO, WorkspaceSettings } from '../types';
import {
  formatDurationES,
  formatLongDateES,
  formatMonthYearES,
  formatTimeRange,
  getPriorityLabel,
  parseISODate,
  toISODate,
} from '../utils/taskHelpers';

interface CalendarScreenProps {
  tasks: TaskItem[];
  settings: WorkspaceSettings;
  onToggleComplete: (id: string) => void;
  onUpdateTask: (id: string, patch: Partial<TaskItem>) => void;
  onOpenNewTaskForSlot: (date: string, startTime?: string) => void;
}

type CalendarViewMode = 'month' | 'week';

const HOURS = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19];

export const CalendarScreen: React.FC<CalendarScreenProps> = ({
  tasks,
  settings,
  onToggleComplete,
  onUpdateTask,
  onOpenNewTaskForSlot,
}) => {
  const [viewMode, setViewMode] = useState<CalendarViewMode>('month');
  const [selectedDate, setSelectedDate] = useState<string>(TODAY_ISO);
  const [cursorDate, setCursorDate] = useState<Date>(() => parseISODate(TODAY_ISO));

  const weekdayLabels = useMemo(
    () =>
      settings.weekStartsOn === 'monday'
        ? ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
        : ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'],
    [settings.weekStartsOn]
  );

  // Tasks grouped by dueDate
  const tasksByDate = useMemo(() => {
    const map = new Map<string, TaskItem[]>();
    tasks.forEach((task) => {
      const list = map.get(task.dueDate) ?? [];
      list.push(task);
      map.set(task.dueDate, list);
    });
    map.forEach((list) => {
      list.sort((a, b) => (a.startTime || '23:59').localeCompare(b.startTime || '23:59'));
    });
    return map;
  }, [tasks]);

  // Monthly grid cells (42 cells = 6 weeks)
  const monthDays = useMemo(() => {
    const year = cursorDate.getFullYear();
    const month = cursorDate.getMonth();
    const firstOfMonth = new Date(year, month, 1);
    const startOffset =
      settings.weekStartsOn === 'monday'
        ? (firstOfMonth.getDay() + 6) % 7
        : firstOfMonth.getDay();
    const gridStart = new Date(year, month, 1 - startOffset);

    return Array.from({ length: 42 }, (_, i) => {
      const d = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i);
      return {
        iso: toISODate(d),
        dayNumber: d.getDate(),
        inCurrentMonth: d.getMonth() === month,
      };
    });
  }, [cursorDate, settings.weekStartsOn]);

  // Weekly 7 days around cursorDate
  const weekDays = useMemo(() => {
    const ref = new Date(cursorDate.getFullYear(), cursorDate.getMonth(), cursorDate.getDate());
    const offset =
      settings.weekStartsOn === 'monday' ? (ref.getDay() + 6) % 7 : ref.getDay();
    const weekStart = new Date(ref.getFullYear(), ref.getMonth(), ref.getDate() - offset);
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate() + i);
      return {
        iso: toISODate(d),
        dayNumber: d.getDate(),
        label: weekdayLabels[i],
      };
    });
  }, [cursorDate, settings.weekStartsOn, weekdayLabels]);

  const selectedDayTasks = useMemo(
    () => tasksByDate.get(selectedDate) ?? [],
    [tasksByDate, selectedDate]
  );

  const handleStep = (delta: number) => {
    if (viewMode === 'month') {
      setCursorDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));
    } else {
      setCursorDate(
        (prev) => new Date(prev.getFullYear(), prev.getMonth(), prev.getDate() + delta * 7)
      );
    }
  };

  const handleGoToday = () => {
    setCursorDate(parseISODate(TODAY_ISO));
    setSelectedDate(TODAY_ISO);
  };

  return (
    <div className="space-y-6">
      {/* Header & View Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-[28px] font-bold tracking-tight text-[#1c1c19] dark:text-[#f3f0ec]">
            Calendario
          </h1>
          <p className="mt-1 text-sm text-[#5b403c] dark:text-[#c7b6b2]">
            {formatMonthYearES(cursorDate.getFullYear(), cursorDate.getMonth())}
            <span aria-hidden="true"> · </span>
            <span className="font-mono-tabular">
              {tasks.filter((t) => t.status !== 'completed').length} tareas activas
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Segmented View Switch */}
          <div
            role="tablist"
            aria-label="Modo de calendario"
            className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#f0ede9] dark:bg-[#201d1a] border border-[#e4beb8]/50 dark:border-[#3e312e]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'month'}
              onClick={() => setViewMode('month')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                viewMode === 'month'
                  ? 'bg-white dark:bg-[#1c1a17] text-[#6e0000] dark:text-[#ffb4a8] shadow-xs'
                  : 'text-[#5b403c] dark:text-[#c7b6b2] hover:text-[#1c1c19]'
              }`}
            >
              Vista mensual
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'week'}
              onClick={() => setViewMode('week')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                viewMode === 'week'
                  ? 'bg-white dark:bg-[#1c1a17] text-[#6e0000] dark:text-[#ffb4a8] shadow-xs'
                  : 'text-[#5b403c] dark:text-[#c7b6b2] hover:text-[#1c1c19]'
              }`}
            >
              Vista semanal
            </button>
          </div>

          {/* Date Navigation */}
          <div className="inline-flex items-center rounded-md border border-[#e4beb8] dark:border-[#3e312e] bg-white dark:bg-[#1c1a17] overflow-hidden">
            <button
              type="button"
              onClick={() => handleStep(-1)}
              aria-label={viewMode === 'month' ? 'Mes anterior' : 'Semana anterior'}
              className="p-2 text-[#5b403c] dark:text-[#c7b6b2] hover:bg-[#f0ede9] dark:hover:bg-[#272320] transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleGoToday}
              className="px-3 py-1.5 text-xs font-medium text-[#1c1c19] dark:text-[#f3f0ec] border-x border-[#e4beb8]/60 dark:border-[#3e312e] hover:bg-[#f0ede9] dark:hover:bg-[#272320] transition-colors whitespace-nowrap"
            >
              Hoy
            </button>
            <button
              type="button"
              onClick={() => handleStep(1)}
              aria-label={viewMode === 'month' ? 'Mes siguiente' : 'Semana siguiente'}
              className="p-2 text-[#5b403c] dark:text-[#c7b6b2] hover:bg-[#f0ede9] dark:hover:bg-[#272320] transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 12-Column Calendar + Day Agenda */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Calendar Grid Area */}
        <div className="lg:col-span-8 bg-white dark:bg-[#1c1a17] border border-[#e4beb8]/80 dark:border-[#3e312e] rounded-lg overflow-hidden">
          {viewMode === 'month' ? (
            <>
              <div className="grid grid-cols-7 border-b border-[#e4beb8]/60 dark:border-[#3e312e] bg-[#f6f3ef] dark:bg-[#191715]">
                {weekdayLabels.map((label) => (
                  <div
                    key={label}
                    className="py-2.5 px-2 text-center text-xs font-semibold text-[#5b403c] dark:text-[#c7b6b2]"
                  >
                    {label}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7 divide-x divide-y divide-[#e4beb8]/40 dark:divide-[#3e312e]">
                {monthDays.map((cell) => {
                  const dayTasks = tasksByDate.get(cell.iso) ?? [];
                  const isToday = cell.iso === TODAY_ISO;
                  const isSelected = cell.iso === selectedDate;

                  return (
                    <button
                      key={cell.iso}
                      type="button"
                      onClick={() => setSelectedDate(cell.iso)}
                      className={`min-h-[96px] sm:min-h-[110px] p-2 text-left flex flex-col transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#6e0000] ${
                        isSelected
                          ? 'bg-[#ffdad4]/25 dark:bg-[#410000]/30'
                          : cell.inCurrentMonth
                          ? 'bg-white dark:bg-[#1c1a17] hover:bg-[#fcf9f5] dark:hover:bg-[#201d1a]'
                          : 'bg-[#f6f3ef]/60 dark:bg-[#141311] text-[#8f706b]'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span
                          className={`font-mono-tabular text-xs w-6 h-6 flex items-center justify-center rounded-[4px] ${
                            isToday
                              ? 'bg-[#6e0000] text-white font-semibold'
                              : isSelected
                              ? 'font-bold text-[#6e0000] dark:text-[#ffb4a8]'
                              : cell.inCurrentMonth
                              ? 'text-[#1c1c19] dark:text-[#f3f0ec]'
                              : 'text-[#8f706b] dark:text-[#9b8480]'
                          }`}
                        >
                          {cell.dayNumber}
                        </span>
                        {dayTasks.length > 0 && (
                          <span className="font-mono-tabular text-[10px] text-[#8f706b] dark:text-[#9b8480]">
                            {dayTasks.length}
                          </span>
                        )}
                      </div>

                      <div className="space-y-1 w-full overflow-hidden">
                        {dayTasks.slice(0, 3).map((t) => (
                          <div
                            key={t.id}
                            className={`text-[11px] leading-tight truncate px-1.5 py-0.5 rounded-[3px] border ${
                              t.status === 'completed'
                                ? 'line-through text-[#8f706b] border-[#e4beb8]/50 bg-[#f6f3ef] dark:bg-[#201d1a] dark:border-[#3e312e]'
                                : t.priority === 'high'
                                ? 'text-[#6e0000] dark:text-[#ffb4a8] border-[#e4beb8] dark:border-[#6e0000]/50 bg-[#ffdad4]/40 dark:bg-[#410000]/40'
                                : 'text-[#1c1c19] dark:text-[#f3f0ec] border-[#e4beb8]/60 dark:border-[#3e312e] bg-[#fcf9f5] dark:bg-[#141311]'
                            }`}
                          >
                            {t.startTime ? `${t.startTime} ` : ''}
                            {t.title}
                          </div>
                        ))}
                        {dayTasks.length > 3 && (
                          <p className="text-[10px] text-[#8f706b] px-1">
                            +{dayTasks.length - 3} más
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            /* Weekly Schedule View */
            <div className="overflow-x-auto">
              <div className="min-w-[680px]">
                {/* Header row */}
                <div className="grid grid-cols-[64px_repeat(7,1fr)] border-b border-[#e4beb8]/60 dark:border-[#3e312e] bg-[#f6f3ef] dark:bg-[#191715]">
                  <div className="py-2.5 px-2 text-[11px] font-medium text-[#8f706b] text-right">
                    Hora
                  </div>
                  {weekDays.map((day) => {
                    const isToday = day.iso === TODAY_ISO;
                    const isSelected = day.iso === selectedDate;
                    return (
                      <button
                        key={day.iso}
                        type="button"
                        onClick={() => setSelectedDate(day.iso)}
                        className={`py-2 px-2 text-center border-l border-[#e4beb8]/40 dark:border-[#3e312e] transition-colors ${
                          isSelected ? 'bg-[#ffdad4]/30 dark:bg-[#410000]/30' : ''
                        }`}
                      >
                        <span className="block text-[11px] text-[#5b403c] dark:text-[#c7b6b2]">
                          {day.label}
                        </span>
                        <span
                          className={`mt-0.5 inline-flex items-center justify-center w-6 h-6 rounded-[4px] font-mono-tabular text-xs ${
                            isToday
                              ? 'bg-[#6e0000] text-white font-semibold'
                              : 'font-semibold text-[#1c1c19] dark:text-[#f3f0ec]'
                          }`}
                        >
                          {day.dayNumber}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Hourly rows */}
                <div className="divide-y divide-[#e4beb8]/40 dark:divide-[#3e312e]">
                  {HOURS.map((hour) => {
                    const hourPrefix = `${String(hour).padStart(2, '0')}:`;
                    return (
                      <div key={hour} className="grid grid-cols-[64px_repeat(7,1fr)] min-h-[56px]">
                        <div className="px-2 py-2 text-right font-mono-tabular text-[11px] text-[#8f706b] dark:text-[#9b8480]">
                          {hourPrefix}00
                        </div>
                        {weekDays.map((day) => {
                          const slotTasks = (tasksByDate.get(day.iso) ?? []).filter((t) =>
                            t.startTime?.startsWith(hourPrefix)
                          );
                          return (
                            <div
                              key={day.iso}
                              onClick={() => {
                                setSelectedDate(day.iso);
                                if (slotTasks.length === 0) {
                                  onOpenNewTaskForSlot(day.iso, `${hourPrefix}00`);
                                }
                              }}
                              className="p-1 border-l border-[#e4beb8]/40 dark:border-[#3e312e] hover:bg-[#fcf9f5] dark:hover:bg-[#201d1a] cursor-pointer space-y-1"
                            >
                              {slotTasks.map((t) => (
                                <div
                                  key={t.id}
                                  className={`px-2 py-1 rounded-[4px] border text-[11px] leading-snug ${
                                    t.status === 'completed'
                                      ? 'line-through text-[#8f706b] bg-[#f6f3ef] dark:bg-[#201d1a] border-[#e4beb8]/50'
                                      : 'text-[#6e0000] dark:text-[#ffb4a8] bg-[#ffdad4]/40 dark:bg-[#410000]/40 border-[#e4beb8] dark:border-[#6e0000]/60'
                                  }`}
                                >
                                  <p className="font-medium truncate">{t.title}</p>
                                  <p className="font-mono-tabular text-[10px] opacity-80">
                                    {t.startTime} · {formatDurationES(t.durationMinutes)}
                                  </p>
                                </div>
                              ))}
                            </div>
                          );
                        })}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Selected Day Agenda */}
        <div className="lg:col-span-4 bg-white dark:bg-[#1c1a17] border border-[#e4beb8]/80 dark:border-[#3e312e] rounded-lg p-5 space-y-4">
          <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#e4beb8]/60 dark:border-[#3e312e]">
            <div>
              <p className="text-[11px] font-medium text-[#8f706b] dark:text-[#9b8480]">
                Agenda del día
              </p>
              <h2 className="mt-0.5 font-display font-semibold text-base text-[#1c1c19] dark:text-[#f3f0ec]">
                {formatLongDateES(selectedDate)}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onOpenNewTaskForSlot(selectedDate, '10:00')}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md bg-[#6e0000] hover:bg-[#990000] text-white transition-colors whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              Programar
            </button>
          </div>

          {selectedDayTasks.length === 0 ? (
            <div className="py-10 text-center">
              <p className="text-sm font-medium text-[#1c1c19] dark:text-[#f3f0ec]">
                Sin bloques programados
              </p>
              <p className="mt-1 text-xs text-[#5b403c] dark:text-[#c7b6b2]">
                Añade una tarea o reserva un bloque de enfoque para esta fecha.
              </p>
              <button
                type="button"
                onClick={() => onOpenNewTaskForSlot(selectedDate, '09:30')}
                className="mt-4 px-3.5 py-2 text-xs font-medium rounded-md border border-[#e4beb8] dark:border-[#3e312e] text-[#6e0000] dark:text-[#ffb4a8] hover:bg-[#f0ede9] dark:hover:bg-[#272320] transition-colors"
              >
                Crear bloque en este día
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#e4beb8]/50 dark:divide-[#3e312e]">
              {selectedDayTasks.map((task) => {
                const isCompleted = task.status === 'completed';
                const range = formatTimeRange(task.startTime, task.durationMinutes);

                return (
                  <li key={task.id} className="py-3.5 first:pt-0 last:pb-0 space-y-2">
                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        onClick={() => onToggleComplete(task.id)}
                        aria-label={
                          isCompleted
                            ? `Reabrir "${task.title}"`
                            : `Completar "${task.title}"`
                        }
                        className={`mt-0.5 w-4 h-4 rounded-[4px] border flex items-center justify-center shrink-0 transition-colors ${
                          isCompleted
                            ? 'bg-[#6e0000] border-[#6e0000] text-white'
                            : 'border-[#8f706b] bg-white dark:bg-[#141311]'
                        }`}
                      >
                        {isCompleted && <Check className="w-3 h-3 stroke-[2.5]" />}
                      </button>

                      <div className="min-w-0 flex-1">
                        <p
                          className={`text-sm font-medium leading-snug ${
                            isCompleted
                              ? 'line-through text-[#8f706b]'
                              : 'text-[#1c1c19] dark:text-[#f3f0ec]'
                          }`}
                        >
                          {task.title}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-x-2 text-xs text-[#5b403c] dark:text-[#c7b6b2]">
                          <span>{task.project}</span>
                          <span aria-hidden="true">·</span>
                          <span>Prioridad {getPriorityLabel(task.priority)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="pl-7 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-mono-tabular text-xs text-[#5b403c] dark:text-[#c7b6b2]">
                        <Clock className="w-3 h-3 text-[#8f706b]" aria-hidden="true" />
                        {range || 'Sin hora asignada'}
                      </span>

                      <input
                        type="date"
                        aria-label={`Reprogramar fecha de ${task.title}`}
                        value={task.dueDate}
                        onChange={(e) => {
                          if (e.target.value) {
                            onUpdateTask(task.id, { dueDate: e.target.value });
                          }
                        }}
                        className="px-2 py-1 text-[11px] font-mono-tabular rounded border border-[#e4beb8]/70 dark:border-[#3e312e] bg-[#fcf9f5] dark:bg-[#141311] text-[#5b403c] dark:text-[#c7b6b2] focus:outline-none focus:border-[#6e0000]"
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};
