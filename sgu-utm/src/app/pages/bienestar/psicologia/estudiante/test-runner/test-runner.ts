import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthSessionService } from '../../../../../core/auth/auth-session.service';
import { Evaluacion, EvaluacionesService } from '../../shared/services/evaluaciones.service';
import { TestCatalogService } from '../../shared/services/test.catalogo.service';
import {
  OpcionRespuesta,
  PreguntaTest,
  TestPsicologico,
} from '../../shared/interfaces/test.interface';
import { calcularFlujo, EstadoFlujo } from '../../shared/utils/flujo-test';

@Component({
  selector: 'app-test-runner',
  standalone: true,
  imports: [],
  templateUrl: './test-runner.html',
})
export class TestRunner {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly authSession = inject(AuthSessionService);
  private readonly evaluacionesService = inject(EvaluacionesService);
  private readonly catalogo = inject(TestCatalogService);

  // El :id de la ruta es el id de la evaluación asignada
  readonly evaluacion: Evaluacion | undefined = this.buscarEvaluacion();

  readonly test: TestPsicologico | undefined = this.evaluacion
    ? (this.catalogo.getById(this.evaluacion.testId) ?? undefined)
    : undefined;

  // Solo las preguntas que responde el estudiante
  readonly preguntas: PreguntaTest[] =
    this.test?.preguntas.filter((p) => (p.responde ?? 'estudiante') === 'estudiante') ?? [];

  // Valor puntuado de cada pregunta, es lo que usa el motor de calificación
  readonly respuestas = signal<Record<number, number>>({});

  // Opción elegida de cada pregunta; en casillas múltiples es la suma de (1 << id de opción) de las marcadas
  readonly elecciones = signal<Record<number, number>>({});

  // Textos libres: id de pregunta -> texto escrito
  readonly textos = signal<Partial<Record<number, string>>>({});

  // Pantalla actual cuando el test se divide en secciones
  private readonly seccionSolicitada = signal(0);

  // Estado del cierre anticipado: oculta las preguntas que ya no se aplican
  readonly flujo = computed<EstadoFlujo>(() =>
    this.test ? calcularFlujo(this.test, this.respuestas()) : { cerrado: false, omitidas: [] },
  );

  // Mensaje que explica el cierre anticipado, si el test lo define
  readonly mensajeCierre = computed(() => (this.flujo().cerrado ? this.flujo().mensaje : undefined));

  // Preguntas vigentes
  readonly visibles = computed<PreguntaTest[]>(() => {
    const omitidas = new Set(this.flujo().omitidas);
    return this.preguntas.filter((p) => !omitidas.has(p.id));
  });

  // Secciones que todavía tienen preguntas vigentes
  readonly secciones = computed(() =>
    (this.test?.secciones ?? []).filter((s) =>
      this.visibles().some((p) => p.id >= s.desde && p.id <= s.hasta),
    ),
  );

  // Posición de la sección actual, se ajusta si el cierre anticipado quita secciones
  readonly indiceSeccion = computed(() =>
    Math.min(this.seccionSolicitada(), Math.max(this.secciones().length - 1, 0)),
  );

  readonly seccionActual = computed(() => this.secciones()[this.indiceSeccion()]);

  // Sin secciones se muestran todas las preguntas juntas, como en los tests cortos
  readonly esUltima = computed(() => this.indiceSeccion() >= this.secciones().length - 1);

  // Preguntas que se ven en la pantalla actual
  readonly preguntasPantalla = computed<PreguntaTest[]>(() => {
    const seccion = this.seccionActual();
    if (!seccion) return this.visibles();

    return this.visibles().filter((p) => p.id >= seccion.desde && p.id <= seccion.hasta);
  });

  // Avance sobre las preguntas obligatorias vigentes
  readonly progreso = computed(() => {
    const obligatorias = this.visibles().filter((p) => p.requerida !== false);
    const hechas = obligatorias.filter((p) => this.respondida(p)).length;

    return { hechas, total: obligatorias.length };
  });

  // Porcentaje de avance para el anillo de progreso (0 si no hay obligatorias)
  readonly porcentaje = computed(() => {
    const { hechas, total } = this.progreso();
    return total === 0 ? 0 : Math.round((hechas / total) * 100);
  });

