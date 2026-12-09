import { inject } from '@angular/core';
import { CanMatchFn, Router } from '@angular/router';
import { AuthSessionService, UserRole } from './auth-session.service';

export const requireRole = (requiredRole: UserRole): CanMatchFn => () => {
  const session = inject(AuthSessionService);
  const router = inject(Router);
  const user = session.user();

  if (!user) {
    return router.createUrlTree(['/login']);
  }

  return user.role === requiredRole
    ? true
    : router.createUrlTree([session.homeRoute()]);
};

export const redirectAuthenticatedUser: CanMatchFn = () => {
  const session = inject(AuthSessionService);
  const router = inject(Router);

  return session.isAuthenticated()
    ? router.createUrlTree([session.homeRoute()])
    : true;
};
