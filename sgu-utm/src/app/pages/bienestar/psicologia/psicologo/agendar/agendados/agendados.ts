import { Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { timer } from 'rxjs';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { Table, TableModule } from 'primeng/table';
import { CitasService } from '../../../shared/services/citas.service';
import { PacientesService } from '../../shared/services/pacientes.service';
import { CalendarioCitasComponent } from './components/calendario-citas/calendario-citas';

interface CitaFila {
  id: number;
  cedula: string;
  nombre: string;
  fechaVisual: string;
  fechaIso: string;
  hora: string;
}

const OPCIONES_POR_PAGINA = [10, 20, 30];

@Component({
  selector: 'app-agendados',
  standalone: true,
  imports: [FormsModule, ButtonModule, InputTextModule, TableModule, CalendarioCitasComponent],
  templateUrl: './agendados.html',
})
export class Agendados {
  private readonly citasService = inject(CitasService);
  private readonly pacientesService = inject(PacientesService);
  private readonly destroyRef = inject(DestroyRef);

  readonly opcionesPorPagina = OPCIONES_POR_PAGINA;
  cargando = signal(true);
  terminoBusqueda = signal('');
  diaSeleccionado = signal<string | null>(null);

  citasVista = computed<CitaFila[]>(() => this.citasService.citas().map((cita) => {
    const paciente = this.pacientesService.obtenerPorId(cita.pacienteId);
    return {
      id: cita.id,
      cedula: paciente?.cedula ?? '—',
      nombre: paciente?.nombre ?? 'Paciente no encontrado',
      fechaVisual: this.formatearFecha(cita.fecha),
      fechaIso: this.obtenerFechaIso(cita.fecha),
      hora: this.obtenerHora(cita.fecha, cita.hora),
    };
  }));

  citasFiltradas = computed(() => {
    const dia = this.diaSeleccionado();
    return dia ? this.citasVista().filter((cita) => cita.fechaIso === dia) : this.citasVista();
  });

  constructor() {
    timer(500).pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.cargando.set(false));
  }

  buscar(termino: string, tabla: Table): void {
    this.terminoBusqueda.set(termino);
    tabla.filterGlobal(termino, 'contains');
  }

  filtrarPorDia(dia: string | null, tabla: Table): void {
    this.diaSeleccionado.set(dia);
    tabla.first = 0;
  }

  limpiarFiltros(tabla: Table): void {
    this.diaSeleccionado.set(null);
    this.terminoBusqueda.set('');
    tabla.clear();
  }

  private obtenerFechaIso(fecha: string): string {
    if (!fecha) return '';
    if (fecha.includes('T') || fecha.includes(' ')) return fecha.split(/[T ]/)[0];
    return fecha.substring(0, 10);
  }

  private formatearFecha(fecha: string): string {
    const [anio, mes, dia] = this.obtenerFechaIso(fecha).split('-');
    return anio && mes && dia ? `${dia}/${mes}/${anio}` : '—';
  }

  private obtenerHora(fecha: string, hora?: string): string {
    if (hora?.trim()) return hora.substring(0, 5);
    if (!fecha) return '—';
    const parteHora = fecha.split(/[T ]/)[1];
    return parteHora?.substring(0, 5) ?? '—';
  }
}
