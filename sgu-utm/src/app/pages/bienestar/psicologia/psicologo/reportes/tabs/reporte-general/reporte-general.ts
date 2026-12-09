import { Component, ElementRef, ViewChild, computed, inject, signal } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { generarPdfDocumento } from '../../shared-pdf/pdf-documento.util';
import { PacientesService } from '../../../shared/services/pacientes.service';
import { EvaluacionesService } from '../../../../shared/services/evaluaciones.service';
import { esPuntajeCritico, sumarRespuestas } from '../../../../shared/utils/criterio-critico.util';

// Fila ya resuelta para la tabla: une la evaluación con los datos del paciente
interface FilaReporte {
  id: number;
  paciente: string;
  cedula: string;
  test: string;
  puntaje: number;
  critico: boolean;
  fecha: string;
}

// Logo que lleva el encabezado del PDF; ruta relativa como en los demás reportes para que funcione con cualquier base href
const LOGO_INSTITUCIONAL = 'assets/img/logo-utm.png';

// Convierte "2026-11-11T..." a "11/11/2026" sin pasar por Date para evitar desfases de zona horaria
function formatearFecha(iso?: string): string {
  if (!iso) return '—';
  const [anio, mes, dia] = iso.split('T')[0].split('-');
  return `${dia}/${mes}/${anio}`;
}

@Component({
  selector: 'app-reporte-general',
  standalone: true,
  imports: [ButtonModule, TableModule, TagModule],
  templateUrl: './reporte-general.html',
})
export class ReporteGeneralComponent {
  private readonly evaluaciones = inject(EvaluacionesService);
  private readonly pacientes = inject(PacientesService);

  // Tabla oculta de la plantilla con todas las filas; es lo que se convierte a PDF, no la tabla visible que pagina
  @ViewChild('captura') capturaRef?: ElementRef<HTMLElement>;

  protected readonly soloCriticos = signal(false);
  protected readonly exportando = signal(false);
  protected readonly errorExportacion = signal<string | null>(null);

  // Solo 'Completada': una evaluación 'En revisión' aún espera los ítems del psicólogo y su puntaje está incompleto, así que clasificarla sería engañoso
  // Ambos servicios exponen signals, por eso el reporte se actualiza solo cuando alguien entrega o completa una evaluación
  private readonly filasCompletadas = computed<FilaReporte[]>(() => {
    const pacientePorId = new Map(this.pacientes.pacientes().map((p) => [p.id, p]));

    return this.evaluaciones
      .todas()
      .filter((evaluacion) => evaluacion.estado === 'Completada')
      .map((evaluacion) => {
        const paciente = pacientePorId.get(evaluacion.pacienteId);
        const puntaje = sumarRespuestas(evaluacion.respuestas);
        return {
          id: evaluacion.id,
          paciente: paciente?.nombre ?? `Paciente #${evaluacion.pacienteId}`,
          cedula: paciente?.cedula ?? '—',
          test: evaluacion.testId.toUpperCase(),
          puntaje,
          critico: esPuntajeCritico(evaluacion.testId, puntaje),
          fecha: formatearFecha(evaluacion.fechaCompletado),
        };
      });
  });

  // Número que acompaña al botón del filtro
  protected readonly totalCriticos = computed(
    () => this.filasCompletadas().filter((fila) => fila.critico).length,
  );

  // La lista visible se deriva, no se guarda: el botón solo cambia la bandera y tabla, contador y PDF se recalculan solos
  protected readonly filas = computed(() => {
    const lista = this.soloCriticos()
      ? this.filasCompletadas().filter((fila) => fila.critico)
      : this.filasCompletadas();

    // Copia antes de ordenar porque sort() muta el arreglo y este viene de otro computed; los críticos van primero y luego por puntaje
    return [...lista].sort((a, b) => Number(b.critico) - Number(a.critico) || b.puntaje - a.puntaje);
  });

  protected alternarFiltro(): void {
    this.soloCriticos.update((activo) => !activo);
  }

  protected async exportarPdf(): Promise<void> {
    const elemento = this.capturaRef?.nativeElement;

    // La tabla de exportación siempre está en la plantilla; si falta, se avisa en lugar de no hacer nada
    if (!elemento) {
      this.errorExportacion.set('No se encontró la estructura del reporte.');
      return;
    }

    this.exportando.set(true);
    this.errorExportacion.set(null);

    try {
      const blob = await generarPdfDocumento(elemento, {
        tamanoHoja: 'a4',
        orientacion: 'portrait',
        repetirEncabezadoTabla: true,
        logoUrl: LOGO_INSTITUCIONAL,
        colorEncabezadoTabla: '#CED7F6',
        lineasEncabezado: [
          'UNIVERSIDAD TÉCNICA DE MANABÍ',
          'UNIDAD DE BIENESTAR ESTUDIANTIL',
          this.soloCriticos() ? 'REPORTE GENERAL · CASOS CRÍTICOS' : 'REPORTE GENERAL DE EVALUACIONES',
        ],
      });

      const url = URL.createObjectURL(blob);
      const enlace = document.createElement('a');
      enlace.href = url;
      enlace.download = `reporte-general${this.soloCriticos() ? '-criticos' : ''}.pdf`;
      enlace.click();

      // Se libera con un pequeño retraso porque hacerlo al instante puede cancelar la descarga en algunos navegadores
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (error: unknown) {
      // El detalle completo queda en la consola (F12) además del resumen en la alerta
      console.error('Error exportando el reporte general:', error);
      this.errorExportacion.set(
        `No fue posible exportar. Detalle: ${error instanceof Error ? error.message : String(error)}`,
      );
    } finally {
      this.exportando.set(false);
    }
  }
}