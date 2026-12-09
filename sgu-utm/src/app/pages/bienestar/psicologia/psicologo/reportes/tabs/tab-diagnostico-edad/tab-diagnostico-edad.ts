import { Component, DestroyRef, ElementRef, ViewChild, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ReportesGeneralesService } from '../../../shared/services/reportes-generales.service';
import { generarPdfDocumento } from '../../shared-pdf/pdf-documento.util';
import { FilaDiagnosticoEdadDetalle, ConteoRangosEdad } from '../../../shared/models/reporte-general.model';

// Fila de sexo ya lista para la tabla: una por cada sexo dentro de un diagnóstico
interface FilaSexoVista {
  sexo: 'HOMBRES' | 'MUJERES';
  valores: number[];
  total: number;
}

// Un diagnóstico con sus dos filas de sexo; la plantilla las agrupa con un rowspan
interface DiagnosticoVista {
  diagnostico: string;
  filas: FilaSexoVista[];
}

// Encabezados de las columnas de edad; el orden debe coincidir con ORDEN_CLAVES
const ETIQUETAS_GRUPOS = [
  'MENOS DE 1',
  '1 - 4',
  '5 - 9',
  '10 - 14',
  '15 - 19',
  '20 - 39',
  '40 - 64',
  'MAS DE 65',
];

// Claves del modelo en el mismo orden que ETIQUETAS_GRUPOS, la correspondencia es por posición
const ORDEN_CLAVES: (keyof ConteoRangosEdad)[] = [
  'menosDe1',
  'de1a4',
  'de5a9',
  'de10a14',
  'de15a19',
  'de20a39',
  'de40a64',
  'masDe65',
];

// Nombres de mes en mayúsculas para el nombre del archivo
const MESES = [
  'ENERO',
  'FEBRERO',
  'MARZO',
  'ABRIL',
  'MAYO',
  'JUNIO',
  'JULIO',
  'AGOSTO',
  'SEPTIEMBRE',
  'OCTUBRE',
  'NOVIEMBRE',
  'DICIEMBRE',
];

// Logo que lleva el encabezado del PDF
const LOGO_INSTITUCIONAL = 'assets/img/logo-utm.png';

// Convierte el conteo por rango del modelo en una lista ordenada igual que las columnas
function aValores(conteo: ConteoRangosEdad): number[] {
  return ORDEN_CLAVES.map((clave) => conteo[clave]);
}

@Component({
  selector: 'app-tab-diagnostico-edad',
  standalone: true,
  imports: [FormsModule, ButtonModule, InputTextModule, SelectModule],
  templateUrl: './tab-diagnostico-edad.html',
})
export class TabDiagnosticoEdadComponent {
  readonly tamanosHoja = [{ label: 'A4', value: 'A4' }, { label: 'A3', value: 'A3' }];

  private service = inject(ReportesGeneralesService);
  private sanitizer = inject(DomSanitizer);
  private destroyRef = inject(DestroyRef);

  // Tabla oculta de la plantilla; es lo que se convierte a PDF, por eso solo existe mientras hay un reporte generado
  @ViewChild('captura')
  capturaRef?: ElementRef<HTMLElement>;

  // --- Datos del reporte ---
  readonly gruposEdad = ETIQUETAS_GRUPOS;

  // Fechas en formato ISO (aaaa-mm-dd) porque el input de tipo date entrega ese formato
  fechaInicio = '';
  fechaFin = '';

  tamanoHoja: 'A4' | 'A3' = 'A3';

  generando = signal(false);
  errorValidacion = signal<string | null>(null);
  errorGeneracion = signal<string | null>(null);
  reporteGenerado = signal(false);

  // Datos que pinta la tabla oculta antes de convertirla a PDF
  diagnosticos = signal<DiagnosticoVista[]>([]);

  // URL ya saneada para el iframe; es null mientras se genera o si falló
  pdfUrl = signal<SafeResourceUrl | null>(null);

  // URL cruda del blob: la necesita la descarga y es la que se libera
  private pdfBlobUrl: string | null = null;

  // Nombre del archivo fijado al generar el PDF, para que no cambie si el usuario edita las fechas después
  private nombreArchivo = 'DIAGNOSTICOS_SEGUN_EDADES.pdf';

  // Evita crear un blob nuevo si el componente se destruyó mientras se generaba el PDF
  private destruido = false;

