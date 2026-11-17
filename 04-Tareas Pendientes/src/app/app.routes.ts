import {Routes} from '@angular/router';
import {AppShell} from './layout/shell';

export const routes: Routes = [
  {
    path: '',
    component: AppShell,
    children: [
      {
        path: '',
        pathMatch: 'full',
        redirectTo: 'dashboard',
      },
      {
        path: 'dashboard',
        title: 'TaskFlow Pro — Gestor de Tareas',
        loadComponent: () => import('./screens/dashboard').then((m) => m.DashboardScreen),
      },
      {
        path: 'calendar',
        title: 'TaskFlow Pro — Calendario',
        loadComponent: () => import('./screens/calendar').then((m) => m.CalendarScreen),
      },
      {
        path: 'settings',
        title: 'TaskFlow Pro — Ajustes',
        loadComponent: () => import('./screens/settings').then((m) => m.SettingsScreen),
      },
    ],
  },
  {
    path: '**',
    redirectTo: 'dashboard',
  },
];
