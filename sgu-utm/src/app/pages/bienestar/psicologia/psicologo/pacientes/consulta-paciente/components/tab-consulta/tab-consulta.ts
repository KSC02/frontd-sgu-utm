import { Component, EventEmitter, Input, Output, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { SelectButtonModule } from 'primeng/selectbutton';
import { TagModule } from 'primeng/tag';
import { TextareaModule } from 'primeng/textarea';
import { ToastModule } from 'primeng/toast';
import { PreparadosService } from '../../../../shared/services/preparados.service';
import { PacientesService } from '../../../../shared/services/pacientes.service';
import { AntecedentesService } from '../../../../shared/services/antecedentes.service';

type TipoAntecedenteForm = 'Personal' | 'Familiar';

interface FilaAntecedenteTabla {
  id: number;
  antecedente: string;
  descripcion: string;
  tipo: TipoAntecedenteForm;
  parentesco: string;
}

interface FormularioConsulta {
  grupoPrioritario: string | null;
  semanasGestacion: number | null;
  motivoConsulta: string;
  enfermedadActual: string;
}

interface NuevoAntecedente {
  antecedente: string | null;
  descripcion: string;
  tipo: TipoAntecedenteForm;
  parentesco: string | null;
}

interface ErroresConsulta {
  motivoConsulta?: string;
  enfermedadActual?: string;
}

const GRUPOS_PRIORITARIOS = [
  'Ninguno',
  'Mujer embarazada',
  'Adulto mayor',
  'Persona con discapacidad',
  'Enfermedad catastrófica o de alta complejidad',
  'Víctima de violencia intrafamiliar o de género',
];

const CATALOGO_ANTECEDENTES = [
  'Ansiedad', 'Depresión', 'Trastorno del sueño', 'Hipertensión',
  'Diabetes', 'Migraña', 'Alergias', 'Cirugías previas', 'Otro',
];

const PARENTESCOS = [
  'Padre', 'Madre', 'Hermano/a', 'Abuelo/a paterno',
  'Abuelo/a materno', 'Tío/a', 'Primo/a', 'Otro',
];

const OPCIONES_TIPO: { label: string; value: TipoAntecedenteForm }[] = [
  { label: 'Personal', value: 'Personal' },
  { label: 'Familiar', value: 'Familiar' },
];

// Los valores iniciales viven en funciones para no repetirlos al limpiar
const crearFormularioVacio = (): FormularioConsulta => ({
  grupoPrioritario: null,
  semanasGestacion: null,
  motivoConsulta: '',
  enfermedadActual: '',
});

const crearAntecedenteVacio = (): NuevoAntecedente => ({
  antecedente: null,
  descripcion: '',
  tipo: 'Personal',
  parentesco: null,
});

@Component({
  selector: 'app-tab-consulta',
  standalone: true,
  imports: [
    FormsModule, ButtonModule, InputTextModule, SelectModule,
    SelectButtonModule, TagModule, TextareaModule, ToastModule,
  ],
  providers: [MessageService],
  templateUrl: './tab-consulta.html',
})
export class TabConsultaComponent {
  private router = inject(Router);
  private messageService = inject(MessageService);
  private preparadosService = inject(PreparadosService);
  private pacientesService = inject(PacientesService);
  private antecedentesService = inject(AntecedentesService);

  // La preparación puede ser null si esta pestaña se usa fuera del flujo de "Preparados"
  @Input({ required: true }) pacienteId!: number;
  @Input() preparacionId: number | null = null;

  // Avisa al padre que la consulta se guardó
  @Output() consultaGuardada = new EventEmitter<void>();

  readonly grupos = GRUPOS_PRIORITARIOS;
  readonly catalogoAntecedentes = CATALOGO_ANTECEDENTES;
  readonly parentescos = PARENTESCOS;
  readonly opcionesTipo = OPCIONES_TIPO;

  // ===== Formulario principal =====
  form = crearFormularioVacio();

  errores = signal<ErroresConsulta>({});

  // Es método y no computed: form es un objeto plano y un computed no detectaría sus cambios
  grupoRequiereGestacion(): boolean {
    return this.form.grupoPrioritario === 'Mujer embarazada';
  }

  // ===== Antecedentes dinámicos =====
  nuevoAntecedente = crearAntecedenteVacio();

  errorAntecedente = signal<string | null>(null);
  tablaAntecedentes = signal<FilaAntecedenteTabla[]>([]);

  onTipoAntecedenteChange(tipo: TipoAntecedenteForm): void {
    this.nuevoAntecedente.tipo = tipo;
    if (tipo === 'Personal') this.nuevoAntecedente.parentesco = null;
  }

  agregarAntecedente(): void {
    const { antecedente, descripcion, tipo, parentesco } = this.nuevoAntecedente;

    if (!antecedente || !descripcion.trim()) {
      this.errorAntecedente.set('Selecciona un antecedente e ingresa una descripción.');
      return;
    }
    if (tipo === 'Familiar' && !parentesco) {
      this.errorAntecedente.set('Selecciona el parentesco para un antecedente familiar.');
      return;
    }

    this.errorAntecedente.set(null);

    const lista = this.tablaAntecedentes();
    const fila: FilaAntecedenteTabla = {
      id: (lista.at(-1)?.id ?? 0) + 1,
      antecedente,
      descripcion: descripcion.trim(),
      tipo,
      parentesco: tipo === 'Familiar' && parentesco ? parentesco : '—',
    };

    this.tablaAntecedentes.set([...lista, fila]);
    this.nuevoAntecedente = crearAntecedenteVacio();
  }

  eliminarAntecedente(id: number): void {
    this.tablaAntecedentes.set(this.tablaAntecedentes().filter((f) => f.id !== id));
  }

  // ===== Guardado =====
  guardando = signal(false);

  private validarFormulario(): boolean {
    const errores: ErroresConsulta = {};

    if (!this.form.motivoConsulta.trim()) errores.motivoConsulta = 'El motivo de consulta es obligatorio.';
    if (!this.form.enfermedadActual.trim()) errores.enfermedadActual = 'Este campo es obligatorio.';

    this.errores.set(errores);
    return Object.keys(errores).length === 0;
  }

  guardarConsulta(): void {
    if (!this.validarFormulario()) return;

    const paciente = this.pacientesService.obtenerPorId(this.pacienteId);
    if (!paciente) return;

    const objetoFormulario = {
      paciente: {
        id: paciente.id,
        cedula: paciente.cedula,
        numeroHistoriaClinica: paciente.numeroHistoriaClinica,
        nombre: paciente.nombre,
      },
      grupoPrioritario: this.form.grupoPrioritario || null,
      semanasGestacion: this.grupoRequiereGestacion() ? this.form.semanasGestacion : null,
      motivoConsulta: this.form.motivoConsulta.trim(),
      enfermedadActual: this.form.enfermedadActual.trim(),
      antecedentes: this.tablaAntecedentes(),
    };

    // Requisito explícito de la tarea: mostrar el objeto completo en consola
    console.log('Consulta guardada:', objetoFormulario);

    this.guardando.set(true);

    // Los antecedentes quedan disponibles en el módulo de Historial clínico
    for (const a of this.tablaAntecedentes()) {
      this.antecedentesService.agregar({
        pacienteId: paciente.id,
        tipo: a.tipo,
        antecedente: a.antecedente,
        descripcionAdicional: a.descripcion,
        parentesco: a.tipo === 'Familiar' ? a.parentesco : undefined,
      });
    }

    // Solo se marca atendida la preparación si la pestaña vino de ese flujo
    if (this.preparacionId) {
      this.preparadosService.marcarAtendido(this.preparacionId);
    }

    this.guardando.set(false);
    this.messageService.add({
      severity: 'success',
      summary: 'Consulta guardada',
      detail: 'La consulta se registró correctamente.',
      life: 1400,
    });
    this.consultaGuardada.emit();

    setTimeout(() => {
      this.router.navigate(['/psicologia/pacientes/preparados']);
    }, 1400);
  }

  limpiar(): void {
    this.form = crearFormularioVacio();
    this.errores.set({});
    this.tablaAntecedentes.set([]);
    this.nuevoAntecedente = crearAntecedenteVacio();
    this.errorAntecedente.set(null);
  }

  cancelar(): void {
    this.router.navigate(['/psicologia/pacientes/preparados']);
  }
}