import React, { useState } from 'react';
import { Check, Download, RotateCcw, Trash2 } from 'lucide-react';
import { TaskItem, WorkspaceSettings } from '../types';
import { USER_AVATAR_URL } from '../data/initialData';

interface SettingsScreenProps {
  settings: WorkspaceSettings;
  onUpdateSettings: (patch: Partial<WorkspaceSettings>) => void;
  tasks: TaskItem[];
  onClearCompleted: () => void;
  onResetWorkspace: () => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  settings,
  onUpdateSettings,
  tasks,
  onClearCompleted,
  onResetWorkspace,
}) => {
  const [avatarError, setAvatarError] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const completedCount = tasks.filter((t) => t.status === 'completed').length;

  const notifySaved = () => {
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2200);
  };

  const handleFieldChange = (patch: Partial<WorkspaceSettings>) => {
    onUpdateSettings(patch);
    notifySaved();
  };

  const handleExportJSON = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      workspace: 'TaskFlow Pro',
      settings,
      tasks,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'taskflow-pro-respaldo.json';
    link.click();
    URL.revokeObjectURL(url);
  };

  const initials = settings.userName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  return (
    <div className="max-w-4xl space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl sm:text-[28px] font-bold tracking-tight text-[#1c1c19] dark:text-[#f3f0ec]">
            Ajustes
          </h1>
          <p className="mt-1 text-sm text-[#5b403c] dark:text-[#c7b6b2]">
            Configura tu perfil, apariencia del espacio de trabajo y reglas de agenda.
          </p>
        </div>

        {savedNotice && (
          <div
            role="status"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-md bg-[#ffdad4]/60 dark:bg-[#410000]/70 text-[#6e0000] dark:text-[#ffb4a8] border border-[#e4beb8] dark:border-[#6e0000]/60 self-start sm:self-auto"
          >
            <Check className="w-3.5 h-3.5" aria-hidden="true" />
            Preferencias guardadas
          </div>
        )}
      </div>

      {/* Section 1: Profile */}
      <section className="bg-white dark:bg-[#1c1a17] border border-[#e4beb8]/80 dark:border-[#3e312e] rounded-lg p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center gap-4 pb-5 border-b border-[#e4beb8]/60 dark:border-[#3e312e]">
          {!avatarError ? (
            <img
              src={USER_AVATAR_URL}
              alt={settings.userName}
              referrerPolicy="no-referrer"
              onError={() => setAvatarError(true)}
              className="w-16 h-16 rounded-lg object-cover border border-[#e4beb8] dark:border-[#3e312e] shrink-0"
            />
          ) : (
            <div className="w-16 h-16 rounded-lg bg-[#6e0000] text-white flex items-center justify-center font-display font-bold text-lg shrink-0">
              {initials || 'EN'}
            </div>
          )}
          <div>
            <h2 className="font-display font-semibold text-base text-[#1c1c19] dark:text-[#f3f0ec]">
              Perfil del espacio de trabajo
            </h2>
            <p className="mt-0.5 text-xs text-[#5b403c] dark:text-[#c7b6b2]">
              Esta información identifica tus asignaciones y resúmenes diarios.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="settings-name"
              className="block text-xs font-medium text-[#5b403c] dark:text-[#c7b6b2] mb-1.5"
            >
              Nombre completo
            </label>
            <input
              id="settings-name"
              type="text"
              value={settings.userName}
              onChange={(e) => handleFieldChange({ userName: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-md bg-[#fcf9f5] dark:bg-[#141311] border border-[#e4beb8] dark:border-[#3e312e] text-[#1c1c19] dark:text-[#f3f0ec] focus:outline-none focus:border-[#6e0000]"
            />
          </div>

          <div>
            <label
              htmlFor="settings-role"
              className="block text-xs font-medium text-[#5b403c] dark:text-[#c7b6b2] mb-1.5"
            >
              Cargo o rol
            </label>
            <input
              id="settings-role"
              type="text"
              value={settings.userRole}
              onChange={(e) => handleFieldChange({ userRole: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-md bg-[#fcf9f5] dark:bg-[#141311] border border-[#e4beb8] dark:border-[#3e312e] text-[#1c1c19] dark:text-[#f3f0ec] focus:outline-none focus:border-[#6e0000]"
            />
          </div>

          <div>
            <label
              htmlFor="settings-email"
              className="block text-xs font-medium text-[#5b403c] dark:text-[#c7b6b2] mb-1.5"
            >
              Correo electrónico
            </label>
            <input
              id="settings-email"
              type="email"
              value={settings.userEmail}
              onChange={(e) => handleFieldChange({ userEmail: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-md bg-[#fcf9f5] dark:bg-[#141311] border border-[#e4beb8] dark:border-[#3e312e] text-[#1c1c19] dark:text-[#f3f0ec] focus:outline-none focus:border-[#6e0000]"
            />
          </div>

          <div>
            <label
              htmlFor="settings-tz"
              className="block text-xs font-medium text-[#5b403c] dark:text-[#c7b6b2] mb-1.5"
            >
              Zona horaria
            </label>
            <select
              id="settings-tz"
              value={settings.timezone}
              onChange={(e) => handleFieldChange({ timezone: e.target.value })}
              className="w-full px-3 py-2 text-sm rounded-md bg-[#fcf9f5] dark:bg-[#141311] border border-[#e4beb8] dark:border-[#3e312e] text-[#1c1c19] dark:text-[#f3f0ec] focus:outline-none focus:border-[#6e0000]"
            >
              <option value="Europe/Madrid (UTC+1)">Europe/Madrid (UTC+1)</option>
              <option value="Atlantic/Canary (UTC+0)">Atlantic/Canary (UTC+0)</option>
              <option value="America/Mexico_City (UTC-6)">America/Mexico_City (UTC-6)</option>
              <option value="America/Bogota (UTC-5)">America/Bogota (UTC-5)</option>
              <option value="America/Argentina/Buenos_Aires (UTC-3)">
                America/Argentina/Buenos_Aires (UTC-3)
              </option>
            </select>
          </div>
        </div>
      </section>

      {/* Section 2: Appearance & Calendar Structure */}
      <section className="bg-white dark:bg-[#1c1a17] border border-[#e4beb8]/80 dark:border-[#3e312e] rounded-lg p-6 space-y-5">
        <div className="pb-4 border-b border-[#e4beb8]/60 dark:border-[#3e312e]">
          <h2 className="font-display font-semibold text-base text-[#1c1c19] dark:text-[#f3f0ec]">
            Apariencia y formato de agenda
          </h2>
          <p className="mt-0.5 text-xs text-[#5b403c] dark:text-[#c7b6b2]">
            Personaliza el tema visual, la densidad de filas y el inicio de la semana.
          </p>
        </div>

        <div className="divide-y divide-[#e4beb8]/50 dark:divide-[#3e312e]">
          {/* Theme */}
          <div className="py-4 first:pt-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-[#1c1c19] dark:text-[#f3f0ec]">
                Tema de interfaz
              </p>
              <p className="text-xs text-[#5b403c] dark:text-[#c7b6b2]">
                Alterna entre marfil cálido de alta legibilidad y modo oscuro.
              </p>
            </div>
            <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#f0ede9] dark:bg-[#201d1a] border border-[#e4beb8]/50 dark:border-[#3e312e] self-start sm:self-auto">
              <button
                type="button"
                onClick={() => handleFieldChange({ theme: 'light' })}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  settings.theme === 'light'
                    ? 'bg-white text-[#6e0000] shadow-xs'
                    : 'text-[#5b403c] dark:text-[#c7b6b2]'
                }`}
              >
                Claro (Marfil)
              </button>
              <button
                type="button"
                onClick={() => handleFieldChange({ theme: 'dark' })}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  settings.theme === 'dark'
                    ? 'bg-[#1c1a17] text-[#ffb4a8] shadow-xs'
                    : 'text-[#5b403c] dark:text-[#c7b6b2]'
                }`}
              >
                Oscuro (Grafito)
              </button>
            </div>
          </div>

          {/* Density */}
          <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-[#1c1c19] dark:text-[#f3f0ec]">
                Densidad de lista
              </p>
              <p className="text-xs text-[#5b403c] dark:text-[#c7b6b2]">
                Controla el espaciado vertical de las filas en el Gestor de Tareas.
              </p>
            </div>
            <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#f0ede9] dark:bg-[#201d1a] border border-[#e4beb8]/50 dark:border-[#3e312e] self-start sm:self-auto">
              <button
                type="button"
                onClick={() => handleFieldChange({ density: 'comfortable' })}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  settings.density === 'comfortable'
                    ? 'bg-white dark:bg-[#1c1a17] text-[#6e0000] dark:text-[#ffb4a8] shadow-xs'
                    : 'text-[#5b403c] dark:text-[#c7b6b2]'
                }`}
              >
                Cómoda
              </button>
              <button
                type="button"
                onClick={() => handleFieldChange({ density: 'compact' })}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  settings.density === 'compact'
                    ? 'bg-white dark:bg-[#1c1a17] text-[#6e0000] dark:text-[#ffb4a8] shadow-xs'
                    : 'text-[#5b403c] dark:text-[#c7b6b2]'
                }`}
              >
                Compacta
              </button>
            </div>
          </div>

          {/* Week Starts On */}
          <div className="py-4 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-sm font-medium text-[#1c1c19] dark:text-[#f3f0ec]">
                Primer día de la semana
              </p>
              <p className="text-xs text-[#5b403c] dark:text-[#c7b6b2]">
                Aplica inmediatamente a la cuadrícula mensual y semanal de Calendario.
              </p>
            </div>
            <div className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#f0ede9] dark:bg-[#201d1a] border border-[#e4beb8]/50 dark:border-[#3e312e] self-start sm:self-auto">
              <button
                type="button"
                onClick={() => handleFieldChange({ weekStartsOn: 'monday' })}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  settings.weekStartsOn === 'monday'
                    ? 'bg-white dark:bg-[#1c1a17] text-[#6e0000] dark:text-[#ffb4a8] shadow-xs'
                    : 'text-[#5b403c] dark:text-[#c7b6b2]'
                }`}
              >
                Lunes
              </button>
              <button
                type="button"
                onClick={() => handleFieldChange({ weekStartsOn: 'sunday' })}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  settings.weekStartsOn === 'sunday'
                    ? 'bg-white dark:bg-[#1c1a17] text-[#6e0000] dark:text-[#ffb4a8] shadow-xs'
                    : 'text-[#5b403c] dark:text-[#c7b6b2]'
                }`}
              >
                Domingo
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Workflow Rules */}
      <section className="bg-white dark:bg-[#1c1a17] border border-[#e4beb8]/80 dark:border-[#3e312e] rounded-lg p-6 space-y-5">
        <div className="pb-4 border-b border-[#e4beb8]/60 dark:border-[#3e312e]">
          <h2 className="font-display font-semibold text-base text-[#1c1c19] dark:text-[#f3f0ec]">
            Flujo de trabajo y recordatorios
          </h2>
        </div>

        <div className="divide-y divide-[#e4beb8]/50 dark:divide-[#3e312e]">
          {[
            {
              key: 'dailyDigest' as const,
              title: 'Resumen matutino de prioridades',
              desc: 'Destaca al inicio de la jornada las tareas con vencimiento hoy.',
            },
            {
              key: 'hideCompleted' as const,
              title: 'Ocultar tareas completadas en vista general',
              desc: 'Mantiene el foco en pendientes activas (visibles en pestaña Completadas).',
            },
            {
              key: 'confirmDelete' as const,
              title: 'Confirmación en dos pasos al eliminar',
              desc: 'Evita borrados accidentales desde el panel de detalle.',
            },
          ].map((item) => {
            const active = settings[item.key];
            return (
              <div
                key={item.key}
                className="py-4 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
              >
                <div>
                  <p className="text-sm font-medium text-[#1c1c19] dark:text-[#f3f0ec]">
                    {item.title}
                  </p>
                  <p className="text-xs text-[#5b403c] dark:text-[#c7b6b2]">{item.desc}</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={active}
                  onClick={() => handleFieldChange({ [item.key]: !active })}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6e0000] ${
                    active
                      ? 'bg-[#6e0000] border-[#6e0000] dark:bg-[#990000] dark:border-[#990000]'
                      : 'bg-[#e5e2de] dark:bg-[#302b27] border-[#e4beb8] dark:border-[#3e312e]'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition duration-150 ${
                      active ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 4: Data Management */}
      <section className="bg-white dark:bg-[#1c1a17] border border-[#e4beb8]/80 dark:border-[#3e312e] rounded-lg p-6 space-y-4">
        <div className="pb-4 border-b border-[#e4beb8]/60 dark:border-[#3e312e]">
          <h2 className="font-display font-semibold text-base text-[#1c1c19] dark:text-[#f3f0ec]">
            Datos del espacio de trabajo
          </h2>
          <p className="mt-0.5 text-xs text-[#5b403c] dark:text-[#c7b6b2]">
            Exporta tus tareas en formato JSON o restablece la demostración inicial.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleExportJSON}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-md border border-[#e4beb8] dark:border-[#3e312e] bg-[#fcf9f5] dark:bg-[#141311] text-[#1c1c19] dark:text-[#f3f0ec] hover:bg-[#f0ede9] dark:hover:bg-[#272320] transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            Exportar respaldo JSON
          </button>

          <button
            type="button"
            disabled={completedCount === 0}
            onClick={() => {
              onClearCompleted();
              notifySaved();
            }}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-md border border-[#e4beb8] dark:border-[#3e312e] text-[#5b403c] dark:text-[#c7b6b2] hover:bg-[#f0ede9] dark:hover:bg-[#272320] disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            Limpiar completadas ({completedCount})
          </button>

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-md border border-[#e4beb8] dark:border-[#3e312e] text-[#ba1a1a] dark:text-[#ff8a80] hover:bg-[#ffdad6]/40 dark:hover:bg-[#410000]/40 transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              Restaurar datos iniciales
            </button>
          ) : (
            <div className="inline-flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onResetWorkspace();
                  setConfirmReset(false);
                  notifySaved();
                }}
                className="px-3.5 py-2 text-xs font-medium rounded-md bg-[#ba1a1a] text-white hover:bg-[#93000a] transition-colors whitespace-nowrap"
              >
                Confirmar restauración
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-2 text-xs rounded-md text-[#5b403c] dark:text-[#c7b6b2] hover:bg-[#f0ede9] dark:hover:bg-[#272320]"
              >
                Cancelar
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
