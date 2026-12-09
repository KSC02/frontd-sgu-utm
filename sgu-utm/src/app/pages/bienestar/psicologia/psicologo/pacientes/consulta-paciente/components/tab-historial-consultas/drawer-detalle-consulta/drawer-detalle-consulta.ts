import { Component, computed, input, output } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { ConsultaHistorial } from '../../../../../shared/models/consulta-historial.model';

// Par etiqueta/valor; el valor puede faltar y la plantilla muestra un guion en ese caso
interface CampoConsulta {
  etiqueta: string;
  valor: string | null | undefined;
}

// Bloque de campos con título e ícono, listo para recorrerse en la plantilla
interface SeccionConsulta {
  titulo: string;
  icono: string;
  campos: CampoConsulta[];
}

@Component({
  selector: 'app-drawer-detalle-consulta',
  standalone: true,
  imports: [ButtonModule],
  templateUrl: './drawer-detalle-consulta.html',
})
export class DrawerDetalleConsultaComponent {
  // Es un signal porque el computed de abajo solo reacciona a signals
  consulta = input.required<ConsultaHistorial>();

  // El padre decide cuándo desmontar el drawer, aquí solo se avisa que se quiere cerrar
  cerrar = output<void>();

  // Los datos se arman aquí para que la plantilla solo los recorra
  secciones = computed<SeccionConsulta[]>(() => {
    const c = this.consulta();

    return [
      {
        titulo: 'Consulta',
        icono: 'pi pi-comment',
        campos: [
          { etiqueta: 'Motivo de consulta', valor: c.motivoConsulta },
          { etiqueta: 'Enfermedad o síntomas', valor: c.enfermedadSintomas },
        ],
      },
      {
        titulo: 'Evaluación clínica',
        icono: 'pi pi-heart-fill',
        campos: [
          { etiqueta: 'Diagnóstico', valor: c.diagnostico },
          { etiqueta: 'Tratamiento', valor: c.tratamiento },
        ],
      },
      {
        titulo: 'Seguimiento',
        icono: 'pi pi-eye',
        campos: [
          { etiqueta: 'Observaciones', valor: c.observaciones },
          { etiqueta: 'Recomendaciones', valor: c.recomendaciones },
        ],
      },
    ];
  });
}