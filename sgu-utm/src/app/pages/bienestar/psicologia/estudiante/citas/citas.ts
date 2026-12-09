import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ConfirmationService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TagModule } from 'primeng/tag';
import { Cita, EtiquetaCita } from '../../shared/models/cita.model';
import { CitasService } from '../../shared/services/citas.service';
import { obtenerEtiquetaCita } from '../../shared/utils/cita-etiqueta.util';

// Cita ya lista para pintar: los campos de la cita que usa la plantilla más los derivados
interface CitaVista extends Pick<Cita, 'id' | 'motivo' | 'modalidad' | 'hora' | 'medico'> {
  fechaVisual: string;
  etiqueta: EtiquetaCita;
  // Una cita en curso se puede cancelar y va en el grupo "Mis citas"
  enCurso: boolean;
}

// Grupo de la lista; mensajeVacio hace que el grupo se muestre aunque no tenga citas
interface GrupoCitas {
  id: string;
  titulo: string;
  icono: string;
  citas: CitaVista[];
  mensajeVacio?: string;
}

// Paciente fijo mientras no haya sesión real; debe salir de AuthSessionService antes de usar datos reales
const PACIENTE_DEMO_ID = 1;

// Estados que todavía se pueden cancelar y que van en "Mis citas"
const ETIQUETAS_EN_CURSO: readonly EtiquetaCita[] = ['Programada', 'Pendiente'];

const PSICOLOGA_POR_DEFECTO = 'Dra. Karen Mendoza';

const SEVERIDAD_ESTADO: Record<EtiquetaCita, 'success' | 'info' | 'warn' | 'danger'> = {
  Programada: 'success',
  Pendiente: 'warn',
  Atendida: 'info',
  Cancelada: 'danger',
};

@Component({
  selector: 'app-estudiante-citas',
  standalone: true,
  imports: [RouterLink, ButtonModule, ConfirmDialogModule, TagModule],
  providers: [ConfirmationService],
  templateUrl: './citas.html',
})
export class EstudianteCitas implements OnInit {
  private readonly citasService = inject(CitasService);
  private readonly confirmacion = inject(ConfirmationService);

  // Aviso verde o azul de arriba; vacío significa que no hay aviso
  readonly mensaje = signal('');
  readonly tipoMensaje = signal<'success' | 'info'>('success');

  // Se recalcula sola si cambia el servicio; la más reciente primero
  readonly citas = computed<CitaVista[]>(() =>
    [...this.citasService.obtenerPorPaciente(PACIENTE_DEMO_ID)]
      .sort((a, b) => b.fecha.localeCompare(a.fecha) || b.hora.localeCompare(a.hora))
      .map((cita) => {
        const etiqueta = obtenerEtiquetaCita(cita);

        return {
          id: cita.id,
          motivo: cita.motivo,
          modalidad: cita.modalidad,
          fechaVisual: this.formatearFecha(cita.fecha),
          hora: cita.hora,
          medico: cita.medico ?? PSICOLOGA_POR_DEFECTO,
          etiqueta,
          enCurso: ETIQUETAS_EN_CURSO.includes(etiqueta),
        };
      }),
  );

  readonly grupos = computed<GrupoCitas[]>(() => {
    const todas = this.citas();
    return [
      {
        id: 'actuales',
        titulo: 'Mis citas',
        icono: 'pi pi-calendar',
        citas: todas.filter((cita) => cita.enCurso),
        mensajeVacio: 'No tienes citas en curso.',
      },
      {
        id: 'historial',
        titulo: 'Citas anteriores',
        icono: 'pi pi-history',
        citas: todas.filter((cita) => !cita.enCurso),
      },
    ];
  });

  // Tras crear una solicitud, la pantalla anterior navega aquí con ?creada=1
  ngOnInit(): void {
    if (globalThis.location?.search.includes('creada=1')) {
      this.mensaje.set('Tu solicitud fue registrada. La psicóloga confirmará tu asistencia.');
    }
  }

  cancelar(cita: CitaVista): void {
    this.confirmacion.confirm({
      header: 'Cancelar solicitud',
      message: `¿Deseas cancelar la solicitud del ${cita.fechaVisual} a las ${cita.hora}?`,
      icon: 'pi pi-exclamation-triangle',
      acceptLabel: 'Sí, cancelar',
      rejectLabel: 'Volver',
      acceptButtonStyleClass: 'p-button-danger',
      accept: () => {
        this.citasService.cancelarCita(cita.id, 'Cancelada por el estudiante');
        this.mensaje.set('La solicitud fue cancelada.');
        this.tipoMensaje.set('info');
      },
    });
  }

  cerrarMensaje(): void {
    this.mensaje.set('');
  }

  severidad(etiqueta: EtiquetaCita): 'success' | 'info' | 'warn' | 'danger' {
    return SEVERIDAD_ESTADO[etiqueta];
  }

  iconoEstado(etiqueta: EtiquetaCita): string {
    switch (etiqueta) {
      case 'Atendida': return 'pi pi-verified';
      case 'Cancelada': return 'pi pi-times-circle';
      case 'Pendiente': return 'pi pi-exclamation-circle';
      default: return 'pi pi-clock';
    }
  }

  iconoModalidad(modalidad: string): string {
    return modalidad === 'Virtual' ? 'pi pi-video' : 'pi pi-building';
  }

  // Convierte "2026-11-11" a "11/11/2026"
  private formatearFecha(fechaIso: string): string {
    const [anio, mes, dia] = fechaIso.split('-');
    return `${dia}/${mes}/${anio}`;
  }
}