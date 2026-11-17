import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { PROJECTS, TaskItem, TaskPriority, TaskStatus, TODAY_ISO } from '../types';

interface TaskModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (taskData: Omit<TaskItem, 'id' | 'createdAt' | 'subtasks'>) => void;
  defaultDate?: string;
  defaultTime?: string;
  defaultProject?: string;
  assigneeName: string;
}

export const TaskModal: React.FC<TaskModalProps> = ({
  isOpen,
  onClose,
  onSave,
  defaultDate,
  defaultTime,
  defaultProject,
  assigneeName,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [project, setProject] = useState<string>(
    defaultProject && defaultProject !== 'all' ? defaultProject : PROJECTS[0]
  );
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [status, setStatus] = useState<TaskStatus>('pending');
  const [dueDate, setDueDate] = useState(defaultDate || TODAY_ISO);
  const [startTime, setStartTime] = useState(defaultTime || '10:00');
  const [durationMinutes, setDurationMinutes] = useState(45);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setTitle('');
      setDescription('');
      setProject(defaultProject && defaultProject !== 'all' ? defaultProject : PROJECTS[0]);
      setPriority('medium');
      setStatus('pending');
      setDueDate(defaultDate || TODAY_ISO);
      setStartTime(defaultTime || '10:00');
      setDurationMinutes(45);
      setError('');
    }
  }, [isOpen, defaultDate, defaultTime, defaultProject]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError('El título de la tarea es obligatorio.');
      return;
    }
    onSave({
      title: trimmed,
      description: description.trim(),
      project,
      priority,
      status,
      dueDate,
      startTime: startTime || undefined,
      durationMinutes,
      assignee: assigneeName,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-task-title"
    >
      <div className="w-full max-w-lg rounded-lg bg-white dark:bg-[#1c1a17] border border-[#e4beb8] dark:border-[#3e312e] shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#e4beb8]/70 dark:border-[#3e312e] bg-[#f6f3ef] dark:bg-[#191715]">
          <h2
            id="modal-task-title"
            className="font-display font-semibold text-base text-[#1c1c19] dark:text-[#f3f0ec]"
          >
            Nueva tarea
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar ventana"
            className="p-1.5 rounded-md text-[#5b403c] dark:text-[#c7b6b2] hover:bg-[#ebe8e4] dark:hover:bg-[#272320] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6e0000]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label
              htmlFor="task-title-input"
              className="block text-xs font-medium text-[#5b403c] dark:text-[#c7b6b2] mb-1.5"
            >
              Título de la tarea
            </label>
            <input
              id="task-title-input"
              type="text"
              autoFocus
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError('');
              }}
              placeholder="Ej. Cerrar presupuesto de diseño Q1"
              className="w-full px-3 py-2 text-sm rounded-md bg-[#fcf9f5] dark:bg-[#141311] border border-[#e4beb8] dark:border-[#3e312e] text-[#1c1c19] dark:text-[#f3f0ec] placeholder:text-[#8f706b] focus:outline-none focus:border-[#6e0000] dark:focus:border-[#ffb4a8]"
            />
            {error && <p className="mt-1 text-xs text-[#ba1a1a] dark:text-[#ff8a80]">{error}</p>}
          </div>

          <div>
            <label
              htmlFor="task-desc-input"
              className="block text-xs font-medium text-[#5b403c] dark:text-[#c7b6b2] mb-1.5"
            >
              Notas o contexto
            </label>
            <textarea
              id="task-desc-input"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detalles, entregables o enlaces relevantes..."
              className="w-full px-3 py-2 text-sm rounded-md bg-[#fcf9f5] dark:bg-[#141311] border border-[#e4beb8] dark:border-[#3e312e] text-[#1c1c19] dark:text-[#f3f0ec] placeholder:text-[#8f706b] focus:outline-none focus:border-[#6e0000] dark:focus:border-[#ffb4a8]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="task-project-select"
                className="block text-xs font-medium text-[#5b403c] dark:text-[#c7b6b2] mb-1.5"
              >
                Proyecto
              </label>
              <select
                id="task-project-select"
                value={project}
                onChange={(e) => setProject(e.target.value)}
                className="w-full px-3 py-2 text-sm rounded-md bg-[#fcf9f5] dark:bg-[#141311] border border-[#e4beb8] dark:border-[#3e312e] text-[#1c1c19] dark:text-[#f3f0ec] focus:outline-none focus:border-[#6e0000]"
              >
                {PROJECTS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="task-priority-select"
                className="block text-xs font-medium text-[#5b403c] dark:text-[#c7b6b2] mb-1.5"
              >
                Prioridad
              </label>
              <select
                id="task-priority-select"
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="w-full px-3 py-2 text-sm rounded-md bg-[#fcf9f5] dark:bg-[#141311] border border-[#e4beb8] dark:border-[#3e312e] text-[#1c1c19] dark:text-[#f3f0ec] focus:outline-none focus:border-[#6e0000]"
              >
                <option value="high">Alta</option>
                <option value="medium">Media</option>
                <option value="low">Baja</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="task-date-input"
                className="block text-xs font-medium text-[#5b403c] dark:text-[#c7b6b2] mb-1.5"
              >
                Fecha límite
              </label>
              <input
                id="task-date-input"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono-tabular rounded-md bg-[#fcf9f5] dark:bg-[#141311] border border-[#e4beb8] dark:border-[#3e312e] text-[#1c1c19] dark:text-[#f3f0ec] focus:outline-none focus:border-[#6e0000]"
              />
            </div>

            <div>
              <label
                htmlFor="task-time-input"
                className="block text-xs font-medium text-[#5b403c] dark:text-[#c7b6b2] mb-1.5"
              >
                Hora bloque
              </label>
              <input
                id="task-time-input"
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full px-3 py-2 text-sm font-mono-tabular rounded-md bg-[#fcf9f5] dark:bg-[#141311] border border-[#e4beb8] dark:border-[#3e312e] text-[#1c1c19] dark:text-[#f3f0ec] focus:outline-none focus:border-[#6e0000]"
              />
            </div>

            <div>
              <label
                htmlFor="task-duration-select"
                className="block text-xs font-medium text-[#5b403c] dark:text-[#c7b6b2] mb-1.5"
              >
                Duración
              </label>
              <select
                id="task-duration-select"
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm font-mono-tabular rounded-md bg-[#fcf9f5] dark:bg-[#141311] border border-[#e4beb8] dark:border-[#3e312e] text-[#1c1c19] dark:text-[#f3f0ec] focus:outline-none focus:border-[#6e0000]"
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

          <div className="pt-3 flex items-center justify-end gap-3 border-t border-[#e4beb8]/60 dark:border-[#3e312e]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium rounded-md border border-[#e4beb8] dark:border-[#3e312e] text-[#5b403c] dark:text-[#c7b6b2] hover:bg-[#f0ede9] dark:hover:bg-[#272320] transition-colors whitespace-nowrap"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium rounded-md bg-[#6e0000] hover:bg-[#990000] text-white transition-colors whitespace-nowrap"
            >
              Guardar tarea
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
