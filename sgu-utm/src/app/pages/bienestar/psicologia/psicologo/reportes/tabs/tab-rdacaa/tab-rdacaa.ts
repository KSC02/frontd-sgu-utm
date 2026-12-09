import {
  Component,
  DestroyRef,
  ElementRef,
  ViewChild,
  inject,
  signal,
} from '@angular/core';

import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import {
  DomSanitizer,
  SafeResourceUrl,
} from '@angular/platform-browser';

import { ReportesGeneralesService } from '../../../shared/services/reportes-generales.service';
import { generarPdfDocumento } from '../../shared-pdf/pdf-documento.util';

import {
  FilaConsultaReporte,
  MedicoResponsable,
  SumatoriaTipoAtencion,
} from '../../../shared/models/reporte-general.model';

// Nombres de mes en mayúsculas para el nombre del archivo
const MESES = [
  'ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO',
  'JULIO', 'AGOSTO', 'SEPTIEMBRE', 'OCTUBRE', 'NOVIEMBRE', 'DICIEMBRE',
];

// Logo que lleva el encabezado del PDF
const LOGO_INSTITUCIONAL = 'assets/img/logo-utm.png';

@Component({
  selector: 'app-tab-rdacaa',
  standalone: true,
  imports: [FormsModule, ButtonModule, InputTextModule, SelectModule],
  templateUrl: './tab-rdacaa.html',
})
export class TabRdacaaComponent {
  private service = inject(ReportesGeneralesService);
  private sanitizer = inject(DomSanitizer);
  private destroyRef = inject(DestroyRef);

  // Tabla oculta de la plantilla; es lo que se convierte a PDF, por eso solo existe mientras hay un reporte generado
  @ViewChild('captura')
  capturaRef?: ElementRef<HTMLElement>;

  // Fechas en formato ISO (aaaa-mm-dd) porque el input de tipo date entrega ese formato
  fechaInicio = '';
  fechaFin = '';

  tamanoHoja: 'A4' | 'A3' = 'A4';
  readonly tamanosHoja = [{ label: 'A4', value: 'A4' }, { label: 'A3', value: 'A3' }];

  generando = signal(false);
  errorValidacion = signal<string | null>(null);
  errorGeneracion = signal<string | null>(null);
  reporteGenerado = signal(false);

  // Datos que pinta la tabla oculta antes de convertirla a PDF
  filasConsulta = signal<FilaConsultaReporte[]>([]);
  medicoResponsable = signal<MedicoResponsable | null>(null);
  sumatoria = signal<SumatoriaTipoAtencion | null>(null);

  // URL ya saneada para el iframe; es null mientras se genera o si falló
  pdfUrl = signal<SafeResourceUrl | null>(null);

  // URL cruda del blob: la necesita la descarga y es la que se libera
  private pdfBlobUrl: string | null = null;

  // Nombre del archivo fijado al generar el PDF, para que no cambie si el usuario edita las fechas después
  private nombreArchivo = 'RDACAA.pdf';

  // Evita crear un blob nuevo si el componente se destruyó mientras se generaba el PDF
  private destruido = false;

  constructor() {
    // El componente que crea el blob URL es quien lo libera al destruirse, sin importar quién lo destruya
    this.destroyRef.onDestroy(() => {
      this.destruido = true;
      if (this.pdfBlobUrl) URL.revokeObjectURL(this.pdfBlobUrl);
    });
  }

  // Código del formato RDACAA: 1 primera vez, 2 subsecuente, guion si no aplica
  codigoPrevencion(f: FilaConsultaReporte): string {
    if (f.prevencionPrimera) return '1';
    if (f.prevencionSubsecuente) return '2';
    return '-';
  }

  codigoMorbilidad(f: FilaConsultaReporte): string {
    if (f.morbilidadPrimera) return '1';
    if (f.morbilidadSubsecuente) return '2';
    return '-';
  }

  // La tabla del PDF no debe imprimir "null" ni "undefined"
  formatearTexto(valor: string | null | undefined): string {
    return valor ?? '';
  }

  // Devuelve el mensaje de error o null si los filtros son válidos
  private validar(): string | null {
    if (!this.fechaInicio || !this.fechaFin) {
      return 'Selecciona fecha de inicio y fecha final.';
    }

    // Las fechas ISO se comparan bien como texto
    if (this.fechaInicio > this.fechaFin) {
      return 'La fecha de inicio no puede ser posterior a la fecha final.';
    }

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
        const filas = this.service.obtenerConsultasEnRango(
          this.fechaInicio,
          this.fechaFin,
        );

        this.filasConsulta.set(filas);
        this.medicoResponsable.set(this.service.obtenerMedicoResponsable());
        this.sumatoria.set(this.service.obtenerSumatoriaTipoAtencion(filas));

        this.generando.set(false);
        this.reporteGenerado.set(true);

        // La pausa deja que Angular pinte la tabla oculta antes de convertirla a PDF
        setTimeout(() => {
          this.generarBlob();
        }, 80);
      } catch (error: unknown) {
        console.error('Error obteniendo datos del RDACAA:', error);

        this.generando.set(false);
        this.reporteGenerado.set(false);

        this.errorGeneracion.set(
          `No fue posible obtener los datos del reporte. Detalle: ${
            error instanceof Error ? error.message : String(error)
          }`,
        );
      }
    }, 300);
  }

  private async generarBlob(): Promise<void> {
    const elemento = this.capturaRef?.nativeElement;

    if (!elemento) {
      this.errorGeneracion.set('No se encontró la estructura del reporte.');
      return;
    }

    try {
      const blob = await generarPdfDocumento(elemento, {
        tamanoHoja: this.tamanoHoja.toLowerCase() as 'a3' | 'a4',
        orientacion: 'landscape',
        repetirEncabezadoTabla: true,
        logoUrl: LOGO_INSTITUCIONAL,
        lineasEncabezado: [
          'UNIVERSIDAD TÉCNICA DE MANABÍ',
          'UNIDAD DE BIENESTAR ESTUDIANTIL',
          'REGISTRO DIARIO AUTOMATIZADO DE CONSULTAS Y ATENCIONES AMBULATORIAS',
          `CONSULTAS REGISTRADAS EN EL PERIODO: ${this.fechaInicio} A ${this.fechaFin}`,
        ],
      });

      // Si el componente se destruyó mientras se generaba, no se crea un blob que nadie liberaría
      if (this.destruido) return;

      this.pdfBlobUrl = URL.createObjectURL(blob);
      this.nombreArchivo = this.construirNombreArchivo();

      this.pdfUrl.set(
        this.sanitizer.bypassSecurityTrustResourceUrl(this.pdfBlobUrl),
      );
    } catch (error: unknown) {
      console.error('Error generando el PDF del RDACAA:', error);

      this.errorGeneracion.set(
        `No fue posible generar la vista previa. Detalle: ${
          error instanceof Error ? error.message : String(error)
        }`,
      );
    }
  }

  // El nombre sale del período con el que se generó el PDF, no de los campos actuales
  private construirNombreArchivo(): string {
    const [anio, mes] = this.fechaInicio.split('-');
    const nombreMes = MESES[Number(mes) - 1] ?? mes;

    return `RDACAA_${nombreMes}_${anio}.pdf`;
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
    if (!this.pdfBlobUrl) {
      return;
    }

    const enlace = document.createElement('a');
    enlace.href = this.pdfBlobUrl;
    enlace.download = this.nombreArchivo;
    enlace.click();
  }
}