  readonly completo = computed(() => this.progreso().hechas === this.progreso().total);

  // La pantalla actual está lista para pasar a la siguiente
  readonly seccionLista = computed(() =>
    this.preguntasPantalla()
      .filter((p) => p.requerida !== false)
      .every((p) => this.respondida(p)),
  );

  constructor() {
    // Si la evaluación no existe o no es de este estudiante, vuelve a la lista
    if (!this.evaluacion || !this.test) this.volver();
  }

  // Opción única: guarda el valor puntuado y la opción elegida
  elegir(preguntaId: number, opcion: OpcionRespuesta): void {
    this.respuestas.update((actuales) => ({ ...actuales, [preguntaId]: opcion.valor }));
    this.elecciones.update((actuales) => ({ ...actuales, [preguntaId]: opcion.id }));
  }

  // Casillas múltiples: marca o desmarca una opción, el valor guardado es la suma de las marcadas
  alternar(pregunta: PreguntaTest, opcion: OpcionRespuesta): void {
    const marcasAntes = this.elecciones()[pregunta.id] ?? 0;
    const marcas = marcasAntes ^ (1 << opcion.id);
    const valor = (pregunta.opciones ?? [])
      .filter((o) => (marcas & (1 << o.id)) !== 0)
      .reduce((suma, o) => suma + o.valor, 0);

    this.elecciones.update((actuales) => ({ ...actuales, [pregunta.id]: marcas }));
    this.respuestas.update((actuales) => ({ ...actuales, [pregunta.id]: valor }));
  }

  estaMarcada(pregunta: PreguntaTest, opcion: OpcionRespuesta): boolean {
    return ((this.elecciones()[pregunta.id] ?? 0) & (1 << opcion.id)) !== 0;
  }

  escribir(preguntaId: number, texto: string): void {
    this.textos.update((actuales) => ({ ...actuales, [preguntaId]: texto }));
  }

  siguiente(): void {
    if (this.seccionLista()) this.seccionSolicitada.set(this.indiceSeccion() + 1);
  }

  anterior(): void {
    this.seccionSolicitada.set(Math.max(this.indiceSeccion() - 1, 0));
  }

  entregar(): void {
    if (!this.evaluacion || !this.test || !this.completo()) return;

    // Solo se guarda lo vigente, lo que quedó oculto por el cierre anticipado se descarta
    const vigentes = new Set(this.visibles().map((p) => p.id));
    const soloVigentes = (mapa: Record<number, number>): Record<number, number> =>
      Object.fromEntries(Object.entries(mapa).filter(([id]) => vigentes.has(Number(id))));

    // Los textos vacíos no se guardan
    const textosVigentes: Record<number, string> = {};
    for (const [id, texto] of Object.entries(this.textos())) {
      const limpio = (texto ?? '').trim();
      if (vigentes.has(Number(id)) && limpio !== '') textosVigentes[Number(id)] = limpio;
    }

    // Todo test queda en revisión: el psicólogo lo recibe y lo cierra
    this.evaluacionesService.entregar(
      this.evaluacion.id,
      soloVigentes(this.respuestas()),
      true,
      soloVigentes(this.elecciones()),
      textosVigentes,
    );
    this.volver();
  }

  volver(): void {
    this.router.navigate(['/estudiante/evaluaciones']);
  }

  // Una pregunta de texto se responde escribiendo, las demás eligiendo
  private respondida(pregunta: PreguntaTest): boolean {
    return pregunta.tipoRespuesta === 'texto'
      ? (this.textos()[pregunta.id] ?? '').trim() !== ''
      : this.respuestas()[pregunta.id] !== undefined;
  }

  // Solo permite abrir evaluaciones propias y todavía sin entregar
  private buscarEvaluacion(): Evaluacion | undefined {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    const pacienteId = this.authSession.user()?.pacienteId;
    const evaluacion = this.evaluacionesService.obtenerPorId(id);

    return evaluacion && evaluacion.pacienteId === pacienteId && evaluacion.estado === 'Asignada'
      ? evaluacion
      : undefined;
  }
}