  constructor() {
    // El componente que crea el blob URL es quien lo libera al destruirse, sin importar quién lo destruya
    this.destroyRef.onDestroy(() => {
      this.destruido = true;
      if (this.pdfBlobUrl) URL.revokeObjectURL(this.pdfBlobUrl);
    });
  }

  // --- Formato ---

  // La tabla del PDF no debe imprimir "null" ni "undefined"
  formatearValor(valor: number | null | undefined): string {
    if (valor === null || valor === undefined) {
      return '';
    }
    return String(valor);
  }

  // --- Validación ---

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

  // --- Generar reporte ---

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
        const filas = this.service.obtenerDiagnosticosPorEdad(this.fechaInicio, this.fechaFin);
        const datos = this.transformar(filas);
        this.diagnosticos.set(datos);
        this.generando.set(false);
        this.reporteGenerado.set(true);

        // La pausa deja que Angular pinte la tabla oculta antes de convertirla a PDF
        setTimeout(() => {
          this.generarBlob();
        }, 80);
      } catch (error: unknown) {
        console.error('Error obteniendo datos de diagnóstico por edad:', error);
        this.generando.set(false);
        this.reporteGenerado.set(false);
        this.errorGeneracion.set(
          `No fue posible obtener los datos del reporte. Detalle: ${error instanceof Error ? error.message : String(error)}`,
        );
      }
    }, 300);
  }

  // --- Transformación de datos ---

  // Cada diagnóstico del servicio se convierte en dos filas (hombres y mujeres) con sus valores en orden de columna
  private transformar(filas: FilaDiagnosticoEdadDetalle[]): DiagnosticoVista[] {
    return filas.map((fila) => ({
      diagnostico: fila.diagnostico.toUpperCase(),
      filas: [
        {
          sexo: 'HOMBRES',
          valores: aValores(fila.hombres),
          total: fila.totalHombres,
        },
        {
          sexo: 'MUJERES',
          valores: aValores(fila.mujeres),
          total: fila.totalMujeres,
        },
      ],
    }));
  }

  // --- Generación del PDF ---

  private async generarBlob(): Promise<void> {
    const elemento = this.capturaRef?.nativeElement;
    if (!elemento) {
      this.errorGeneracion.set('No se encontró la estructura del reporte.');
      return;
    }
    try {
      const blob = await generarPdfDocumento(elemento, {
        tamanoHoja: this.tamanoHoja.toLowerCase() as 'a4' | 'a3',
        orientacion: 'portrait',
        colorEncabezadoTabla: '#CED7F6',
        repetirEncabezadoTabla: true,
        logoUrl: LOGO_INSTITUCIONAL,
        lineasEncabezado: [
          'UNIVERSIDAD TÉCNICA DE MANABÍ',
          'UNIDAD DE BIENESTAR ESTUDIANTIL',
          'REPORTE DE DIAGNOSTICOS SEGUN EDADES',
        ],
      });

      // Si el componente se destruyó mientras se generaba, no se crea un blob que nadie liberaría
      if (this.destruido) return;

      this.pdfBlobUrl = URL.createObjectURL(blob);
      this.nombreArchivo = this.construirNombreArchivo();
      this.pdfUrl.set(this.sanitizer.bypassSecurityTrustResourceUrl(this.pdfBlobUrl));
    } catch (error: unknown) {
      // El detalle completo queda en la consola (F12) además del resumen en la alerta
      console.error('Error generando el PDF de diagnóstico por edad:', error);
      this.errorGeneracion.set(
        `No fue posible generar la vista previa. Detalle: ${error instanceof Error ? error.message : String(error)}`,
      );
    }
  }

  // El nombre sale del período con el que se generó el PDF, no de los campos actuales
  private construirNombreArchivo(): string {
    const [anio, mes] = this.fechaInicio.split('-');
    const nombreMes = MESES[Number(mes) - 1] ?? mes;

    return `DIAGNOSTICOS_SEGUN_EDADES_${nombreMes}_${anio}.pdf`;
  }

  // --- Liberar el PDF anterior ---

  // Libera el PDF anterior antes de generar otro para no acumular blobs en memoria
  private liberarPdfAnterior(): void {
    if (this.pdfBlobUrl) {
      URL.revokeObjectURL(this.pdfBlobUrl);
      this.pdfBlobUrl = null;
    }
    this.pdfUrl.set(null);
  }

  // --- Descargar PDF ---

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