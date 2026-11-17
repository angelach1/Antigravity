import {isPlatformBrowser} from '@angular/common';
import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  PLATFORM_ID,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import {FormControl, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {MatIconModule} from '@angular/material/icon';
import {animate} from 'motion';
import {NavigationState} from '../state/navigation';
import {TaskStore} from '../state/task-store';

@Component({
  selector: 'app-settings-screen',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, MatIconModule],
  template: `
    <div #settingsRoot class="space-y-8">
      <!-- Header -->
      <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p class="text-xs font-medium text-on-surface-variant">
            Configuración de perfil, apariencia y flujo diario
          </p>
          <h1 class="mt-1 text-2xl font-bold tracking-tight text-on-surface sm:text-[28px]">
            Ajustes
          </h1>
        </div>

        <button
          type="button"
          (click)="backToDashboard()"
          class="inline-flex items-center gap-1.5 rounded-lg border border-border-subtle bg-surface-lowest px-3.5 py-2 text-xs font-medium text-on-surface transition-colors hover:bg-surface-container whitespace-nowrap shrink-0"
        >
          <mat-icon class="text-[17px]!">arrow_back</mat-icon>
          Volver al gestor
        </button>
      </div>

      @if (savedBanner()) {
        <div
          role="status"
          class="flex items-center gap-2.5 rounded-xl border border-border-subtle bg-primary-fixed px-4 py-3 text-sm font-medium text-on-primary-fixed"
        >
          <mat-icon class="text-[18px]!">check_circle</mat-icon>
          Preferencias guardadas correctamente.
        </div>
      }

      <!-- Section 1: Perfil Profesional -->
      <section
        aria-labelledby="perfil-heading"
        class="rounded-xl border border-border-subtle bg-surface-lowest p-6"
      >
        <div class="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div class="max-w-sm">
            <h2 id="perfil-heading" class="text-base font-semibold text-on-surface">
              Perfil profesional
            </h2>
            <p class="mt-1 text-xs leading-relaxed text-on-surface-variant">
              Tu nombre e iniciales aparecen en la cabecera del espacio de trabajo y en las asignaciones de equipo.
            </p>
          </div>

          <form
            [formGroup]="profileForm"
            (ngSubmit)="saveProfile()"
            class="w-full max-w-xl space-y-4"
          >
            <div class="flex items-center gap-4 pb-2">
              <div
                class="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-sm font-semibold text-on-primary shrink-0"
              >
                {{ store.profileInitials() }}
              </div>
              <div>
                <p class="text-sm font-semibold text-on-surface">
                  {{ store.settings().fullName }}
                </p>
                <p class="text-xs text-on-surface-variant">
                  {{ store.settings().role }} · {{ store.settings().email }}
                </p>
              </div>
            </div>

            <div class="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label for="profile-name" class="mb-1.5 block text-xs font-medium text-on-surface">
                  Nombre completo
                </label>
                <input
                  id="profile-name"
                  type="text"
                  formControlName="fullName"
                  class="w-full rounded-lg border border-border-subtle bg-surface px-3.5 py-2 text-sm text-on-surface focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label for="profile-role" class="mb-1.5 block text-xs font-medium text-on-surface">
                  Cargo o función
                </label>
                <input
                  id="profile-role"
                  type="text"
                  formControlName="role"
                  class="w-full rounded-lg border border-border-subtle bg-surface px-3.5 py-2 text-sm text-on-surface focus:border-primary focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label for="profile-email" class="mb-1.5 block text-xs font-medium text-on-surface">
                Correo electrónico
              </label>
              <input
                id="profile-email"
                type="email"
                formControlName="email"
                class="w-full rounded-lg border border-border-subtle bg-surface px-3.5 py-2 text-sm text-on-surface focus:border-primary focus:outline-none"
              />
            </div>

            <div class="flex justify-end pt-2">
              <button
                type="submit"
                class="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-medium text-on-primary transition-colors hover:bg-primary-container"
              >
                <mat-icon class="text-[18px]!">save</mat-icon>
                Guardar perfil
              </button>
            </div>
          </form>
        </div>
      </section>

      <!-- Section 2: Apariencia y Espacio de Trabajo -->
      <section
        aria-labelledby="workspace-heading"
        class="rounded-xl border border-border-subtle bg-surface-lowest p-6"
      >
        <div class="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div class="max-w-sm">
            <h2 id="workspace-heading" class="text-base font-semibold text-on-surface">
              Apariencia y densidad
            </h2>
            <p class="mt-1 text-xs leading-relaxed text-on-surface-variant">
              Personaliza el contraste visual, el inicio de semana en el calendario y el espaciado de las listas.
            </p>
          </div>

          <div class="w-full max-w-xl divide-y divide-border-subtle">
            <!-- Theme -->
            <div class="flex flex-col gap-3 pb-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p class="text-sm font-medium text-on-surface">Tema de color</p>
                <p class="text-xs text-on-surface-variant">
                  Alterna entre superficie cálida diurna y modo oscuro.
                </p>
              </div>
              <div class="flex items-center gap-1 rounded-lg bg-surface-container p-1 self-start sm:self-auto">
                <button
                  type="button"
                  (click)="setTheme('light')"
                  [class.bg-surface-lowest]="store.settings().theme === 'light'"
                  [class.text-on-surface]="store.settings().theme === 'light'"
                  class="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-on-surface-variant transition-colors whitespace-nowrap"
                >
                  <mat-icon class="text-[15px]!">light_mode</mat-icon>
                  Claro cálido
                </button>
                <button
                  type="button"
                  (click)="setTheme('dark')"
                  [class.bg-surface-lowest]="store.settings().theme === 'dark'"
                  [class.text-on-surface]="store.settings().theme === 'dark'"
                  class="inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium text-on-surface-variant transition-colors whitespace-nowrap"
                >
                  <mat-icon class="text-[15px]!">dark_mode</mat-icon>
                  Oscuro
                </button>
              </div>
            </div>

            <!-- Density -->
            <div class="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p class="text-sm font-medium text-on-surface">Densidad de filas</p>
                <p class="text-xs text-on-surface-variant">
                  Controla la altura vertical de cada elemento en el Gestor de Tareas.
                </p>
              </div>
              <div class="flex items-center gap-1 rounded-lg bg-surface-container p-1 self-start sm:self-auto">
                <button
                  type="button"
                  (click)="setDensity('comfortable')"
                  [class.bg-surface-lowest]="store.settings().density === 'comfortable'"
                  [class.text-on-surface]="store.settings().density === 'comfortable'"
                  class="rounded-md px-3 py-1.5 text-xs font-medium text-on-surface-variant transition-colors whitespace-nowrap"
                >
                  Estándar
                </button>
                <button
                  type="button"
                  (click)="setDensity('compact')"
                  [class.bg-surface-lowest]="store.settings().density === 'compact'"
                  [class.text-on-surface]="store.settings().density === 'compact'"
                  class="rounded-md px-3 py-1.5 text-xs font-medium text-on-surface-variant transition-colors whitespace-nowrap"
                >
                  Compacta
                </button>
              </div>
            </div>

            <!-- Week starts on -->
            <div class="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p class="text-sm font-medium text-on-surface">Inicio de semana</p>
                <p class="text-xs text-on-surface-variant">
                  Primera columna visible en las vistas mensual y semanal.
                </p>
              </div>
              <div class="flex items-center gap-1 rounded-lg bg-surface-container p-1 self-start sm:self-auto">
                <button
                  type="button"
                  (click)="setWeekStart('monday')"
                  [class.bg-surface-lowest]="store.settings().weekStartsOn === 'monday'"
                  [class.text-on-surface]="store.settings().weekStartsOn === 'monday'"
                  class="rounded-md px-3 py-1.5 text-xs font-medium text-on-surface-variant transition-colors whitespace-nowrap"
                >
                  Lunes
                </button>
                <button
                  type="button"
                  (click)="setWeekStart('sunday')"
                  [class.bg-surface-lowest]="store.settings().weekStartsOn === 'sunday'"
                  [class.text-on-surface]="store.settings().weekStartsOn === 'sunday'"
                  class="rounded-md px-3 py-1.5 text-xs font-medium text-on-surface-variant transition-colors whitespace-nowrap"
                >
                  Domingo
                </button>
              </div>
            </div>

            <!-- Show completed toggle -->
            <div class="flex items-center justify-between gap-4 pt-4">
              <div>
                <p class="text-sm font-medium text-on-surface">Mostrar tareas completadas</p>
                <p class="text-xs text-on-surface-variant">
                  Incluir tareas finalizadas dentro de la vista general «Todas».
                </p>
              </div>
              <button
                type="button"
                role="switch"
                [attr.aria-checked]="store.settings().showCompleted"
                (click)="toggleSetting('showCompleted')"
                [class.bg-primary]="store.settings().showCompleted"
                [class.bg-surface-container-highest]="!store.settings().showCompleted"
                class="relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <span
                  [class.translate-x-5]="store.settings().showCompleted"
                  [class.translate-x-1]="!store.settings().showCompleted"
                  class="inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform"
                ></span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- Section 3: Notificaciones y Datos -->
      <section
        aria-labelledby="data-heading"
        class="rounded-xl border border-border-subtle bg-surface-lowest p-6"
      >
        <div class="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
          <div class="max-w-sm">
            <h2 id="data-heading" class="text-base font-semibold text-on-surface">
              Recordatorios y respaldo
            </h2>
            <p class="mt-1 text-xs leading-relaxed text-on-surface-variant">
              Configura avisos de vencimiento, exporta tus tareas en formato JSON o restablece el entorno.
            </p>
          </div>

          <div class="w-full max-w-xl divide-y divide-border-subtle">
            <div class="flex items-center justify-between gap-4 pb-4">
              <div>
                <p class="text-sm font-medium text-on-surface">Recordatorios de fecha límite</p>
                <p class="text-xs text-on-surface-variant">
                  Destacar entregas programadas para el día actual.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                [attr.aria-checked]="store.settings().dueReminders"
                (click)="toggleSetting('dueReminders')"
                [class.bg-primary]="store.settings().dueReminders"
                [class.bg-surface-container-highest]="!store.settings().dueReminders"
                class="relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors"
              >
                <span
                  [class.translate-x-5]="store.settings().dueReminders"
                  [class.translate-x-1]="!store.settings().dueReminders"
                  class="inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform"
                ></span>
              </button>
            </div>

            <div class="flex flex-wrap items-center justify-between gap-3 pt-4">
              <div>
                <p class="text-sm font-medium text-on-surface">Gestión de datos locales</p>
                <p class="text-xs text-on-surface-variant">
                  Descarga una copia completa o vuelve al conjunto inicial de demostración.
                </p>
              </div>

              <div class="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  (click)="exportTasksJson()"
                  class="inline-flex items-center gap-1.5 rounded-lg border border-border-subtle px-3.5 py-2 text-xs font-medium text-on-surface hover:bg-surface-container whitespace-nowrap"
                >
                  <mat-icon class="text-[16px]!">download</mat-icon>
                  Exportar JSON
                </button>

                @if (!confirmReset()) {
                  <button
                    type="button"
                    (click)="confirmReset.set(true)"
                    class="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium text-error hover:bg-error-container whitespace-nowrap"
                  >
                    <mat-icon class="text-[16px]!">restore</mat-icon>
                    Restablecer datos
                  </button>
                } @else {
                  <button
                    type="button"
                    (click)="executeReset()"
                    class="inline-flex items-center gap-1.5 rounded-lg bg-error px-3.5 py-2 text-xs font-medium text-white hover:opacity-90 whitespace-nowrap"
                  >
                    <mat-icon class="text-[16px]!">warning</mat-icon>
                    Confirmar restablecimiento
                  </button>
                  <button
                    type="button"
                    (click)="confirmReset.set(false)"
                    class="rounded-lg border border-border-subtle px-3 py-2 text-xs font-medium text-on-surface-variant hover:bg-surface-container"
                  >
                    Cancelar
                  </button>
                }
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  `,
})
export class SettingsScreen implements AfterViewInit {
  readonly store = inject(TaskStore);
  private readonly nav = inject(NavigationState);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly settingsRoot = viewChild<ElementRef<HTMLElement>>('settingsRoot');

