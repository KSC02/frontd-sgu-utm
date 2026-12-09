import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { PreparadosService } from '../../shared/services/preparados.service';
import { PacientesService } from '../../shared/services/pacientes.service';
import { Modalidad } from '../../../shared/models/cita.model';

// Fila ya resuelta para la tabla: une el preparado con los datos del paciente
interface FilaPreparado {
  id: number;
  pacienteId: number;
  cedula: string;
  nombre: string;
  observacion: string;
  modalidad: Modalidad;
  hora: string;
  estado: string;
  // Se calcula una sola vez aquí para que la plantilla no compare textos
  esEmergencia: boolean;
}

const OPCIONES_POR_PAGINA = [5, 8, 10, 20];

// Encabezados en un solo lugar; la plantilla los pinta con @for
const COLUMNAS = ['Cédula', 'Paciente', 'Observación', 'Modalidad', 'Hora', 'Estado', 'Acción'];

@Component({
  selector: 'app-preparados',
  standalone: true,
  imports: [
    RouterLink,
    ButtonModule,
    IconFieldModule,
    InputIconModule,
    InputTextModule,
    TableModule,
    TagModule,
  ],
  templateUrl: './preparados.html',
})
export class Preparados implements OnInit {
  private preparadosService = inject(PreparadosService);
  private pacientesService = inject(PacientesService);

  readonly opcionesPorPagina = OPCIONES_POR_PAGINA;
  readonly columnas = COLUMNAS;

  // Controla el indicador de carga de la tabla
  cargando = signal(true);

  // Cruza cada preparado activo con su paciente; se recalcula sola si cambia el servicio
  listaVista = computed<FilaPreparado[]>(() =>
    this.preparadosService.obtenerActivos().map((p) => {
      const paciente = this.pacientesService.obtenerPorId(p.pacienteId);
      return {
        id: p.id,
        pacienteId: p.pacienteId,
        cedula: paciente?.cedula ?? '—',
        nombre: paciente?.nombre ?? 'Paciente no encontrado',
        observacion: p.observacion,
        modalidad: p.modalidad,
        hora: p.hora,
        estado: p.estado,
        esEmergencia: p.estado === 'Emergencia',
      };
    }),
  );

  // Simula latencia de carga hasta que los datos vengan de un backend real
  ngOnInit(): void {
    setTimeout(() => this.cargando.set(false), 500);
  }

  // Navegar a la consulta ya no vive aquí: la plantilla usa un enlace real con routerLink
  // El estado pasa a "atendido" (y sale de la cola) recién cuando se cierra la consulta desde Seguimiento, igual que con las citas de Agenda
}