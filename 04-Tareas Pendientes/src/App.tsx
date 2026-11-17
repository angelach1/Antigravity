/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { Menu, Plus } from 'lucide-react';
import { Sidebar } from './components/Sidebar';
import { TaskManagerScreen } from './components/TaskManagerScreen';
import { CalendarScreen } from './components/CalendarScreen';
import { SettingsScreen } from './components/SettingsScreen';
import { TaskModal } from './components/TaskModal';
import { DEFAULT_SETTINGS, INITIAL_TASKS } from './data/initialData';
import { PROJECTS, ScreenId, TaskItem, TODAY_ISO, WorkspaceSettings } from './types';

const TASKS_STORAGE_KEY = 'taskflow_pro_tasks_v1';
const SETTINGS_STORAGE_KEY = 'taskflow_pro_settings_v1';

const SCREEN_BREADCRUMBS: Record<ScreenId, string> = {
  dashboard: 'Gestor de Tareas',
  calendar: 'Calendario',
  settings: 'Ajustes',
};

export default function App() {
  // Initial Screen is strictly Gestor de Tareas ('dashboard')
  const [activeScreen, setActiveScreen] = useState<ScreenId>('dashboard');
  const [selectedProject, setSelectedProject] = useState<string>('all');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [tasks, setTasks] = useState<TaskItem[]>(() => {
    try {
      const saved = localStorage.getItem(TASKS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Fallback to initial seeded tasks
    }
    return INITIAL_TASKS;
  });

  const [settings, setSettings] = useState<WorkspaceSettings>(() => {
    try {
      const saved = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (saved) {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
      }
    } catch {
      // Fallback to default settings
    }
    return DEFAULT_SETTINGS;
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [modalDefaultDate, setModalDefaultDate] = useState<string | undefined>(undefined);
  const [modalDefaultTime, setModalDefaultTime] = useState<string | undefined>(undefined);

  useEffect(() => {
    try {
      localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // Ignore storage quota errors
    }
  }, [tasks]);

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors
    }
  }, [settings]);

  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.theme]);

  const handleToggleComplete = (id: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === id
          ? { ...t, status: t.status === 'completed' ? 'pending' : 'completed' }
          : t
      )
    );
  };

  const handleUpdateTask = (id: string, patch: Partial<TaskItem>) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  };

  const handleDeleteTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const handleQuickAddTask = (title: string) => {
    const newTask: TaskItem = {
      id: `tsk-${Date.now()}`,
      title,
      description: '',
      project: selectedProject !== 'all' ? selectedProject : PROJECTS[0],
      priority: 'medium',
      status: 'pending',
      dueDate: TODAY_ISO,
      durationMinutes: 30,
      assignee: settings.userName,
      subtasks: [],
      createdAt: new Date().toISOString(),
    };
    setTasks((prev) => [newTask, ...prev]);
  };

  const handleCreateTask = (taskData: Omit<TaskItem, 'id' | 'createdAt' | 'subtasks'>) => {
    const newTask: TaskItem = {
      ...taskData,
      id: `tsk-${Date.now()}`,
      subtasks: [],
      createdAt: new Date().toISOString(),
    };
    setTasks((prev) => [newTask, ...prev]);
  };

  const handleOpenNewTaskModal = (date?: string, time?: string) => {
    setModalDefaultDate(date);
    setModalDefaultTime(time);
    setModalOpen(true);
  };

  const handleUpdateSettings = (patch: Partial<WorkspaceSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const handleClearCompleted = () => {
    setTasks((prev) => prev.filter((t) => t.status !== 'completed'));
  };

  const handleResetWorkspace = () => {
    setTasks(INITIAL_TASKS);
    setSettings(DEFAULT_SETTINGS);
    setSelectedProject('all');
  };

  return (
    <div className="min-h-screen flex bg-[#fcf9f5] dark:bg-[#141311] text-[#1c1c19] dark:text-[#f3f0ec]">
      <Sidebar
        activeScreen={activeScreen}
        onNavigate={setActiveScreen}
        selectedProject={selectedProject}
        onSelectProject={setSelectedProject}
        tasks={tasks}
        settings={settings}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Workspace Header */}
        <header className="h-16 px-4 sm:px-8 border-b border-[#e4beb8]/70 dark:border-[#3e312e] bg-[#fcf9f5]/95 dark:bg-[#141311]/95 sticky top-0 z-30 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Abrir menú de navegación"
              className="lg:hidden p-2 -ml-2 rounded-md text-[#5b403c] dark:text-[#c7b6b2] hover:bg-[#ebe8e4] dark:hover:bg-[#272320]"
            >
              <Menu className="w-5 h-5" />
            </button>

            <nav aria-label="Ruta actual" className="flex items-center gap-2 text-xs truncate">
              <span className="text-[#8f706b] dark:text-[#9b8480] whitespace-nowrap">
                Espacio de trabajo
              </span>
              <span aria-hidden="true" className="text-[#8f706b] dark:text-[#9b8480]">
                /
              </span>
              <span className="font-medium text-[#1c1c19] dark:text-[#f3f0ec] whitespace-nowrap">
                {SCREEN_BREADCRUMBS[activeScreen]}
              </span>
            </nav>
          </div>

          <button
            type="button"
            onClick={() => handleOpenNewTaskModal()}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-md bg-[#6e0000] hover:bg-[#990000] text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6e0000] focus-visible:ring-offset-2"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            Nueva tarea
          </button>
        </header>

        {/* Active Screen Viewport — instant ("none") transition */}
        <main className="flex-1 px-4 sm:px-8 py-6 max-w-[1440px] w-full mx-auto">
          {activeScreen === 'dashboard' && (
            <TaskManagerScreen
              tasks={tasks}
              settings={settings}
              selectedProject={selectedProject}
              onSelectProject={setSelectedProject}
              onToggleComplete={handleToggleComplete}
              onUpdateTask={handleUpdateTask}
              onDeleteTask={handleDeleteTask}
              onQuickAddTask={handleQuickAddTask}
              onOpenNewTaskModal={() => handleOpenNewTaskModal()}
              onNavigate={setActiveScreen}
            />
          )}

          {activeScreen === 'calendar' && (
            <CalendarScreen
              tasks={tasks}
              settings={settings}
              onToggleComplete={handleToggleComplete}
              onUpdateTask={handleUpdateTask}
              onOpenNewTaskForSlot={(date, time) => handleOpenNewTaskModal(date, time)}
            />
          )}

          {activeScreen === 'settings' && (
            <SettingsScreen
              settings={settings}
              onUpdateSettings={handleUpdateSettings}
              tasks={tasks}
              onClearCompleted={handleClearCompleted}
              onResetWorkspace={handleResetWorkspace}
            />
          )}
        </main>
      </div>

      <TaskModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleCreateTask}
        defaultDate={modalDefaultDate}
        defaultTime={modalDefaultTime}
        defaultProject={selectedProject}
        assigneeName={settings.userName}
      />
    </div>
  );
}
