import { Routes } from '@angular/router';
import { redirectAuthenticatedUser, requireRole } from './core/auth/role.guard';

export const routes: Routes = [
  {
    path: 'login',
    canMatch: [redirectAuthenticatedUser],
    loadComponent: () => import('./pages/auth/login/login').then((module) => module.Login),
  },
  {
    path: 'estudiante',
    canMatch: [requireRole('student')],
    loadChildren: () =>
      import('./pages/bienestar/psicologia/estudiante/estudiante.routes').then(
        (module) => module.STUDENT_ROUTES,
      ),
  },
  {
    path: 'psicologia',
    canMatch: [requireRole('psychologist')],
    loadChildren: () =>
      import('./pages/bienestar/psicologia/psicologo/psicologo.routes').then(
        (module) => module.PSYCHOLOGIST_ROUTES,
      ),
  },

  // Compatibilidad temporal con los enlaces existentes del panel profesional.
  {
    path: 'psicologo',
    canMatch: [requireRole('psychologist')],
    loadChildren: () =>
      import('./pages/bienestar/psicologia/psicologo/psicologo.routes').then(
        (module) => module.PSYCHOLOGIST_ROUTES,
      ),
  },

];
