import { type Routes } from '@angular/router';
import { APP_NAME } from './core/app-info';

export const routes: Routes = [
  {
    path: '',
    title: APP_NAME,
    loadComponent: () =>
      import('./pages/attendance/attendance').then(
        (attendanceModule) => attendanceModule.Attendance,
      ),
  },
  {
    path: '**',
    title: `Page not found | ${APP_NAME}`,
    loadComponent: () =>
      import('./pages/not-found/not-found').then((notFoundModule) => notFoundModule.NotFound),
  },
];
