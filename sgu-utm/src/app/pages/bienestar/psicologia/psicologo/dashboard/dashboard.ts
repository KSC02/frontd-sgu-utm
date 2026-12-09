import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

interface AccesoRapido {
  icono: string;
  titulo: string;
  ruta: string;
}

const ACCESOS: readonly AccesoRapido[] = [
  { icono: 'pi pi-calendar-plus', titulo: 'Agenda', ruta: '/psicologia/pacientes/agendados' },
  { icono: 'pi pi-user-plus', titulo: 'Preparados', ruta: '/psicologia/pacientes/preparados' },
  { icono: 'pi pi-folder-open', titulo: 'Historial clínico', ruta: '/psicologia/historial-clinico' },
  { icono: 'pi pi-file-pdf', titulo: 'Reportes', ruta: '/psicologia/reportes' },
];

@Component({
  selector: 'app-dashboard',
  imports: [RouterLink],
  templateUrl: './dashboard.html',
})
export class Dashboard {
  protected readonly accesos = ACCESOS;
}