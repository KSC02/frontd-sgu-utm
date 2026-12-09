import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { SolicitudesPreparacionService } from '../../shared/services/solicitudes-preparacion.service';
import { PacientesService } from '../../shared/services/pacientes.service';
import { FormularioSignosVitales } from './formulario-signos-vitales/formulario-signos-vitales';

// Fila ya resuelta para la tabla: une la solicitud con los datos del paciente
interface FilaSolicitud {
  id: number;
  pacienteId: number;
  cedula: string;
  nombre: string;
  doctorAsignado: string;
  especialidad: string;
  hora: string;
  clasificacion: string;
  // Se calcula una sola vez aquí para que la plantilla no compare textos
  esEmergencia: boolean;
}

@Component({
  selector: 'app-preparar',
  standalone: true,
  imports: [ButtonModule, TableModule, TagModule, FormularioSignosVitales],
  templateUrl: './preparar.html',
})
export class Preparar implements OnInit {
  private solicitudesService = inject(SolicitudesPreparacionService);
  private pacientesService = inject(PacientesService);

  // Controla el indicador de carga de la tabla
  cargando = signal(true);

  // Guarda el id de la solicitud abierta en el modal. null = modal cerrado.
  solicitudSeleccionadaId = signal<number | null>(null);

  // Cruza cada solicitud pendiente con su paciente; se recalcula sola si cambia el servicio
  listaVista = computed<FilaSolicitud[]>(() =>
    this.solicitudesService.obtenerPendientes().map((s) => {
      const paciente = this.pacientesService.obtenerPorId(s.pacienteId);
      return {
        id: s.id,
        pacienteId: s.pacienteId,
        cedula: paciente?.cedula ?? '—',
        nombre: paciente?.nombre ?? 'Paciente no encontrado',
        doctorAsignado: s.doctorAsignado,
        especialidad: s.especialidad,
        hora: s.hora,
        clasificacion: s.clasificacion,
        esEmergencia: s.clasificacion === 'Emergencia',
      };
    }),
  );

  // Simula latencia de carga hasta que los datos vengan de un backend real
  ngOnInit(): void {
    setTimeout(() => this.cargando.set(false), 500);
  }

  abrirPreparacion(fila: FilaSolicitud): void {
    this.solicitudSeleccionadaId.set(fila.id);
  }

  cerrarModal(): void {
    this.solicitudSeleccionadaId.set(null);
  }
}