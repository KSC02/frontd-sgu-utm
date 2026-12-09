import { Component, EventEmitter, Input, OnInit, Output, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { RadioButtonModule } from 'primeng/radiobutton';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';

import { Evaluacion, EvaluacionesService } from '../../../../../../../shared/services/evaluaciones.service';
import { ESTRATEGIAS } from '../../../../../../../shared/services/estrategias.registry';
import { TestCatalogService } from '../../../../../../../shared/services/test.catalogo.service';
import { ResultadoCalculo } from '../../../../../../../shared/interfaces/resultado.interface';
import {
  OpcionRespuesta,
  PreguntaTest,
  SubescalaTest,
  TestPsicologico,
} from '../../../../../../../shared/interfaces/test.interface';
import { textoRespuesta } from '../../../../../../../shared/utils/respuestas-vista';

// Una fila de la tabla de respuestas del estudiante
interface FilaRespuesta {
  id: number;
  texto: string;
  respuesta: string;
  // Color de la subescala a la que pertenece el ítem, si el test las tiene
  color: string | null;
}

@Component({
  selector: 'app-revision-test',
  standalone: true,
  imports: [FormsModule, ButtonModule, RadioButtonModule, TableModule, TagModule],
  templateUrl: './revision-test.html',
})
export class RevisionTestComponent implements OnInit {
  private evaluacionesService = inject(EvaluacionesService);
  private catalogoService = inject(TestCatalogService);

  @Input({ required: true }) evaluacion!: Evaluacion;
  @Input() pacienteNombre = 'Paciente';

  @Output() cerrar = new EventEmitter<void>();

  // Avisa con el nombre del test cuando la evaluación queda revisada
  @Output() revisada = new EventEmitter<string>();

  // Estos datos no cambian mientras el cuadro está abierto, por eso se arman una sola vez
  test: TestPsicologico | undefined;
  filas: FilaRespuesta[] = [];
  leyenda: SubescalaTest[] = [];
  preguntasPsicologo: PreguntaTest[] = [];
  fechaEntrega = '—';

  // Lo que la psicóloga elige en sus ítems: el valor puntuado, que es lo que usa el cálculo
  private seleccion = signal<Record<number, number>>({});

  // La opción elegida en cada ítem, que es lo que necesitan los radios para marcarse
  seleccionIds = signal<Record<number, number>>({});

  // Resultado con las respuestas del estudiante más las de la psicóloga, antes de marcar
  resultado = computed<ResultadoCalculo | null>(() => {
    const estrategia = ESTRATEGIAS[this.evaluacion.testId];
    if (!estrategia) return null;

    return estrategia.calcular({ ...this.evaluacion.respuestas, ...this.seleccion() }, this.evaluacion.datos);
  });

  // Cuadros de color de cada subescala, solo cuando el resultado está completo
  subescalasResultado = computed(() => {
    const r = this.resultado();
    if (!r?.completo) return [];

    return (this.test?.subescalas ?? []).map((s) => ({
      nombre: s.nombre,
      color: s.color,
      puntos: r.subpuntajes?.[s.id] ?? 0,
      nivel: r.nivelesSubescala?.[s.id],
    }));
  });

  // Ítems de la psicóloga que aún no tienen respuesta; el pie del panel lo muestra
  itemsPendientes = computed(
    () => this.preguntasPsicologo.filter((p) => this.seleccion()[p.id] === undefined).length,
  );

  // Se puede marcar cuando contestó todos sus ítems y el resultado quedó completo
  puedeMarcar = computed(() => this.resultado()?.completo === true && this.itemsPendientes() === 0);

  ngOnInit(): void {
    this.test = this.catalogoService.getById(this.evaluacion.testId) ?? undefined;

    const preguntas = this.test?.preguntas ?? [];
    this.preguntasPsicologo = preguntas.filter((p) => p.responde === 'psicologo');
    this.leyenda = this.test?.subescalas ?? [];
    this.fechaEntrega = this.formatearFecha(this.evaluacion.fechaEntrega);

    // Solo las preguntas del estudiante que tienen respuesta, en el orden del test
    this.filas = preguntas
      .filter((p) => p.responde !== 'psicologo')
      .flatMap((p) => {
        const respuesta = textoRespuesta(this.evaluacion, p);
        return respuesta === null
          ? []
          : [{ id: p.id, texto: p.texto, respuesta, color: this.colorDe(p.id) }];
      });
  }

  elegir(pregunta: PreguntaTest, opcion: OpcionRespuesta): void {
    this.seleccion.update((actual) => ({ ...actual, [pregunta.id]: opcion.valor }));
    this.seleccionIds.update((actual) => ({ ...actual, [pregunta.id]: opcion.id }));
  }

  // El radio entrega el id de la opción; aquí se busca la opción completa para guardar también su valor
  elegirPorId(pregunta: PreguntaTest, opcionId: number): void {
    const opcion = pregunta.opciones?.find((item) => item.id === opcionId);
    if (opcion) this.elegir(pregunta, opcion);
  }

  // Guarda los ítems de la psicóloga y pasa la evaluación a Completada; recién después avisa al padre
// Guarda los ítems de la psicóloga y completa la evaluación; recién después avisa al padre
marcar(): void {
  if (!this.puedeMarcar()) return;

  this.evaluacionesService.completar(this.evaluacion.id, this.seleccion());
  this.revisada.emit(this.test?.nombre ?? this.evaluacion.testId);
}

  private colorDe(preguntaId: number): string | null {
    return this.test?.subescalas?.find((s) => s.preguntas.includes(preguntaId))?.color ?? null;
  }

  // Convierte "2026-11-11T..." a "11/11/2026" sin pasar por Date para evitar desfases de zona horaria
  formatearFecha(iso?: string): string {
    if (!iso) return '—';
    const [anio, mes, dia] = iso.split('T')[0].split('-');
    return `${dia}/${mes}/${anio}`;
  }
}