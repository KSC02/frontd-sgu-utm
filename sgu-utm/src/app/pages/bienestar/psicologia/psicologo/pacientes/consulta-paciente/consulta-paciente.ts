import { Component, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { TabsModule } from 'primeng/tabs';
import { PreparadosService } from '../../shared/services/preparados.service';
import { PacientesService } from '../../shared/services/pacientes.service';
import { calcularEdadDetallada } from '../../shared/utils/edad.util';
import { SignosVitalesService } from '../../shared/services/signos-vitales.service';
import { ModalSignosVitalesComponent } from './components/modal-signos-vitales/modal-signos-vitales';
import { TabConsultaComponent } from './components/tab-consulta/tab-consulta';
import { TabFichaPsicologicaComponent } from './components/tab-ficha-psicologica/tab-ficha-psicologica';
import { TabAntecedentesSocialesComponent } from './components/tab-antecedentes-sociales/tab-antecedentes-sociales';
import { TabDiagnosticosComponent } from './components/tab-diagnosticos/tab-diagnosticos';
import { TabAnalisisComponent } from './components/tab-analisis/tab-analisis';
import { TabHistorialConsultasComponent } from './components/tab-historial-consultas/tab-historial-consultas';
import { TabHistoriasComponent } from './components/tab-historias/tab-historias';
import { TabTestAplicativosComponent } from './components/tab-test-aplicativos/tab-test-aplicativos';

// Se deriva del servicio para no depender de la ruta del modelo
type Paciente = NonNullable<ReturnType<PacientesService['obtenerPorId']>>;

// Definición de una pestaña; "habilitado" permite mostrar pestañas futuras sin poder abrirlas
interface TabConsultaOpcion {
  id: string;
  label: string;
  icono: string;
  habilitado: boolean;
}

// Par etiqueta/valor ya formateado para mostrarse tal cual; "ancho" ocupa dos columnas
interface CampoDato {
  etiqueta: string;
  valor: string;
  ancho?: boolean;
}

// Bloque de campos con título e ícono, listo para recorrerse en la plantilla
interface SeccionDatos {
  titulo: string;
  icono: string;
  campos: CampoDato[];
}

// Fuente única de las pestañas: la plantilla las pinta con @for
const TABS: TabConsultaOpcion[] = [
  { id: 'datos-consulta', label: 'Datos de consulta', icono: 'pi pi-file-edit', habilitado: true },
  { id: 'ficha-psicologica', label: 'Ficha psicológica', icono: 'pi pi-id-card', habilitado: true },
  { id: 'antecedentes-psicologicos', label: 'Antecedentes', icono: 'pi pi-history', habilitado: true },
  { id: 'tests-aplicativos', label: 'Test aplicativos', icono: 'pi pi-list-check', habilitado: true },
  { id: 'historias', label: 'Historias', icono: 'pi pi-book', habilitado: true },
  { id: 'diagnosticos', label: 'Diagnósticos', icono: 'pi pi-heart-fill', habilitado: true },
  { id: 'analisis', label: 'Análisis', icono: 'pi pi-chart-bar', habilitado: true },
  { id: 'receta', label: 'Receta', icono: 'pi pi-file', habilitado: false },
  { id: 'historial-consultas', label: 'Historial', icono: 'pi pi-clock', habilitado: true },
];

@Component({
  selector: 'app-consulta-paciente',
  standalone: true,
  imports: [
    RouterLink,
    ButtonModule,
    TabsModule,
    ModalSignosVitalesComponent,
    TabConsultaComponent,
    TabFichaPsicologicaComponent,
    TabAntecedentesSocialesComponent,
    TabDiagnosticosComponent,
    TabAnalisisComponent,
    TabHistorialConsultasComponent,
    TabHistoriasComponent,
    TabTestAplicativosComponent,
  ],
  templateUrl: './consulta-paciente.html',
})
export class ConsultaPaciente {
  private route = inject(ActivatedRoute);
  private preparadosService = inject(PreparadosService);
  private pacientesService = inject(PacientesService);
  private signosVitalesService = inject(SignosVitalesService);

  readonly tabs = TABS;

  // Id de la preparación leído una sola vez desde la URL al crear el componente
  private idPreparacion = Number(this.route.snapshot.paramMap.get('id'));

  // Preparación abierta; es undefined si el id no existe y la plantilla muestra el aviso
  preparacion = computed(() => this.preparadosService.obtenerPorId(this.idPreparacion));

  // Paciente dueño de la preparación; depende de ella, por eso es computed encadenado
  paciente = computed(() => {
    const p = this.preparacion();
    return p ? this.pacientesService.obtenerPorId(p.pacienteId) : undefined;
  });

  // Solo los años: la edad detallada se muestra en el formulario de signos vitales
  edadAnios = computed(() => {
    const p = this.paciente();
    return p ? calcularEdadDetallada(p.fechaNacimiento).anios : null;
  });

  // Los datos se arman aquí para que la plantilla solo los recorra
  secciones = computed<SeccionDatos[]>(() => {
    const p = this.paciente();
    return p ? this.construirSecciones(p, this.edadAnios()) : [];
  });

  // Pestaña visible; arranca en la primera porque es la de trabajo principal
  tabActiva = signal('datos-consulta');

  // p-tabs emite string | number | undefined, por eso se valida contra la lista antes de guardar
  cambiarTab(valor: string | number | undefined): void {
    const tab = TABS.find((t) => t.id === valor);
    if (tab?.habilitado) this.tabActiva.set(tab.id);
  }

  // ===== Signos vitales =====

  // Controla si el modal de signos vitales está montado
  modalSignosAbierto = signal(false);

  // Historial del paciente, más reciente primero
  historialVitales = computed(() => {
    const p = this.paciente();
    if (!p) return [];
    // Se copia el arreglo antes de ordenar para no mutar el del servicio
    return [...this.signosVitalesService.obtenerPorPaciente(p.id)].sort((a, b) =>
      b.registradoEn.localeCompare(a.registradoEn),
    );
  });

  // Prioriza el registro tomado en esta preparación y, si no existe, cae al más reciente
  registroVitalesActual = computed(() => {
    const lista = this.historialVitales();
    const prep = this.preparacion();
    if (!prep) return lista[0] ?? null;
    return lista.find((r) => r.solicitudId === prep.id) ?? lista[0] ?? null;
  });

  abrirModalSignos(): void {
    this.modalSignosAbierto.set(true);
  }

  cerrarModalSignos(): void {
    this.modalSignosAbierto.set(false);
  }

  // El color de los íconos lo decide la plantilla; aquí solo va el ícono
  private construirSecciones(p: Paciente, edad: number | null): SeccionDatos[] {
    return [
      {
        titulo: 'Datos personales',
        icono: 'pi pi-user',
        campos: [
          { etiqueta: 'Historia clínica', valor: p.cedula },
          { etiqueta: 'Grupo sanguíneo', valor: p.grupoSanguineo || 'No registrado' },
          { etiqueta: 'Edad', valor: edad !== null ? `${edad} años` : '—' },
          { etiqueta: 'Género', valor: p.genero || 'No registrado' },
          { etiqueta: 'Estado civil', valor: p.estadoCivil || 'No registrado' },
          { etiqueta: 'Hijos', valor: String(p.numHijos) },
          { etiqueta: 'Dirección', valor: p.direccion || 'No registrada', ancho: true },
        ],
      },
      {
        titulo: 'Discapacidad',
        icono: 'pi pi-shield',
        campos: [
          { etiqueta: 'Tipo de discapacidad', valor: p.tipoDiscapacidad || 'Ninguna' },
          { etiqueta: 'Porcentaje', valor: p.porcentajeDiscapacidad ? `${p.porcentajeDiscapacidad}%` : '—' },
          { etiqueta: 'Carnet CONADIS', valor: p.numeroCarnetConadis || '—' },
        ],
      },
      {
        titulo: 'Datos académicos',
        icono: 'pi pi-graduation-cap',
        campos: [
          { etiqueta: 'Facultad', valor: p.facultad || '—' },
          { etiqueta: 'Escuela', valor: p.escuela || '—' },
          { etiqueta: 'Nivel', valor: p.nivel || '—' },
          { etiqueta: 'Correo electrónico', valor: p.correo || '—', ancho: true },
        ],
      },
    ];
  }
}