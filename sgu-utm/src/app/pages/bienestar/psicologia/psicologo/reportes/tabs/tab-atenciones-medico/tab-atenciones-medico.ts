import { Component, DestroyRef, ElementRef, ViewChild, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ReportesGeneralesService } from '../../../shared/services/reportes-generales.service';
import { generarPdfDocumento } from '../../shared-pdf/pdf-documento.util';
import { FilaAtencionMedico } from '../../../shared/models/reporte-general.model';

// Logo que lleva el encabezado del PDF
const LOGO_INSTITUCIONAL = 'assets/img/logo-utm.png';

// Color del encabezado de la tabla de este reporte
const COLOR_AZUL_ATENCIONES = '#DBE5F1';

@Component({
  selector: 'app-tab-atenciones-medico',
  standalone: true,
  imports: [FormsModule, ButtonModule, InputTextModule],
  templateUrl: './tab-atenciones-medico.html',
})
export class TabAtencionesMedicoComponent {
  private service = inject(ReportesGeneralesService);
  private sanitizer = inject(DomSanitizer);
  private destroyRef = inject(DestroyRef);

  // Tabla oculta de la plantilla; es lo que se convierte a PDF, por eso solo existe mientras hay un reporte generado
  @ViewChild('captura') capturaRef?: ElementRef<HTMLElement>;

  // Fechas en formato ISO (aaaa-mm-dd) porque el input de tipo date entrega ese formato
  fechaInicio = '';
  fechaFin = '';

  generando = signal(false);
  errorValidacion = signal<string | null>(null);
  errorGeneracion = signal<string | null>(null);
  reporteGenerado = signal(false);

  // Datos que pinta la tabla oculta antes de convertirla a PDF
  filas = signal<FilaAtencionMedico[]>([]);

  // URL ya saneada para el iframe; es null mientras se genera o si falló
  pdfUrl = signal<SafeResourceUrl | null>(null);

  // URL cruda del blob: la necesita la descarga y es la que se libera
  private pdfBlobUrl: string | null = null;

  // Nombre del archivo fijado al generar el PDF, para que no cambie si el usuario edita las fechas después
  private nombreArchivo = 'ATENCIONES_POR_MEDICO.pdf';

  // Evita crear un blob nuevo si el componente se destruyó mientras se generaba el PDF
  private destruido = false;

  constructor() {
    // El componente que crea el blob URL es quien lo libera al destruirse, sin importar quién lo destruya
    this.destroyRef.onDestroy(() => {
      this.destruido = true;
      if (this.pdfBlobUrl) URL.revokeObjectURL(this.pdfBlobUrl);
    });
  }

  // Devuelve el mensaje de error o null si los filtros son válidos
  private validar(): string | null {
    if (!this.fechaInicio || !this.fechaFin) return 'Selecciona fecha de inicio y fecha final.';
    // Las fechas ISO se comparan bien como texto
    if (this.fechaInicio > this.fechaFin)
      return 'La fecha de inicio no puede ser posterior a la fecha final.';
    return null;
  }

  generarReporte(): void {
    const error = this.validar();
    if (error) {
      this.errorValidacion.set(error);
      return;
    }

    this.errorValidacion.set(null);
    this.errorGeneracion.set(null);
    this.generando.set(true);
    this.reporteGenerado.set(false);
    this.liberarPdfAnterior();

    // La pausa simula la latencia de un backend real
    setTimeout(() => {
      try {
        this.filas.set(this.service.obtenerAtencionesPorMedico(this.fechaInicio, this.fechaFin));
        this.generando.set(false);
        this.reporteGenerado.set(true);

        // La pausa deja que Angular pinte la tabla oculta antes de convertirla a PDF
        setTimeout(() => this.generarBlob(), 80);
      } catch (error: unknown) {
        // Sin este catch, un fallo del servicio dejaba el botón bloqueado en "Generando reporte..."
        console.error('Error obteniendo datos de atenciones por médico:', error);
        this.generando.set(false);
        this.reporteGenerado.set(false);
        this.errorGeneracion.set(
          `No fue posible obtener los datos del reporte. Detalle: ${error instanceof Error ? error.message : String(error)}`,
        );
      }
    }, 400);
  }

  private async generarBlob(): Promise<void> {
    const elemento = this.capturaRef?.nativeElement;

    // Sin la tabla oculta no hay nada que convertir; se avisa en lugar de dejar la pantalla cargando para siempre
    if (!elemento) {
      this.errorGeneracion.set('No se encontró la estructura del reporte.');
      return;
    }

    try {
      const blob = await generarPdfDocumento(elemento, {
        tamanoHoja: 'a4',
        orientacion: 'portrait',
        repetirEncabezadoTabla: true,
        logoUrl: LOGO_INSTITUCIONAL,
        colorEncabezadoTabla: COLOR_AZUL_ATENCIONES,
        lineasEncabezado: [
          'UNIVERSIDAD TÉCNICA DE MANABÍ',
          'UNIDAD DE BIENESTAR ESTUDIANTIL',
          'REPORTE DE ATENCIONES POR MEDICO',
          `CONSULTAS REGISTRADAS EN EL PERIODO: ${this.fechaInicio} A ${this.fechaFin}`,
        ],
      });

      // Si el componente se destruyó mientras se generaba, no se crea un blob que nadie liberaría
      if (this.destruido) return;

      this.pdfBlobUrl = URL.createObjectURL(blob);
      this.nombreArchivo = `ATENCIONES_POR_MEDICO_${this.fechaInicio}_${this.fechaFin}.pdf`;
      this.pdfUrl.set(this.sanitizer.bypassSecurityTrustResourceUrl(this.pdfBlobUrl));
    } catch (error: unknown) {
      // El detalle completo queda en la consola (F12) además del resumen en la alerta
      console.error('Error generando el PDF de atenciones por médico:', error);
      this.errorGeneracion.set(
        `No fue posible generar la vista previa. Detalle: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  // Libera el PDF anterior antes de generar otro para no acumular blobs en memoria
  private liberarPdfAnterior(): void {
    if (this.pdfBlobUrl) {
      URL.revokeObjectURL(this.pdfBlobUrl);
      this.pdfBlobUrl = null;
    }
    this.pdfUrl.set(null);
  }

  descargarPdf(): void {
    if (!this.pdfBlobUrl) return;
    const a = document.createElement('a');
    a.href = this.pdfBlobUrl;
    a.download = this.nombreArchivo;
    a.click();
  }
}