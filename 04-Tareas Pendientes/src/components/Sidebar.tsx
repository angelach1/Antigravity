import React, { useState } from 'react';
import { CalendarDays, LayoutGrid, Settings, Folder, X } from 'lucide-react';
import { PROJECTS, ScreenId, TaskItem, WorkspaceSettings } from '../types';
import { USER_AVATAR_URL } from '../data/initialData';

interface SidebarProps {
  activeScreen: ScreenId;
  onNavigate: (screen: ScreenId) => void;
  selectedProject: string;
  onSelectProject: (project: string) => void;
  tasks: TaskItem[];
  settings: WorkspaceSettings;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeScreen,
  onNavigate,
  selectedProject,
  onSelectProject,
  tasks,
  settings,
  mobileOpen,
  onCloseMobile,
}) => {
  const [avatarError, setAvatarError] = useState(false);

  const activeTasksCount = tasks.filter((t) => t.status !== 'completed').length;

  const getProjectCount = (project: string) =>
    tasks.filter((t) => t.project === project && t.status !== 'completed').length;

  const initials = settings.userName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, screen: ScreenId) => {
    e.preventDefault();
    onNavigate(screen);
    onCloseMobile();
  };

  const handleProjectClick = (project: string) => {
    onSelectProject(project);
    if (activeScreen !== 'dashboard') {
      onNavigate('dashboard');
    }
    onCloseMobile();
  };

  const navLinkClass = (isActive: boolean) =>
    `flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors duration-150 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6e0000] dark:focus-visible:ring-[#ffb4a8] ${
      isActive
        ? 'bg-[#ffdad4]/70 dark:bg-[#410000]/70 text-[#6e0000] dark:text-[#ffb4a8] font-semibold'
        : 'text-[#5b403c] dark:text-[#c7b6b2] hover:bg-[#ebe8e4] dark:hover:bg-[#272320] hover:text-[#1c1c19] dark:hover:text-[#f3f0ec]'
    }`;

  const sidebarContent = (
    <div className="flex flex-col h-full bg-[#f6f3ef] dark:bg-[#191715] border-r border-[#e4beb8]/70 dark:border-[#3e312e] text-[#1c1c19] dark:text-[#f3f0ec]">
      {/* Brand header */}
      <div className="h-16 px-5 flex items-center justify-between border-b border-[#e4beb8]/60 dark:border-[#3e312e]">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            aria-hidden="true"
            className="w-7 h-7 rounded-[4px] bg-[#6e0000] dark:bg-[#990000] text-white flex items-center justify-center font-display font-bold text-xs tracking-tight shrink-0"
          >
            TF
          </div>
          <span className="font-display font-bold text-base tracking-tight text-[#1c1c19] dark:text-[#f3f0ec] whitespace-nowrap truncate">
            TaskFlow Pro
          </span>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Cerrar menú lateral"
          className="lg:hidden p-2 rounded-md text-[#5b403c] dark:text-[#c7b6b2] hover:bg-[#ebe8e4] dark:hover:bg-[#272320]"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Primary navigation — exact <aside>//<a> structure for prototype flow */}
      <div className="px-3 pt-5 pb-4">
        <p className="px-3 mb-2 text-[11px] font-medium text-[#8f706b] dark:text-[#9b8480]">
          Espacio de trabajo
        </p>
        <nav aria-label="Navegación principal" className="flex flex-col gap-1">
          <a
            href="#dashboard"
            data-path="dashboard"
            onClick={(e) => handleNavClick(e, 'dashboard')}
            className={navLinkClass(activeScreen === 'dashboard')}
            aria-current={activeScreen === 'dashboard' ? 'page' : undefined}
          >
            <LayoutGrid className="w-4 h-4 shrink-0" aria-hidden="true" />
            Panel
          </a>
          <a
            href="#calendar"
            data-path="calendar"
            onClick={(e) => handleNavClick(e, 'calendar')}
            className={navLinkClass(activeScreen === 'calendar')}
            aria-current={activeScreen === 'calendar' ? 'page' : undefined}
          >
            <CalendarDays className="w-4 h-4 shrink-0" aria-hidden="true" />
            Calendario
          </a>
          <a
            href="#settings"
            data-path="settings"
            onClick={(e) => handleNavClick(e, 'settings')}
            className={navLinkClass(activeScreen === 'settings')}
            aria-current={activeScreen === 'settings' ? 'page' : undefined}
          >
            <Settings className="w-4 h-4 shrink-0" aria-hidden="true" />
            Ajustes
          </a>
        </nav>
      </div>

      {/* Projects quick filter */}
      <div className="px-3 py-4 border-t border-[#e4beb8]/60 dark:border-[#3e312e] flex-1 overflow-y-auto">
        <p className="px-3 mb-2 text-[11px] font-medium text-[#8f706b] dark:text-[#9b8480]">
          Proyectos activos
        </p>
        <div className="flex flex-col gap-0.5">
          <button
            type="button"
            onClick={() => handleProjectClick('all')}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-xs transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6e0000] ${
              selectedProject === 'all' && activeScreen === 'dashboard'
                ? 'bg-[#ebe8e4] dark:bg-[#272320] text-[#1c1c19] dark:text-[#f3f0ec] font-semibold'
                : 'text-[#5b403c] dark:text-[#c7b6b2] hover:bg-[#ebe8e4]/70 dark:hover:bg-[#272320]/70'
            }`}
          >
            <span className="flex items-center gap-2.5 truncate">
              <Folder className="w-3.5 h-3.5 shrink-0 text-[#8f706b]" aria-hidden="true" />
              <span className="truncate">Todos los proyectos</span>
            </span>
            <span className="font-mono-tabular text-[11px] text-[#8f706b] dark:text-[#9b8480] shrink-0 ml-2">
              {activeTasksCount}
            </span>
          </button>

          {PROJECTS.map((project) => {
            const count = getProjectCount(project);
            const isSelected = selectedProject === project && activeScreen === 'dashboard';
            return (
              <button
                key={project}
                type="button"
                onClick={() => handleProjectClick(project)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-md text-xs transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6e0000] ${
                  isSelected
                    ? 'bg-[#ebe8e4] dark:bg-[#272320] text-[#1c1c19] dark:text-[#f3f0ec] font-semibold'
                    : 'text-[#5b403c] dark:text-[#c7b6b2] hover:bg-[#ebe8e4]/70 dark:hover:bg-[#272320]/70'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <Folder className="w-3.5 h-3.5 shrink-0 text-[#8f706b]" aria-hidden="true" />
                  <span className="truncate">{project}</span>
                </span>
                <span className="font-mono-tabular text-[11px] text-[#8f706b] dark:text-[#9b8480] shrink-0 ml-2">
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* User profile footer */}
      <div className="p-3 border-t border-[#e4beb8]/60 dark:border-[#3e312e]">
        <button
          type="button"
          onClick={() => {
            onNavigate('settings');
            onCloseMobile();
          }}
          className="w-full flex items-center gap-3 p-2 rounded-md hover:bg-[#ebe8e4] dark:hover:bg-[#272320] transition-colors text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6e0000]"
        >
          {!avatarError ? (
            <img
              src={USER_AVATAR_URL}
              alt={settings.userName}
              referrerPolicy="no-referrer"
              onError={() => setAvatarError(true)}
              className="w-9 h-9 rounded-md object-cover border border-[#e4beb8] dark:border-[#3e312e] shrink-0"
            />
          ) : (
            <div className="w-9 h-9 rounded-md bg-[#6e0000] text-white flex items-center justify-center font-display font-semibold text-xs shrink-0">
              {initials || 'EN'}
            </div>
          )}
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-[#1c1c19] dark:text-[#f3f0ec] truncate">
              {settings.userName}
            </p>
            <p className="text-[11px] text-[#5b403c] dark:text-[#c7b6b2] truncate">
              {settings.userRole}
            </p>
          </div>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop persistent <aside> */}
      <aside className="hidden lg:block w-[260px] shrink-0 h-screen sticky top-0">
        {sidebarContent}
      </aside>

      {/* Mobile drawer <aside> */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[268px] max-w-[85vw] h-full shadow-xl">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
};
