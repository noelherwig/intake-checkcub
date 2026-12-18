import { type Routes } from '@angular/router';
import { APP_NAME } from './core/app-info';

export const routes: Routes = [
  {
    path: '',
    title: APP_NAME,
    loadComponent: () => import('./features/home/home').then((homeModule) => homeModule.Home),
  },
  {
    path: '**',
    title: `Page not found | ${APP_NAME}`,
    loadComponent: () =>
      import('./core/not-found/not-found').then((notFoundModule) => notFoundModule.NotFound),
  },
];
