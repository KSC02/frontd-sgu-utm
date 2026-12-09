import { Component, DestroyRef, ElementRef, ViewChild, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { ReportesGeneralesService } from '../../../shared/services/reportes-generales.service';
import { generarPdfDocumento } from '../../shared-pdf/pdf-documento.util';
import {
  ConsolidadoMensual,
  FormatoCero,
} from './consolidado-mensual/models/consolidado-mensual.model';

// Logo del encabezado del PDF; ruta relativa como en los demás reportes para que funcione con cualquier base href
const LOGO_INSTITUCIONAL = 'assets/img/logo-utm.png';

@Component({
  selector: 'app-tab-consolidado-mensual',
  standalone: true,
  imports: [FormsModule, ButtonModule, InputTextModule, SelectModule],
  templateUrl: './tab-consolidado-mensual.html',
})
export class TabConsolidadoMensualComponent {
  readonly tamanosHoja = [{ label: 'A4', value: 'A4' }, { label: 'A3', value: 'A3' }];

  private service = inject(ReportesGeneralesService);
  private sanitizer = inject(DomSanitizer);
  private destroyRef = inject(DestroyRef);

  // Tabla oculta de la plantilla; es lo que se convierte a PDF, por eso solo existe mientras hay un reporte generado
  @ViewChild('captura')
  capturaRef?: ElementRef<HTMLElement>;

  // Mes elegido en formato aaaa-mm, que es lo que entrega el input de tipo month
  mesAnio = '';
  tamanoHoja: 'A4' | 'A3' = 'A4';

  generando = signal(false);
  errorValidacion = signal<string | null>(null);
  errorGeneracion = signal<string | null>(null);
  reporteGenerado = signal(false);

  // Datos del consolidado ya listos para la tabla oculta y el nombre del archivo
  datos = signal<ConsolidadoMensual | null>(null);

  // URL ya saneada para el iframe; es null mientras se genera o si falló
  pdfUrl = signal<SafeResourceUrl | null>(null);

  // URL cruda del blob: la necesita la descarga y es la que se libera
  private pdfBlobUrl: string | null = null;

  // Evita crear un blob nuevo si el componente se destruyó mientras se generaba el PDF
  private destruido = false;

  // Números de día del mes generado; se calcula una vez y no en cada revisión de la plantilla
  dias = computed(() => Array.from({ length: this.datos()?.diasEnMes ?? 0 }, (_, i) => i + 1));

  constructor() {
    // El componente que crea el blob URL es quien lo libera al destruirse, sin importar quién lo destruya
    this.destroyRef.onDestroy(() => {
      this.destruido = true;
      if (this.pdfBlobUrl) URL.revokeObjectURL(this.pdfBlobUrl);
    });
  }

  // Un valor en cero se muestra según el formato de su sección: "0", vacío o guion
  formatearValor(valor: number, formato: FormatoCero = 'guion'): string {
    if (valor !== 0) {
      return String(valor);
    }
    switch (formato) {
      case 'cero':
        return '0';
      case 'vacio':
        return '';
      case 'guion':
      default:
        return '-';
    }
  }

  generarReporte(): void {
    if (!this.mesAnio) {
      this.errorValidacion.set('Selecciona el mes y año del reporte.');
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
        const reporte = this.service.obtenerConsolidadoMensualParaPdf(this.mesAnio);
        this.datos.set(reporte);
        this.generando.set(false);
        this.reporteGenerado.set(true);

        // La pausa deja que Angular pinte la tabla oculta antes de convertirla a PDF
        setTimeout(() => {
          this.generarBlob();
        }, 150);
      } catch (error: unknown) {
        console.error('Error obteniendo datos del consolidado mensual:', error);
        this.generando.set(false);
        this.errorGeneracion.set(
          `No fue posible generar el reporte. Detalle: ${error instanceof Error ? error.message : String(error)}`,
        );
      }
    }, 300);
  }

  private async generarBlob(): Promise<void> {
    const elemento = this.capturaRef?.nativeElement;
    const datos = this.datos();

    // Sin la tabla oculta no hay nada que convertir; se avisa en lugar de dejar la pantalla cargando para siempre
    if (!elemento || !datos) {
      this.errorGeneracion.set('No se encontró la estructura del reporte.');
      return;
    }

    try {
      const blob = await generarPdfDocumento(elemento, {
        tamanoHoja: this.tamanoHoja.toLowerCase() as 'a3' | 'a4',
        // Vertical; con 31 días las columnas de día quedan angostas en A4 y A3 da más espacio
        orientacion: 'portrait',
        repetirEncabezadoTabla: true,
        colorEncabezadoTabla: '#CED7F6',
        lineasEncabezado: [
          datos.institucion,
          datos.unidad,
          `CONSOLIDADO MENSUAL: ${datos.nombreMes} DEL ${datos.anio}`,
          `${datos.profesional} (${datos.especialidad}.)`,
        ],
        logoUrl: LOGO_INSTITUCIONAL,
      });

      // Si el componente se destruyó mientras se generaba, no se crea un blob que nadie liberaría
      if (this.destruido) return;

      this.pdfBlobUrl = URL.createObjectURL(blob);
      this.pdfUrl.set(this.sanitizer.bypassSecurityTrustResourceUrl(this.pdfBlobUrl));
    } catch (error: unknown) {
      console.error('Error generando PDF:', error);
      this.errorGeneracion.set(
        `No fue posible generar la vista previa del PDF. ${error instanceof Error ? error.message : String(error)}`,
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
    const url = this.pdfBlobUrl;
    const datos = this.datos();
    if (!url || !datos) {
      return;
    }

    // El nombre sale de lo generado y no del campo de mes, para que no cambie si el usuario lo edita después
    const enlace = document.createElement('a');
    enlace.href = url;
    enlace.download = `CONSOLIDADO_MENSUAL_${datos.nombreMes}_${datos.anio}.pdf`;
    enlace.click();
  }
}