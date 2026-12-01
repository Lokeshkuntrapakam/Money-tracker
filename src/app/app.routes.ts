import { Routes } from '@angular/router';
import { localGuard, localProfileGuard } from './core/local.guard';

export const routes: Routes = [
  { path: '', title: 'Money Tracker · Local profile', canActivate: [localProfileGuard], loadComponent: () => import('./features/auth/auth-page').then(m => m.AuthPage) },
  { path: 'login', redirectTo: '' },
  { path: 'register', redirectTo: '' },
  { path: 'dashboard', title: 'Dashboard · Money Tracker', canActivate: [localGuard], loadComponent: () => import('./features/dashboard/dashboard').then(m => m.Dashboard) },
  { path: 'cards', title: 'Cards · Money Tracker', canActivate: [localGuard], loadComponent: () => import('./features/cards/cards-list/cards-list').then(m => m.CardsList) },
  { path: 'accounts', title: 'Cards and accounts · Money Tracker', canActivate: [localGuard], loadComponent: () => import('./features/cards/cards-list/cards-list').then(m => m.CardsList) },
  { path: 'cards/:id', title: 'Card · Money Tracker', canActivate: [localGuard], loadComponent: () => import('./features/cards/card-detail/card-detail').then(m => m.CardDetail) },
  { path: 'transactions', title: 'Transactions · Money Tracker', canActivate: [localGuard], loadComponent: () => import('./features/transactions/transaction-explorer').then(m => m.TransactionExplorer) },
  { path: 'plan', title: 'Monthly plan · Money Tracker', canActivate: [localGuard], loadComponent: () => import('./features/plan/plan').then(m => m.Plan) },
  { path: 'analytics', title: 'Analytics · Money Tracker', canActivate: [localGuard], loadComponent: () => import('./features/analytics/analytics').then(m => m.Analytics) },
  { path: '**', redirectTo: '' },
];
