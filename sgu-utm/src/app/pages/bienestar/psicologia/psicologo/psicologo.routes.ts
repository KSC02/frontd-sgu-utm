import { Routes } from '@angular/router';
import { CONFIG_LAYOUT } from '../shared/layout/layout-config.token';
import { Layout } from '../shared/layout/layout';
import { CONFIG_LAYOUT_PSICOLOGO } from './psicologo-layout.config';

export const PSYCHOLOGIST_ROUTES: Routes = [
  {
    path: '',
    component: Layout,
    // Le entrega al layout compartido el menú, la marca y la cabecera del psicólogo.
    providers: [{ provide: CONFIG_LAYOUT, useValue: CONFIG_LAYOUT_PSICOLOGO }],
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () => import('./dashboard/dashboard').then((m) => m.Dashboard),
      },
      {
        path: 'pacientes/preparar',
        loadComponent: () => import('./pacientes/preparar/preparar').then((m) => m.Preparar),
      },
      {
        path: 'pacientes/preparar/:id',
        loadComponent: () =>
          import('./pacientes/preparar/formulario-signos-vitales/formulario-signos-vitales').then(
            (m) => m.FormularioSignosVitales,
          ),
      },
      {
        path: 'pacientes/preparados/:id/consulta',
        loadComponent: () =>
          import('./pacientes/consulta-paciente/consulta-paciente').then((m) => m.ConsultaPaciente),
      },
      {
        path: 'pacientes/preparados',
        loadComponent: () => import('./pacientes/preparados/preparados').then((m) => m.Preparados),
      },
      {
        path: 'agendar',
        loadComponent: () => import('./agendar/agendar').then((m) => m.AgendaPsicologia),
      },
      {
        path: 'pacientes/agendados',
        loadComponent: () => import('./agendar/agendados/agendados').then((m) => m.Agendados),
      },
      {
        path: 'historial-clinico',
        loadComponent: () =>
          import('./historial-clinico/historial-clinico').then((m) => m.HistorialClinico),
      },
      {
        path: 'reportes',
        loadComponent: () => import('./reportes/reportes').then((m) => m.Reportes),
      },
    ],
  },
];