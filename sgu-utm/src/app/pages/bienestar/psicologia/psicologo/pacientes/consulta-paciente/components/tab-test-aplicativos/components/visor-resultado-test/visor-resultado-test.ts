import {
  Component,
  DestroyRef,
  EventEmitter,
  Input,
  OnInit,
  Output,
  inject,
  signal,
} from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { Evaluacion } from '../../../../../../../shared/services/evaluaciones.service';
import { ESTRATEGIAS } from '../../../../../../../shared/services/estrategias.registry';
import { TestPsicologico } from '../../../../../../../shared/interfaces/test.interface';
import { generarPdfTest } from '../../../../../../../shared/utils/pdf-test.util';

// Logo que lleva el encabezado del PDF
const LOGO_INSTITUCIONAL = 'assets/img/logo-utm.png';

@Component({
  selector: 'app-visor-resultado-test',
  standalone: true,
  imports: [ButtonModule],
  templateUrl: './visor-resultado-test.html',
  // Escape cierra el visor, expectativa estándar en cualquier diálogo
  host: { '(document:keydown.escape)': 'cerrarModal()' },
})
export class VisorResultadoTestComponent implements OnInit {
  private readonly sanitizer = inject(DomSanitizer);
  private readonly destroyRef = inject(DestroyRef);

  @Input({ required: true }) evaluacion!: Evaluacion;
  @Input({ required: true }) test!: TestPsicologico;
  @Input({ required: true }) pacienteNombre!: string;
  @Input({ required: true }) pacienteCedula!: string;

  // El padre decide cuándo desmontar el visor, aquí solo se avisa que se quiere cerrar
  @Output() cerrar = new EventEmitter<void>();

  generandoPdf = signal(false);
  errorGeneracion = signal<string | null>(null);

  // URL ya saneada para el iframe; es null mientras se genera o si falló
  pdfUrl = signal<SafeResourceUrl | null>(null);

  // URL cruda del blob: la necesita la descarga y es la que se libera al destruir
  private pdfBlobUrl: string | null = null;

  // Evita crear un blob nuevo si el visor se cerró mientras se generaba el PDF
  private destruido = false;

  constructor() {
    // El componente que crea el blob URL es quien lo libera al destruirse, sin importar quién lo destruya
    this.destroyRef.onDestroy(() => {
      this.destruido = true;
      if (this.pdfBlobUrl) URL.revokeObjectURL(this.pdfBlobUrl);
    });
  }

  ngOnInit(): void {
    void this.generarBlob();
  }

  private async generarBlob(): Promise<void> {
    this.generandoPdf.set(true);

    try {
      // El resultado se calcula con el motor de este test, igual que en la tabla y en la revisión
      const estrategia = ESTRATEGIAS[this.test.id];
      if (!estrategia) throw new Error(`No hay motor de calificación para "${this.test.id}".`);

      const resultado = estrategia.calcular(this.evaluacion.respuestas, this.evaluacion.datos);

      const blob = await generarPdfTest(
        {
          test: this.test,
          evaluacion: this.evaluacion,
          resultado,
          pacienteNombre: this.pacienteNombre,
          pacienteCedula: this.pacienteCedula,
        },
        { logoUrl: LOGO_INSTITUCIONAL, colorEncabezadoTabla: '#CED7F6' },
      );

      // Si el visor se cerró mientras se generaba, no se crea un blob que nadie liberaría
      if (this.destruido) return;

      this.pdfBlobUrl = URL.createObjectURL(blob);
      this.pdfUrl.set(this.sanitizer.bypassSecurityTrustResourceUrl(this.pdfBlobUrl));
    } catch (error: unknown) {
      this.errorGeneracion.set(
        `No fue posible generar la vista previa. Detalle: ${error instanceof Error ? error.message : String(error)}`,
      );
    } finally {
      this.generandoPdf.set(false);
    }
  }

  // Limpia el error para volver al estado de carga y lo intenta de nuevo
  reintentar(): void {
    this.errorGeneracion.set(null);
    void this.generarBlob();
  }

  descargarPdf(): void {
    if (!this.pdfBlobUrl) return;
    const enlace = document.createElement('a');
    enlace.href = this.pdfBlobUrl;
    enlace.download = `${this.test.id}_${this.pacienteCedula}.pdf`;
    enlace.click();
  }

  cerrarModal(): void {
    this.cerrar.emit();
  }
}