import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { LocalSession } from './local-session';

export const localProfileGuard: CanActivateFn = () => {
  const session = inject(LocalSession);
  const router = inject(Router);
  return session.active() ? router.createUrlTree(['/dashboard']) : true;
};

export const localGuard: CanActivateFn = () => {
  const session = inject(LocalSession);
  const router = inject(Router);
  return session.active() ? true : router.createUrlTree(['/']);
};
