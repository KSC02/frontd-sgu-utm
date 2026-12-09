import { Component, Input, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import {
  EstadoEvaluacion,
  Evaluacion,
  EvaluacionesService,
} from '../../../../../shared/services/evaluaciones.service';
import { ESTRATEGIAS } from '../../../../../shared/services/estrategias.registry';
import { TestCatalogService } from '../../../../../shared/services/test.catalogo.service';
import { DatosEvaluacion, TestPsicologico } from '../../../../../shared/interfaces/test.interface';
import {
  FilaTablaInterpretacion,
  tablaInterpretacion,
  textoInterpretacion,
} from '../../../../../shared/utils/interpretacion-vista';
import { PacientesService } from '../../../../shared/services/pacientes.service';
import { ModalInterpretacionComponent } from './modal-interpretacion/modal-interpretacion';
import { RevisionTestComponent } from './components/revision-test/revision-test';
import { VisorResultadoTestComponent } from './components/visor-resultado-test/visor-resultado-test';

// Fila ya resuelta para la tabla: une la evaluación con su test, puntaje e interpretación
interface FilaResultado {
  evaluacion: Evaluacion;
  test: TestPsicologico | undefined;
  estado: EstadoEvaluacion;
  // Solo las evaluaciones completadas tienen puntaje e interpretación
  puntaje: number | null;
  interpretacion: string | null;
  // Alerta de riesgo del test, se ve desde que está en revisión
  alerta: boolean;
}

const OPCIONES_SEXO = [{ label: 'Masculino', value: 'masculino' }, { label: 'Femenino', value: 'femenino' }];
const OPCIONES_GRUPO_EDAD = [
  { label: 'Adolescente', value: 'adolescente' },
  { label: 'Universitario', value: 'universitario' },
  { label: 'Adulto', value: 'adulto' },
];

@Component({
  selector: 'app-tab-test-aplicativos',
  standalone: true,
  imports: [
    FormsModule,
    ButtonModule,
    SelectModule,
    TableModule,
    TagModule,
    ModalInterpretacionComponent,
    RevisionTestComponent,
    VisorResultadoTestComponent,
  ],
  templateUrl: './tab-test-aplicativos.html',
})
export class TabTestAplicativosComponent {
  private evaluacionesService = inject(EvaluacionesService);
  private pacientesService = inject(PacientesService);
  private catalogoService = inject(TestCatalogService);

  // El id del paciente es una señal para que los resultados se actualicen solos al cambiar
  private readonly idPaciente = signal(0);

  @Input({ required: true })
  set pacienteId(valor: number) {
    this.idPaciente.set(valor);
  }
  get pacienteId(): number {
    return this.idPaciente();
  }

  readonly catalogo = this.catalogoService.getAll();
  readonly opcionesSexo = OPCIONES_SEXO;
  readonly opcionesGrupoEdad = OPCIONES_GRUPO_EDAD;

  testIdSeleccionado = signal<string>('');

  // Mensaje del aviso verde, sirve para asignar y para revisar
  mensajeAsignado = signal<string | null>(null);

  // Temporizador del aviso; se guarda para poder cancelarlo si llega otro mensaje antes de tiempo
  private temporizadorAviso?: ReturnType<typeof setTimeout>;

  filaInterpretacion = signal<FilaResultado | null>(null);

  filaRevision = signal<FilaResultado | null>(null);

  filaVisorPdf = signal<FilaResultado | null>(null);

  // Es un computed para que la plantilla lo lea varias veces sin repetir la búsqueda del paciente
  datosPaciente = computed(() => {
    const p = this.pacientesService.obtenerPorId(this.idPaciente());
    return { nombre: p?.nombre ?? 'Paciente', cedula: p?.cedula ?? '—' };
  });

  testSeleccionado = computed<TestPsicologico | undefined>(() =>
    this.testIdSeleccionado()
      ? (this.catalogoService.getById(this.testIdSeleccionado()) ?? undefined)
      : undefined,
  );

  // Sexo y grupo de edad, para los tests que se interpretan con normas
  sexoSeleccionado = signal<DatosEvaluacion['genero'] | ''>('');
  grupoSeleccionado = signal<DatosEvaluacion['grupo']>('universitario');

  requiereDatos = computed(() => this.testSeleccionado()?.requiereDatos === true);

  // Los tests con normas piden elegir el sexo antes de asignar
  puedeAsignar = computed(
    () => !this.yaAsignadoPendiente() && (!this.requiereDatos() || this.sexoSeleccionado() !== ''),
  );

  // La tabla sale de las mismas constantes que usa el motor de calificación de cada test
  rangosInterpretacion = computed<FilaTablaInterpretacion[]>(() => {
    const t = this.testSeleccionado();
    return t ? tablaInterpretacion(t.id) : [];
  });

  // Tests de este paciente que siguen en curso (asignados o en revisión), para no duplicar la asignación
  private idsEnCurso = computed(() =>
    this.evaluacionesService
      .obtenerPorPaciente(this.idPaciente())
      .filter((e) => e.estado === 'Asignada' || e.estado === 'En revisión')
      .map((e) => e.testId),
  );

  yaAsignadoPendiente = computed(() => this.idsEnCurso().includes(this.testIdSeleccionado()));

  // Se recalcula sola cuando el estudiante entrega o cuando cambia el paciente, la más reciente primero
  resultados = computed<FilaResultado[]>(() =>
    [...this.evaluacionesService.obtenerPorPaciente(this.idPaciente())]
      .sort((a, b) => b.fechaAsignacion.localeCompare(a.fechaAsignacion) || b.id - a.id)
      .map((evaluacion) => this.armarFila(evaluacion)),
  );

  private armarFila(evaluacion: Evaluacion): FilaResultado {
    const test = this.catalogoService.getById(evaluacion.testId) ?? undefined;
    const fila: FilaResultado = {
      evaluacion,
      test,
      estado: evaluacion.estado,
      puntaje: null,
      interpretacion: null,
      alerta: false,
    };

    const estrategia = ESTRATEGIAS[evaluacion.testId];
    if (!test || !estrategia || evaluacion.estado === 'Asignada') return fila;

    // El resultado se calcula al mostrarlo con el motor de cada test
    const resultado = estrategia.calcular(evaluacion.respuestas, evaluacion.datos);

    // La alerta se ve desde que está en revisión, antes de abrir el cuadro
    const alerta = resultado.completo && resultado.alertaRiesgo === true;

    // Solo las completadas muestran puntaje e interpretación
    if (evaluacion.estado !== 'Completada' || !resultado.completo) return { ...fila, alerta };

    return {
      ...fila,
      alerta,
      puntaje: resultado.total,
      interpretacion: textoInterpretacion(test, resultado),
    };
  }

  // Muestra un aviso 3 segundos; si ya había uno, cancela su temporizador para que no borre el nuevo
  private mostrarAviso(texto: string): void {
    clearTimeout(this.temporizadorAviso);
    this.mensajeAsignado.set(texto);
    this.temporizadorAviso = setTimeout(() => this.mensajeAsignado.set(null), 3000);
  }

  asignarTest(): void {
    const t = this.testSeleccionado();
    if (!t || !this.puedeAsignar()) return;

    // El sexo y el grupo solo se guardan en los tests que los necesitan
    const genero = this.sexoSeleccionado();
    const datos: DatosEvaluacion | undefined =
      t.requiereDatos && genero !== '' ? { genero, grupo: this.grupoSeleccionado() } : undefined;

    this.evaluacionesService.asignar(t.id, this.pacienteId, datos);

    this.mostrarAviso(`"${t.nombre}" fue asignado al estudiante correctamente.`);
  }

  abrirVisorPdf(fila: FilaResultado): void {
    if (fila.puntaje === null || !fila.test) return;
    this.filaVisorPdf.set(fila);
  }

  cerrarVisorPdf(): void {
    this.filaVisorPdf.set(null);
  }

  abrirRevision(fila: FilaResultado): void {
    if (fila.estado !== 'En revisión') return;
    this.filaRevision.set(fila);
  }

  cerrarRevision(): void {
    this.filaRevision.set(null);
  }

  // El cuadro avisa cuando la psicóloga marca la evaluación como revisada
  alRevisar(nombreTest: string): void {
    this.filaRevision.set(null);
    this.mostrarAviso(`"${nombreTest}" fue marcado como revisado.`);
  }

  abrirInterpretacion(fila: FilaResultado): void {
    if (fila.puntaje === null) return;
    this.filaInterpretacion.set(fila);
  }

  cerrarInterpretacion(): void {
    this.filaInterpretacion.set(null);
  }

  // Convierte "2026-11-11T..." a "11/11/2026" sin pasar por Date para evitar desfases de zona horaria
  formatearFecha(iso?: string): string {
    if (!iso) return '—';
    const [anio, mes, dia] = iso.split('T')[0].split('-');
    return `${dia}/${mes}/${anio}`;
  }
}