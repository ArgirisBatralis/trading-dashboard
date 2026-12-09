import { Routes } from '@angular/router';
import { Home } from './pages/home/home';

export const routes: Routes = [
  {
    path: '',
    component: Home,
    title: 'Mock Trading Dashboard',
    children: [
      {
        // Routed modal: rendered inside Home's outlet so the dashboard stays visible behind it.
        path: 'deposit',
        title: 'Deposit · Mock Trading Dashboard',
        loadComponent: () =>
          import('./features/account/deposit-modal/deposit-modal').then((m) => m.DepositModal),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
