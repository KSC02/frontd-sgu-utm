import { Component, computed, signal } from '@angular/core';
import { TabRdacaaComponent } from './tabs/tab-rdacaa/tab-rdacaa';
import { TabAtencionesMedicoComponent } from './tabs/tab-atenciones-medico/tab-atenciones-medico';
import { TabDiagnosticoEdadComponent } from './tabs/tab-diagnostico-edad/tab-diagnostico-edad';
import { TabConsolidadoMensualComponent } from './tabs/tab-consolidado-mensual/tab-consolidado-mensual';
import { ReporteGeneralComponent } from './tabs/reporte-general/reporte-general';

// Ids válidos de reporte; el tipo evita errores de tipeo en la plantilla y en cambiarTab
type TabReporte = 'rdacaa' | 'atenciones-medico' | 'diagnostico-edad' | 'consolidado-mensual' | 'reporte-general';

// Definición de un reporte: el menú muestra label e ícono, y el encabezado del contenido la descripción
interface OpcionTab {
  id: TabReporte;
  label: string;
  icono: string;
  descripcion: string;
}

// Fuente única de los reportes: la plantilla pinta el menú con @for
const TABS: OpcionTab[] = [
  {
    id: 'rdacaa',
    label: 'RDACAA',
    icono: 'pi pi-book',
    descripcion: 'Registro diario automatizado de consultas y atenciones ambulatorias.',
  },
  {
    id: 'atenciones-medico',
    label: 'Atenciones por médico',
    icono: 'pi pi-user',
    descripcion: 'Total de pacientes atendidos, agrupado por profesional y servicio.',
  },
  {
    id: 'diagnostico-edad',
    label: 'Diagnóstico por edad',
    icono: 'pi pi-chart-bar',
    descripcion: 'Diagnósticos registrados, desglosados por sexo y rango etario.',
  },
  {
    id: 'consolidado-mensual',
    label: 'Consolidado mensual',
    icono: 'pi pi-calendar',
    descripcion: 'Resumen diario del mes: género, tipo de usuario, edad y diagnósticos.',
  },
  {
    id: 'reporte-general',
    label: 'Reporte general',
    icono: 'pi pi-file',
    descripcion: 'Resumen detallado de todas las evaluaciones realizadas.',
  },
];

@Component({
  selector: 'app-reportes',
  standalone: true,
  imports: [
    TabRdacaaComponent,
    TabAtencionesMedicoComponent,
    TabDiagnosticoEdadComponent,
    TabConsolidadoMensualComponent,
    ReporteGeneralComponent,
  ],
  templateUrl: './reportes.html',
})
export class Reportes {
  readonly tabs = TABS;

  // Reporte visible; arranca en el primero del menú
  tabActiva = signal<TabReporte>('rdacaa');

  // Datos del reporte activo para el encabezado; el respaldo evita el "!" y nunca se usa mientras el tipo y la lista coincidan
  tabActivaInfo = computed(() => this.tabs.find((t) => t.id === this.tabActiva()) ?? this.tabs[0]);

  cambiarTab(id: TabReporte): void {
    this.tabActiva.set(id);
  }
}