  readonly savedBanner = signal(false);
  readonly confirmReset = signal(false);

  readonly profileForm = new FormGroup({
    fullName: new FormControl(this.store.settings().fullName, {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2)],
    }),
    role: new FormControl(this.store.settings().role, {
      nonNullable: true,
      validators: [Validators.required],
    }),
    email: new FormControl(this.store.settings().email, {
      nonNullable: true,
      validators: [Validators.required, Validators.email],
    }),
  });

  ngAfterViewInit(): void {
    const transition = this.nav.consumeTransition();
    if (transition !== 'push' || !isPlatformBrowser(this.platformId)) {
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const el = this.settingsRoot()?.nativeElement;
    if (el && !prefersReduced) {
      animate(
        el,
        {opacity: [0.35, 1], x: [40, 0]},
        {duration: 0.24, ease: [0.16, 1, 0.3, 1]},
      );
    }
  }

  backToDashboard(): void {
    this.nav.navigate('/dashboard', 'none');
  }

  saveProfile(): void {
    if (this.profileForm.invalid) {
      this.profileForm.markAllAsTouched();
      return;
    }
    this.store.updateSettings(this.profileForm.getRawValue());
    this.showSaved();
  }

  setTheme(theme: 'light' | 'dark'): void {
    this.store.updateSettings({theme});
    this.showSaved();
  }

  setDensity(density: 'compact' | 'comfortable'): void {
    this.store.updateSettings({density});
    this.showSaved();
  }

  setWeekStart(weekStartsOn: 'monday' | 'sunday'): void {
    this.store.updateSettings({weekStartsOn});
    this.showSaved();
  }

  toggleSetting(key: 'showCompleted' | 'dueReminders'): void {
    const current = this.store.settings()[key];
    this.store.updateSettings({[key]: !current});
    this.showSaved();
  }

  exportTasksJson(): void {
    if (!isPlatformBrowser(this.platformId)) return;
    const payload = JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        tasks: this.store.tasks(),
        settings: this.store.settings(),
      },
      null,
      2,
    );
    const blob = new Blob([payload], {type: 'application/json'});
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'taskflow-pro-respaldo.json';
    anchor.click();
    URL.revokeObjectURL(url);
  }

  executeReset(): void {
    this.store.resetDemoData();
    const s = this.store.settings();
    this.profileForm.reset({
      fullName: s.fullName,
      role: s.role,
      email: s.email,
    });
    this.confirmReset.set(false);
    this.showSaved();
  }

  private showSaved(): void {
    this.savedBanner.set(true);
    setTimeout(() => {
      this.savedBanner.set(false);
    }, 2400);
  }
}
