import {ChangeDetectionStrategy, Component, computed, inject, signal} from '@angular/core';
import {MatIconModule} from '@angular/material/icon';
import {NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet} from '@angular/router';
import {toSignal} from '@angular/core/rxjs-interop';
import {filter, map, startWith} from 'rxjs';
import {TaskProject} from '../models/task.model';
import {NavigationState} from '../state/navigation';
import {TaskStore} from '../state/task-store';

@Component({
  selector: 'app-shell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, MatIconModule],
  template: `
    <div class="flex min-h-screen bg-surface text-on-surface">
      <!-- Mobile Backdrop -->
      @if (mobileMenuOpen()) {
        <button
          type="button"
          (click)="mobileMenuOpen.set(false)"
          aria-label="Cerrar menú lateral"
          class="fixed inset-0 z-30 bg-black/40 lg:hidden cursor-default"
        ></button>
      }

      <!-- Sidebar Navigation (<aside>) -->
      <aside
        [class.translate-x-0]="mobileMenuOpen()"
        [class.-translate-x-full]="!mobileMenuOpen()"
        class="fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-border-subtle bg-surface-low transition-transform duration-200 lg:static lg:translate-x-0 shrink-0"
      >
        <!-- Brand Header -->
        <div class="flex h-16 items-center justify-between border-b border-border-subtle px-5">
          <a
            routerLink="/dashboard"
            (click)="onSidebarNavigate('dashboard')"
            class="flex items-center gap-2.5 text-on-surface focus-visible:outline-2 focus-visible:outline-primary"
          >
            <span
              class="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-on-primary"
              aria-hidden="true"
            >
              <mat-icon class="text-[18px]!">bolt</mat-icon>
            </span>
            <span class="font-display text-base font-bold tracking-tight whitespace-nowrap">
              TaskFlow Pro
            </span>
          </a>

          <button
            type="button"
            (click)="mobileMenuOpen.set(false)"
            aria-label="Cerrar menú lateral"
            class="inline-flex h-8 w-8 items-center justify-center rounded-lg text-on-surface-variant hover:bg-surface-container lg:hidden"
          >
            <mat-icon class="text-[20px]!">close</mat-icon>
          </button>
        </div>

        <!-- Primary Navigation Links -->
        <div class="flex-1 overflow-y-auto px-3 py-5">
          <p class="mb-2 px-3 text-[11px] font-semibold tracking-wider text-outline uppercase">
            Espacio de trabajo
          </p>
          <nav aria-label="Navegación principal" class="space-y-1">
            <a
              data-path="dashboard"
              routerLink="/dashboard"
              routerLinkActive="bg-primary-fixed text-on-primary-fixed font-semibold"
              (click)="onSidebarNavigate('dashboard')"
              class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-on-surface-variant transition-colors hover:bg-surface-container hover:text-on-surface focus-visible:outline-2 focus-visible:outline-primary whitespace-nowrap"
            >
              <mat-icon class="text-[20px]! shrink-0">check_box</mat-icon>
              <span>Gestor de Tareas</span>
              <span class="ml-auto font-mono text-xs tabular-nums opacity-80">
                {{ store.pendingTodayCount() }}
              </span>
            </a>

            <a
              data-path="calendar"
              routerLink="/calendar"
              routerLinkActive="bg-primary-fixed text-on-primary-fixed font-semibold"
              (click)="onSidebarNavigate('calendar')"
              class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-on-surface-variant transition-colors hover:bg-surface-container hover:text-on-surface focus-visible:outline-2 focus-visible:outline-primary whitespace-nowrap"
            >
              <mat-icon class="text-[20px]! shrink-0">calendar_month</mat-icon>
              <span>Calendario</span>
            </a>

            <a
              data-path="settings"
              routerLink="/settings"
              routerLinkActive="bg-primary-fixed text-on-primary-fixed font-semibold"
              (click)="onSidebarNavigate('settings')"
              class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-on-surface-variant transition-colors hover:bg-surface-container hover:text-on-surface focus-visible:outline-2 focus-visible:outline-primary whitespace-nowrap"
            >
              <mat-icon class="text-[20px]! shrink-0">tune</mat-icon>
              <span>Ajustes</span>
            </a>
          </nav>

          <!-- Project Quick Filter Shortcuts -->
          <div class="mt-8 border-t border-border-subtle pt-5">
            <p class="mb-2 px-3 text-[11px] font-semibold tracking-wider text-outline uppercase">
              Áreas activas
            </p>
            <div class="space-y-1">
              @for (proj of projectList; track proj) {
                <button
                  type="button"
                  (click)="selectProject(proj)"
                  [class.bg-surface-container]="store.activeProjectFilter() === proj"
                  [class.text-on-surface]="store.activeProjectFilter() === proj"
                  [class.font-medium]="store.activeProjectFilter() === proj"
                  class="flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm text-on-surface-variant transition-colors hover:bg-surface-container hover:text-on-surface whitespace-nowrap"
                >
                  <span class="flex items-center gap-2.5 truncate">
                    <mat-icon class="text-[17px]! text-outline shrink-0">folder_open</mat-icon>
                    <span class="truncate">{{ proj }}</span>
                  </span>
                  <span class="font-mono text-xs tabular-nums text-outline">
                    {{ projectCount(proj) }}
                  </span>
                </button>
              }
            </div>
          </div>
        </div>

        <!-- Sidebar Progress Footer -->
        <div class="border-t border-border-subtle p-4">
          <div class="rounded-lg border border-border-subtle bg-surface-lowest p-3.5">
            <div class="flex items-center justify-between text-xs">
              <span class="font-medium text-on-surface">Avance global</span>
              <span class="font-mono font-semibold tabular-nums text-primary">
                {{ store.completionRate() }}%
              </span>
            </div>
            <div class="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface-container-high">
              <div
                class="h-full rounded-full bg-primary transition-all duration-300"
                [style.width.%]="store.completionRate()"
              ></div>
            </div>
            <p class="mt-2 text-[11px] text-on-surface-variant tabular-nums">
              {{ store.completedCount() }} de {{ store.totalCount() }} tareas completadas
            </p>
          </div>
        </div>
      </aside>

      <!-- Main Column -->
      <div class="flex min-w-0 flex-1 flex-col">
        <!-- Top Header (<header>) -->
        <header
          class="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-border-subtle bg-surface/95 px-4 backdrop-blur-sm sm:px-8"
        >
          <div class="flex items-center gap-3 min-w-0">
            <button
              type="button"
              (click)="mobileMenuOpen.set(true)"
              aria-label="Abrir menú lateral"
              class="inline-flex h-10 w-10 items-center justify-center rounded-lg text-on-surface-variant hover:bg-surface-container lg:hidden shrink-0"
            >
              <mat-icon>menu</mat-icon>
            </button>

            <div class="flex items-center gap-2 text-sm min-w-0">
              <span class="hidden text-on-surface-variant sm:inline whitespace-nowrap">
                TaskFlow Pro
              </span>
              <span class="hidden text-outline sm:inline" aria-hidden="true">/</span>
              <span class="font-display font-semibold text-on-surface truncate">
                {{ currentScreenTitle() }}
              </span>
            </div>
          </div>

          <div class="flex items-center gap-4 shrink-0">
            <!-- Quick Search on Desktop -->
            <div class="relative hidden md:block">
              <mat-icon
                class="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[18px]! text-outline"
              >
                search
              </mat-icon>
              <input
                type="search"
                [value]="store.searchQuery()"
                (input)="onSearchInput($event)"
                placeholder="Buscar tareas..."
                aria-label="Buscar tareas"
                class="w-60 rounded-lg border border-border-subtle bg-surface-lowest py-1.5 pr-3 pl-9 text-sm text-on-surface placeholder:text-outline focus:border-primary focus:outline-none"
              />
            </div>

            <!-- Profile Avatar Trigger (Matches //header//div[contains(@class, 'rounded-full') and contains(@class, 'bg-primary')]) -->
            <div class="flex items-center gap-3">
              <div class="hidden text-right sm:block">
                <p class="text-xs font-medium text-on-surface leading-tight">
                  {{ store.settings().fullName }}
                </p>
                <p class="text-[11px] text-on-surface-variant leading-tight">
                  {{ store.settings().role }}
                </p>
              </div>
              <div
                role="button"
                tabindex="0"
                aria-label="Ir a ajustes de cuenta"
                title="Abrir ajustes"
                (click)="openSettingsWithPush()"
                (keydown.enter)="openSettingsWithPush()"
                (keydown.space)="$event.preventDefault(); openSettingsWithPush()"
                class="flex h-10 w-10 cursor-pointer select-none items-center justify-center rounded-full bg-primary text-xs font-semibold tracking-wide text-on-primary transition-transform duration-150 hover:scale-105 hover:bg-primary-container focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary shrink-0"
              >
                {{ store.profileInitials() }}
              </div>
            </div>
          </div>
        </header>

        <!-- Main Viewport -->
        <main class="flex-1 overflow-x-hidden px-4 py-6 sm:px-8 sm:py-7">
          <div class="mx-auto max-w-[1200px]">
            <router-outlet />
          </div>
        </main>
      </div>
    </div>
  `,
})
export class AppShell {
  readonly store = inject(TaskStore);
  private readonly nav = inject(NavigationState);
  private readonly router = inject(Router);

