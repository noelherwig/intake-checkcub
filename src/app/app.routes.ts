import { type Routes } from '@angular/router';
import { APP_NAME } from './core/app-info';
import { meetingDateResolver } from './features/attendance/meeting-date-resolver';

export const routes: Routes = [
  // The resolver redirects each date that is not a meeting date to the latest meeting.
  { path: '', pathMatch: 'full', redirectTo: 'attendance/latest' },
  {
    path: 'attendance/:meetingDate',
    title: APP_NAME,
    resolve: { meetingDate: meetingDateResolver },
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
