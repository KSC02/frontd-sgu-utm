import { Routes } from '@angular/router';
import { CONFIG_LAYOUT } from '../shared/layout/layout-config.token';
import { CONFIG_LAYOUT_ESTUDIANTE } from './estudiante-layout.config';

export const STUDENT_ROUTES: Routes = [
  {
    path: '',
    // Se mantiene la carga diferida: el layout compartido solo se descarga al entrar al módulo.
    loadComponent: () => import('../shared/layout/layout').then((module) => module.Layout),
    // Le entrega al layout compartido el menú, la marca y la cabecera del estudiante.
    providers: [{ provide: CONFIG_LAYOUT, useValue: CONFIG_LAYOUT_ESTUDIANTE }],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', loadComponent: () => import('./dashboard/dashboard').then((module) => module.EstudianteDashboard) },
      { path: 'citas', loadComponent: () => import('./citas/citas').then((module) => module.EstudianteCitas) },
      {
        path: 'solicitar-cita',
        loadComponent: () => import('./solicitar-cita/solicitar-cita').then((module) => module.SolicitarCitaEstudiante),
      },
      {
        path: 'evaluaciones',
        loadComponent: () => import('./evaluaciones/evaluaciones').then((module) => module.Evaluaciones),
      },
      {
        path: 'evaluaciones/:id',
        loadComponent: () => import('./test-runner/test-runner').then((module) => module.TestRunner),
      },
    ],
  },
];