  readonly mobileMenuOpen = signal(false);
  readonly projectList: (TaskProject | 'Todos')[] = [
    'Todos',
    'Producto',
    'Operaciones',
    'Clientes',
    'Diseño',
  ];

  private readonly currentUrl = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
      startWith(this.router.url),
    ),
    {initialValue: this.router.url},
  );

  readonly currentScreenTitle = computed(() => {
    const url = this.currentUrl();
    if (url.includes('/calendar')) return 'Calendario';
    if (url.includes('/settings')) return 'Ajustes';
    return 'Gestor de Tareas';
  });

  onSidebarNavigate(target: 'dashboard' | 'calendar' | 'settings'): void {
    this.nav.setTransition('none');
    this.mobileMenuOpen.set(false);
    if (target === 'dashboard') {
      // Ensure immediate transition state is none
      this.nav.setTransition('none');
    }
  }

  openSettingsWithPush(): void {
    this.mobileMenuOpen.set(false);
    this.nav.navigate('/settings', 'push');
  }

  selectProject(proj: TaskProject | 'Todos'): void {
    this.store.activeProjectFilter.set(proj);
    this.mobileMenuOpen.set(false);
    if (!this.currentUrl().includes('/dashboard')) {
      this.nav.navigate('/dashboard', 'none');
    }
  }

  projectCount(proj: TaskProject | 'Todos'): number {
    return this.store.projectCounts()[proj];
  }

  onSearchInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.store.searchQuery.set(target.value);
    if (!this.currentUrl().includes('/dashboard') && target.value.trim().length > 0) {
      this.nav.navigate('/dashboard', 'none');
    }
  }
}
