import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  Check,
  Clock,
  Plus,
  Search,
  Trash2,
  ArrowUpDown,
} from 'lucide-react';
import {
  PROJECTS,
  ScreenId,
  TaskItem,
  TaskPriority,
  TaskStatus,
  TODAY_ISO,
  WorkspaceSettings,
} from '../types';
import {
  formatDurationES,
  formatLongDateES,
  formatShortDateES,
  formatTimeRange,
  getPriorityLabel,
  getPriorityRank,
  getStatusLabel,
} from '../utils/taskHelpers';

interface TaskManagerScreenProps {
  tasks: TaskItem[];
  settings: WorkspaceSettings;
  selectedProject: string;
  onSelectProject: (project: string) => void;
  onToggleComplete: (id: string) => void;
  onUpdateTask: (id: string, patch: Partial<TaskItem>) => void;
  onDeleteTask: (id: string) => void;
  onQuickAddTask: (title: string) => void;
  onOpenNewTaskModal: () => void;
  onNavigate: (screen: ScreenId) => void;
}

type StatusFilter = 'all' | TaskStatus;
type PriorityFilter = 'all' | TaskPriority;
type SortOption = 'date' | 'priority' | 'title';

export const TaskManagerScreen: React.FC<TaskManagerScreenProps> = ({
  tasks,
  settings,
  selectedProject,
  onSelectProject,
  onToggleComplete,
  onUpdateTask,
  onDeleteTask,
  onQuickAddTask,
  onOpenNewTaskModal,
  onNavigate,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('date');
  const [quickTitle, setQuickTitle] = useState('');
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(tasks[0]?.id ?? null);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState('');
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  // Summary metrics (real live counts)
  const metrics = useMemo(() => {
    const dueToday = tasks.filter((t) => t.dueDate === TODAY_ISO && t.status !== 'completed').length;
    const highPriority = tasks.filter(
      (t) => t.priority === 'high' && t.status !== 'completed'
    ).length;
    const inProgress = tasks.filter((t) => t.status === 'in_progress').length;
    const completed = tasks.filter((t) => t.status === 'completed').length;
    return { dueToday, highPriority, inProgress, completed, total: tasks.length };
  }, [tasks]);

  // Filtered and sorted task list
  const filteredTasks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tasks
      .filter((task) => {
        if (settings.hideCompleted && statusFilter !== 'completed' && task.status === 'completed') {
          return false;
        }
        if (selectedProject !== 'all' && task.project !== selectedProject) return false;
        if (statusFilter !== 'all' && task.status !== statusFilter) return false;
        if (priorityFilter !== 'all' && task.priority !== priorityFilter) return false;
        if (q) {
          const hay = `${task.title} ${task.description} ${task.project}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (a.status === 'completed' && b.status !== 'completed') return 1;
        if (a.status !== 'completed' && b.status === 'completed') return -1;
        if (sortBy === 'priority') {
          const pDiff = getPriorityRank(a.priority) - getPriorityRank(b.priority);
          if (pDiff !== 0) return pDiff;
        }
        if (sortBy === 'title') {
          return a.title.localeCompare(b.title, 'es');
        }
        const dateDiff = a.dueDate.localeCompare(b.dueDate);
        if (dateDiff !== 0) return dateDiff;
        return (a.startTime || '99:99').localeCompare(b.startTime || '99:99');
      });
  }, [tasks, searchQuery, selectedProject, statusFilter, priorityFilter, sortBy, settings.hideCompleted]);

  const selectedTask = useMemo(
    () => tasks.find((t) => t.id === selectedTaskId) ?? filteredTasks[0] ?? null,
    [tasks, selectedTaskId, filteredTasks]
  );

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = quickTitle.trim();
    if (!trimmed) return;
    onQuickAddTask(trimmed);
    setQuickTitle('');
  };

  const handleAddSubtask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTask) return;
    const trimmed = newSubtaskTitle.trim();
    if (!trimmed) return;
    onUpdateTask(selectedTask.id, {
      subtasks: [
        ...selectedTask.subtasks,
        { id: `st-${Date.now()}`, title: trimmed, completed: false },
      ],
    });
    setNewSubtaskTitle('');
  };

  const handleToggleSubtask = (subtaskId: string) => {
    if (!selectedTask) return;
    onUpdateTask(selectedTask.id, {
      subtasks: selectedTask.subtasks.map((st) =>
        st.id === subtaskId ? { ...st, completed: !st.completed } : st
      ),
    });
  };

  const handleRemoveSubtask = (subtaskId: string) => {
    if (!selectedTask) return;
    onUpdateTask(selectedTask.id, {
      subtasks: selectedTask.subtasks.filter((st) => st.id !== subtaskId),
    });
  };

  const handleDeleteRequest = (id: string) => {
    if (!settings.confirmDelete || pendingDeleteId === id) {
      onDeleteTask(id);
      setPendingDeleteId(null);
      if (selectedTaskId === id) {
        setSelectedTaskId(null);
      }
    } else {
      setPendingDeleteId(id);
    }
  };

  const resetFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setPriorityFilter('all');
    onSelectProject('all');
  };

  const isCompact = settings.density === 'compact';

  return (
    <div className="space-y-6">
      {/* Page Title & Today Context */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-[28px] font-bold tracking-tight text-[#1c1c19] dark:text-[#f3f0ec]">
            Gestor de Tareas
          </h1>
          <p className="mt-1 text-sm text-[#5b403c] dark:text-[#c7b6b2]">
            {formatLongDateES(TODAY_ISO)}
            {selectedProject !== 'all' && (
              <>
                <span aria-hidden="true"> · </span>
                <span className="font-medium text-[#6e0000] dark:text-[#ffb4a8]">
                  {selectedProject}
                </span>
              </>
            )}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('calendar')}
          className="self-start sm:self-auto inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium rounded-md border border-[#e4beb8] dark:border-[#3e312e] bg-white dark:bg-[#1c1a17] text-[#5b403c] dark:text-[#c7b6b2] hover:bg-[#f0ede9] dark:hover:bg-[#272320] transition-colors whitespace-nowrap shrink-0"
        >
          <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
          Ver agenda del día
        </button>
      </div>

      {/* 4-column Summary Strip (single flat surface, hairline dividers) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 bg-white dark:bg-[#1c1a17] border border-[#e4beb8]/80 dark:border-[#3e312e] rounded-lg divide-y lg:divide-y-0 lg:divide-x divide-[#e4beb8]/60 dark:divide-[#3e312e]">
        <div className="p-4 sm:px-5">
          <p className="text-xs font-medium text-[#5b403c] dark:text-[#c7b6b2]">Pendientes hoy</p>
          <p className="mt-1 font-display font-bold text-2xl text-[#1c1c19] dark:text-[#f3f0ec] tabular-nums">
            {metrics.dueToday}
          </p>
        </div>
        <div className="p-4 sm:px-5">
          <p className="text-xs font-medium text-[#5b403c] dark:text-[#c7b6b2]">Prioridad alta</p>
          <p className="mt-1 font-display font-bold text-2xl text-[#990000] dark:text-[#ffb4a8] tabular-nums">
            {metrics.highPriority}
          </p>
        </div>
        <div className="p-4 sm:px-5">
          <p className="text-xs font-medium text-[#5b403c] dark:text-[#c7b6b2]">En progreso</p>
          <p className="mt-1 font-display font-bold text-2xl text-[#611a07] dark:text-[#ffb4a1] tabular-nums">
            {metrics.inProgress}
          </p>
        </div>
        <div className="p-4 sm:px-5">
          <p className="text-xs font-medium text-[#5b403c] dark:text-[#c7b6b2]">Completadas</p>
          <p className="mt-1 font-display font-bold text-2xl text-[#1c1c19] dark:text-[#f3f0ec] tabular-nums">
            {metrics.completed}
            <span className="text-sm font-normal text-[#8f706b] dark:text-[#9b8480]">
              {' '}
              / {metrics.total}
            </span>
          </p>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        {/* Segmented status filter tabs */}
        <div
          role="tablist"
          aria-label="Filtrar por estado"
          className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-[#f0ede9] dark:bg-[#201d1a] border border-[#e4beb8]/50 dark:border-[#3e312e] self-start"
        >
          {(
            [
              { id: 'all', label: 'Todas' },
              { id: 'pending', label: 'Pendientes' },
              { id: 'in_progress', label: 'En progreso' },
              { id: 'completed', label: 'Completadas' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={statusFilter === tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                statusFilter === tab.id
                  ? 'bg-white dark:bg-[#1c1a17] text-[#6e0000] dark:text-[#ffb4a8] shadow-xs'
                  : 'text-[#5b403c] dark:text-[#c7b6b2] hover:text-[#1c1c19] dark:hover:text-[#f3f0ec]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search + Priority + Sort controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 sm:flex-initial sm:w-64">
            <Search
              className="w-3.5 h-3.5 text-[#8f706b] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar tareas o proyectos..."
              aria-label="Buscar tareas"
              className="w-full pl-8 pr-3 py-1.5 text-xs rounded-md bg-white dark:bg-[#1c1a17] border border-[#e4beb8] dark:border-[#3e312e] text-[#1c1c19] dark:text-[#f3f0ec] placeholder:text-[#8f706b] focus:outline-none focus:border-[#6e0000] dark:focus:border-[#ffb4a8]"
            />
          </div>

          <select
            aria-label="Filtrar por prioridad"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as PriorityFilter)}
            className="px-3 py-1.5 text-xs rounded-md bg-white dark:bg-[#1c1a17] border border-[#e4beb8] dark:border-[#3e312e] text-[#1c1c19] dark:text-[#f3f0ec] focus:outline-none focus:border-[#6e0000]"
          >
            <option value="all">Prioridad: Todas</option>
            <option value="high">Alta</option>
            <option value="medium">Media</option>
            <option value="low">Baja</option>
          </select>

          <div className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-white dark:bg-[#1c1a17] border border-[#e4beb8] dark:border-[#3e312e]">
            <ArrowUpDown className="w-3.5 h-3.5 text-[#8f706b]" aria-hidden="true" />
            <select
              aria-label="Ordenar tareas"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="text-xs bg-transparent text-[#1c1c19] dark:text-[#f3f0ec] focus:outline-none"
            >
              <option value="date">Orden: Fecha</option>
              <option value="priority">Orden: Prioridad</option>
              <option value="title">Orden: Título</option>
            </select>
          </div>
        </div>
      </div>

      {/* 12-Column Main Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Task List + Quick Inline Add */}
        <div className="lg:col-span-7 xl:col-span-8 bg-white dark:bg-[#1c1a17] border border-[#e4beb8]/80 dark:border-[#3e312e] rounded-lg overflow-hidden">
          {/* Quick Inline Add Bar */}
          <form
            onSubmit={handleQuickSubmit}
            className="flex items-center gap-2 px-4 py-3 border-b border-[#e4beb8]/60 dark:border-[#3e312e] bg-[#f6f3ef]/60 dark:bg-[#191715]"
          >
            <Plus className="w-4 h-4 text-[#6e0000] dark:text-[#ffb4a8] shrink-0" aria-hidden="true" />
            <input
              type="text"
              value={quickTitle}
              onChange={(e) => setQuickTitle(e.target.value)}
              placeholder="Añadir tarea rápida para hoy y pulsar Enter..."
              aria-label="Añadir tarea rápida"
              className="flex-1 text-sm bg-transparent text-[#1c1c19] dark:text-[#f3f0ec] placeholder:text-[#8f706b] focus:outline-none"
            />
            {quickTitle.trim() && (
              <button
                type="submit"
                className="px-3 py-1 text-xs font-medium rounded-md bg-[#6e0000] hover:bg-[#990000] text-white transition-colors whitespace-nowrap shrink-0"
              >
                Añadir
              </button>
            )}
          </form>

          {/* Task Rows */}
          {filteredTasks.length === 0 ? (
            <div className="px-6 py-14 text-center">
              <p className="font-display font-semibold text-base text-[#1c1c19] dark:text-[#f3f0ec]">
                No hay tareas que coincidan con los filtros actuales
              </p>
              <p className="mt-1.5 text-xs text-[#5b403c] dark:text-[#c7b6b2] max-w-md mx-auto">
                Ajusta los criterios de búsqueda o crea una nueva tarea para comenzar tu jornada.
              </p>
              <div className="mt-5 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-3.5 py-2 text-xs font-medium rounded-md border border-[#e4beb8] dark:border-[#3e312e] text-[#5b403c] dark:text-[#c7b6b2] hover:bg-[#f0ede9] dark:hover:bg-[#272320] transition-colors"
                >
                  Limpiar filtros
                </button>
                <button
                  type="button"
                  onClick={onOpenNewTaskModal}
                  className="px-3.5 py-2 text-xs font-medium rounded-md bg-[#6e0000] hover:bg-[#990000] text-white transition-colors"
                >
                  Nueva tarea
                </button>
              </div>
            </div>
          ) : (
            <ul className="divide-y divide-[#e4beb8]/50 dark:divide-[#3e312e]" role="list">
              {filteredTasks.map((task) => {
                const isCompleted = task.status === 'completed';
                const isSelected = selectedTask?.id === task.id;
                const doneSubtasks = task.subtasks.filter((s) => s.completed).length;

                return (
                  <li
                    key={task.id}
                    className={`group flex items-start gap-3.5 px-4 transition-colors ${
                      isCompact ? 'py-2.5' : 'py-3.5'
                    } ${
                      isSelected
                        ? 'bg-[#ffdad4]/25 dark:bg-[#410000]/25'
                        : 'hover:bg-[#f6f3ef]/70 dark:hover:bg-[#201d1a]'
                    }`}
                  >
                    {/* Precise square checkbox */}
                    <button
                      type="button"
                      onClick={() => onToggleComplete(task.id)}
                      aria-label={
                        isCompleted
                          ? `Marcar "${task.title}" como pendiente`
                          : `Completar "${task.title}"`
                      }
                      className={`mt-0.5 w-5 h-5 rounded-[4px] border flex items-center justify-center shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6e0000] ${
                        isCompleted
                          ? 'bg-[#6e0000] border-[#6e0000] text-white dark:bg-[#990000] dark:border-[#990000]'
                          : 'border-[#8f706b] dark:border-[#9b8480] bg-white dark:bg-[#141311] hover:border-[#6e0000]'
                      }`}
                    >
                      {isCompleted && <Check className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />}
                    </button>

                    {/* Clickable task content */}
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedTaskId(task.id);
                        setPendingDeleteId(null);
                      }}
                      className="flex-1 min-w-0 text-left focus:outline-none"
                    >
                      <div className="flex items-baseline justify-between gap-3">
                        <p
                          className={`text-sm font-medium leading-snug truncate ${
                            isCompleted
                              ? 'line-through text-[#8f706b] dark:text-[#9b8480]'
                              : 'text-[#1c1c19] dark:text-[#f3f0ec]'
                          }`}
                        >
                          {task.title}
                        </p>
                      </div>

                      {/* Clean unboxed metadata with typographic separators */}
                      <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#5b403c] dark:text-[#c7b6b2]">
                        <span>{task.project}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">{formatShortDateES(task.dueDate)}</span>
                        {task.startTime && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-tabular">
                              {task.startTime} ({formatDurationES(task.durationMinutes)})
                            </span>
                          </>
                        )}
                        <span aria-hidden="true">·</span>
                        <span
                          className={`inline-flex items-center gap-1 font-medium ${
                            task.priority === 'high'
                              ? 'text-[#990000] dark:text-[#ffb4a8]'
                              : task.priority === 'medium'
                              ? 'text-[#611a07] dark:text-[#ffb4a1]'
                              : 'text-[#5b403c] dark:text-[#c7b6b2]'
                          }`}
                        >
                          {task.priority === 'high' && (
                            <AlertCircle className="w-3 h-3 shrink-0" aria-hidden="true" />
                          )}
                          Prioridad {getPriorityLabel(task.priority)}
                        </span>
                        {task.status === 'in_progress' && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-medium text-[#6e0000] dark:text-[#ffb4a8]">
                              {getStatusLabel(task.status)}
                            </span>
                          </>
                        )}
                        {task.subtasks.length > 0 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono-tabular">
                              {doneSubtasks}/{task.subtasks.length} subtareas
                            </span>
                          </>
                        )}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Right Column: Task Inspector */}
        <div className="lg:col-span-5 xl:col-span-4 bg-white dark:bg-[#1c1a17] border border-[#e4beb8]/80 dark:border-[#3e312e] rounded-lg p-5">
          {selectedTask ? (
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#e4beb8]/60 dark:border-[#3e312e]">
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-medium text-[#8f706b] dark:text-[#9b8480]">
                    Detalle de tarea
                  </p>
                  <input
                    type="text"
                    aria-label="Editar título de tarea"
                    value={selectedTask.title}
                    onChange={(e) => onUpdateTask(selectedTask.id, { title: e.target.value })}
                    className="mt-1 w-full font-display font-semibold text-base text-[#1c1c19] dark:text-[#f3f0ec] bg-transparent border-b border-transparent hover:border-[#e4beb8] focus:border-[#6e0000] focus:outline-none pb-0.5"
                  />
                </div>
                {pendingDeleteId === selectedTask.id ? (
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleDeleteRequest(selectedTask.id)}
                      className="px-2.5 py-1 text-xs font-medium rounded-md bg-[#ba1a1a] text-white hover:bg-[#93000a] transition-colors"
                    >
                      Confirmar
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingDeleteId(null)}
                      className="px-2 py-1 text-xs rounded-md text-[#5b403c] dark:text-[#c7b6b2] hover:bg-[#f0ede9] dark:hover:bg-[#272320]"
                    >
                      No
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleDeleteRequest(selectedTask.id)}
                    aria-label="Eliminar tarea"
                    className="p-2 rounded-md text-[#8f706b] hover:text-[#ba1a1a] hover:bg-[#ffdad6]/50 dark:hover:bg-[#410000]/40 transition-colors shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Editable properties grid */}
              <div className="grid grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[11px] font-medium text-[#8f706b] dark:text-[#9b8480] mb-1">
                    Estado
                  </label>
                  <select
                    value={selectedTask.status}
                    onChange={(e) =>
                      onUpdateTask(selectedTask.id, { status: e.target.value as TaskStatus })
                    }
                    className="w-full px-2.5 py-1.5 text-xs rounded-md bg-[#fcf9f5] dark:bg-[#141311] border border-[#e4beb8] dark:border-[#3e312e] text-[#1c1c19] dark:text-[#f3f0ec] focus:outline-none focus:border-[#6e0000]"
                  >
                    <option value="pending">Pendiente</option>
                    <option value="in_progress">En progreso</option>
                    <option value="completed">Completada</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-[#8f706b] dark:text-[#9b8480] mb-1">
                    Prioridad
                  </label>
                  <select
                    value={selectedTask.priority}
                    onChange={(e) =>
                      onUpdateTask(selectedTask.id, { priority: e.target.value as TaskPriority })
                    }
                    className="w-full px-2.5 py-1.5 text-xs rounded-md bg-[#fcf9f5] dark:bg-[#141311] border border-[#e4beb8] dark:border-[#3e312e] text-[#1c1c19] dark:text-[#f3f0ec] focus:outline-none focus:border-[#6e0000]"
                  >
                    <option value="high">Alta</option>
                    <option value="medium">Media</option>
                    <option value="low">Baja</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-[#8f706b] dark:text-[#9b8480] mb-1">
                    Proyecto
                  </label>
                  <select
                    value={selectedTask.project}
                    onChange={(e) => onUpdateTask(selectedTask.id, { project: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs rounded-md bg-[#fcf9f5] dark:bg-[#141311] border border-[#e4beb8] dark:border-[#3e312e] text-[#1c1c19] dark:text-[#f3f0ec] focus:outline-none focus:border-[#6e0000]"
                  >
                    {PROJECTS.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-[#8f706b] dark:text-[#9b8480] mb-1">
                    Fecha límite
                  </label>
                  <input
                    type="date"
                    value={selectedTask.dueDate}
                    onChange={(e) => onUpdateTask(selectedTask.id, { dueDate: e.target.value })}
                    className="w-full px-2.5 py-1.5 text-xs font-mono-tabular rounded-md bg-[#fcf9f5] dark:bg-[#141311] border border-[#e4beb8] dark:border-[#3e312e] text-[#1c1c19] dark:text-[#f3f0ec] focus:outline-none focus:border-[#6e0000]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-[#8f706b] dark:text-[#9b8480] mb-1">
                    Hora bloque
                  </label>
                  <input
                    type="time"
                    value={selectedTask.startTime || ''}
                    onChange={(e) =>
                      onUpdateTask(selectedTask.id, { startTime: e.target.value || undefined })
                    }
                    className="w-full px-2.5 py-1.5 text-xs font-mono-tabular rounded-md bg-[#fcf9f5] dark:bg-[#141311] border border-[#e4beb8] dark:border-[#3e312e] text-[#1c1c19] dark:text-[#f3f0ec] focus:outline-none focus:border-[#6e0000]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-[#8f706b] dark:text-[#9b8480] mb-1">
                    Duración
                  </label>
                  <select
                    value={selectedTask.durationMinutes}
                    onChange={(e) =>
                      onUpdateTask(selectedTask.id, { durationMinutes: Number(e.target.value) })
                    }
                    className="w-full px-2.5 py-1.5 text-xs font-mono-tabular rounded-md bg-[#fcf9f5] dark:bg-[#141311] border border-[#e4beb8] dark:border-[#3e312e] text-[#1c1c19] dark:text-[#f3f0ec] focus:outline-none focus:border-[#6e0000]"
                  >
                    <option value={15}>15 min</option>
                    <option value={30}>30 min</option>
                    <option value={45}>45 min</option>
                    <option value={60}>1 hora</option>
                    <option value={90}>1 h 30 min</option>
                    <option value={120}>2 horas</option>
                  </select>
                </div>
              </div>

              {selectedTask.startTime && (
                <div className="flex items-center gap-2 text-xs text-[#5b403c] dark:text-[#c7b6b2]">
                  <Clock className="w-3.5 h-3.5 text-[#8f706b]" aria-hidden="true" />
                  <span className="font-mono-tabular">
                    Bloque programado: {formatTimeRange(selectedTask.startTime, selectedTask.durationMinutes)}
                  </span>
                </div>
              )}

              {/* Notes */}
              <div>
                <label className="block text-[11px] font-medium text-[#8f706b] dark:text-[#9b8480] mb-1.5">
                  Notas
                </label>
                <textarea
                  rows={3}
                  value={selectedTask.description}
                  onChange={(e) => onUpdateTask(selectedTask.id, { description: e.target.value })}
                  placeholder="Añadir notas, contexto o criterios de cierre..."
                  className="w-full px-3 py-2 text-xs leading-relaxed rounded-md bg-[#fcf9f5] dark:bg-[#141311] border border-[#e4beb8] dark:border-[#3e312e] text-[#1c1c19] dark:text-[#f3f0ec] placeholder:text-[#8f706b] focus:outline-none focus:border-[#6e0000]"
                />
              </div>

              {/* Subtasks */}
              <div className="pt-3 border-t border-[#e4beb8]/60 dark:border-[#3e312e]">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-semibold text-[#1c1c19] dark:text-[#f3f0ec]">
                    Subtareas
                  </p>
                  <span className="font-mono-tabular text-[11px] text-[#8f706b] dark:text-[#9b8480]">
                    {selectedTask.subtasks.filter((s) => s.completed).length}/{selectedTask.subtasks.length}
                  </span>
                </div>

                {selectedTask.subtasks.length > 0 && (
                  <ul className="space-y-1.5 mb-3">
                    {selectedTask.subtasks.map((st) => (
                      <li key={st.id} className="flex items-center justify-between gap-2 text-xs">
                        <button
                          type="button"
                          onClick={() => handleToggleSubtask(st.id)}
                          className="flex items-center gap-2 min-w-0 flex-1 text-left py-1"
                        >
                          <span
                            className={`w-4 h-4 rounded-[3px] border flex items-center justify-center shrink-0 ${
                              st.completed
                                ? 'bg-[#6e0000] border-[#6e0000] text-white'
                                : 'border-[#8f706b] bg-white dark:bg-[#141311]'
                            }`}
                          >
                            {st.completed && <Check className="w-2.5 h-2.5 stroke-[2.5]" />}
                          </span>
                          <span
                            className={`truncate ${
                              st.completed
                                ? 'line-through text-[#8f706b]'
                                : 'text-[#1c1c19] dark:text-[#f3f0ec]'
                            }`}
                          >
                            {st.title}
                          </span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleRemoveSubtask(st.id)}
                          aria-label={`Quitar subtarea ${st.title}`}
                          className="text-[#8f706b] hover:text-[#ba1a1a] px-1 text-xs"
                        >
                          ×
                        </button>
                      </li>
                    ))}
                  </ul>
                )}

                <form onSubmit={handleAddSubtask} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newSubtaskTitle}
                    onChange={(e) => setNewSubtaskTitle(e.target.value)}
                    placeholder="Añadir paso..."
                    className="flex-1 px-2.5 py-1.5 text-xs rounded-md bg-[#fcf9f5] dark:bg-[#141311] border border-[#e4beb8] dark:border-[#3e312e] text-[#1c1c19] dark:text-[#f3f0ec] placeholder:text-[#8f706b] focus:outline-none focus:border-[#6e0000]"
                  />
                  <button
                    type="submit"
                    className="px-2.5 py-1.5 text-xs font-medium rounded-md border border-[#e4beb8] dark:border-[#3e312e] text-[#5b403c] dark:text-[#c7b6b2] hover:bg-[#f0ede9] dark:hover:bg-[#272320]"
                  >
                    Añadir
                  </button>
                </form>
              </div>
            </div>
          ) : (
            <div className="py-10 text-center">
              <p className="text-sm font-medium text-[#1c1c19] dark:text-[#f3f0ec]">
                Selecciona una tarea
              </p>
              <p className="mt-1 text-xs text-[#5b403c] dark:text-[#c7b6b2]">
                Haz clic en cualquier elemento de la lista para ver sus notas, bloque horario y subtareas.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
