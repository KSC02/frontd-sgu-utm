import { Component, Input, OnChanges, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { DiagnosticosService } from '../../../../shared/services/diagnosticos.service';
import { ModalConfirmarEliminarComponent } from './modal-confirmar-eliminar/modal-confirmar-eliminar';
import { ModalTratamientoComponent } from './modal-tratamiento/modal-tratamiento';
import {
  CondicionDiagnostica,
  Diagnostico,
  TipoAtencion,
  TipoControl,
} from '../../../../shared/models/diagnostico.model';

// Catálogos de los selects; viven fuera de la clase porque no cambian en ejecución
const CATALOGO_DIAGNOSTICOS = [
  'Episodio depresivo leve',
  'Trastorno de ansiedad generalizada',
  'Trastorno adaptativo',
  'Sin diagnóstico',
];
const TIPOS_ATENCION = ['Morbilidad', 'Prevención', 'Promoción', 'Rehabilitación'];
const TIPOS_CONTROL = ['Primera', 'Subsecuente', 'Seguimiento'];
const CONDICIONES = ['Presuntivo', 'Definitivo', 'Descartado'];

@Component({
  selector: 'app-tab-diagnosticos',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    ButtonModule,
    SelectModule,
    TableModule,
    TagModule,
    ModalConfirmarEliminarComponent,
    ModalTratamientoComponent,
  ],
  templateUrl: './tab-diagnosticos.html',
})
export class TabDiagnosticosComponent implements OnInit, OnChanges {
  private fb = inject(FormBuilder);
  private service = inject(DiagnosticosService);

  // Paciente cuyos diagnósticos se muestran; si cambia, ngOnChanges recarga la lista
  @Input({ required: true }) pacienteId!: number;

  readonly catalogoDiagnosticos = CATALOGO_DIAGNOSTICOS;
  readonly tiposAtencion = TIPOS_ATENCION;
  readonly tiposControl = TIPOS_CONTROL;
  readonly condiciones = CONDICIONES;

  // Todos los campos son obligatorios; el '' inicial representa "sin seleccionar"
  readonly form = this.fb.nonNullable.group({
    diagnostico: ['', Validators.required],
    tipoAtencion: this.fb.nonNullable.control<TipoAtencion | ''>('', Validators.required),
    tipoControl: this.fb.nonNullable.control<TipoControl | ''>('', Validators.required),
    condicionDiagnostica: this.fb.nonNullable.control<CondicionDiagnostica | ''>('', Validators.required),
  });

  // Hasta el primer intento de agregar no se muestran errores en campos intactos
  intentoEnvio = signal(false);

  // Copia local de los diagnósticos del paciente; se vuelve a leer del servicio tras cada cambio
  diagnosticos = signal<Diagnostico[]>([]);

  // Alimenta el contador del encabezado del historial
  totalRegistros = computed(() => this.diagnosticos().length);

  // Id del diagnóstico pendiente de confirmar; null significa que el modal de confirmación está cerrado
  idAEliminar = signal<number | null>(null);

  // Diagnóstico al que se le agregan tratamientos; null significa que el modal está cerrado
  diagnosticoParaTratamiento = signal<Diagnostico | null>(null);

  ngOnInit(): void {
    this.cargar();
  }

  ngOnChanges(): void {
    this.cargar();
  }

  private cargar(): void {
    if (!this.pacienteId) return;
    this.diagnosticos.set(this.service.obtenerPorPaciente(this.pacienteId));
  }

  // Un campo se marca inválido solo después de tocarlo o de intentar agregar
  campoInvalido(controlName: string): boolean {
    const control = this.form.get(controlName);
    return !!control && control.invalid && (control.touched || this.intentoEnvio());
  }

  agregarDiagnostico(): void {
    this.intentoEnvio.set(true);
    if (this.form.invalid) return;

    const valores = this.form.getRawValue();

    // Nunca ocurre tras la validación; existe solo para que TypeScript descarte el '' de los tipos
    if (
      valores.tipoAtencion === '' ||
      valores.tipoControl === '' ||
      valores.condicionDiagnostica === ''
    ) {
      return;
    }

    const diagnostico: Omit<Diagnostico, 'id' | 'fecha'> = {
      pacienteId: this.pacienteId,
      diagnostico: valores.diagnostico,
      tipoAtencion: valores.tipoAtencion,
      tipoControl: valores.tipoControl,
      condicionDiagnostica: valores.condicionDiagnostica,
    };

    this.service.agregar(diagnostico);

    this.cargar();

    // Sin argumentos, reset() vuelve a los valores iniciales del formulario
    this.form.reset();
    this.intentoEnvio.set(false);
  }

  // Eliminar tiene dos pasos: primero se guarda el id y el modal pide confirmación
  pedirConfirmacionEliminar(id: number): void {
    this.idAEliminar.set(id);
  }

  confirmarEliminar(): void {
    const id = this.idAEliminar();
    if (id) {
      this.service.eliminar(id);
      this.cargar();
    }
    this.idAEliminar.set(null);
  }

  cancelarEliminar(): void {
    this.idAEliminar.set(null);
  }

  abrirModalTratamiento(diagnostico: Diagnostico): void {
    this.diagnosticoParaTratamiento.set(diagnostico);
  }

  cerrarModalTratamiento(): void {
    this.diagnosticoParaTratamiento.set(null);
  }

  onTratamientoGuardado(): void {
    this.diagnosticoParaTratamiento.set(null);
  }

  // Se llama desde la plantilla en cada revisión, por eso el contador siempre refleja el servicio
  contarTratamientos(diagnosticoId: number): number {
    return this.service.obtenerTratamientosPorDiagnostico(diagnosticoId).length;
  }

  // Verde para lo confirmado, azul para lo provisional y rojo para lo descartado
  severidadCondicion(condicion: CondicionDiagnostica): 'success' | 'info' | 'danger' {
    if (condicion === 'Definitivo') return 'success';
    if (condicion === 'Presuntivo') return 'info';
    return 'danger';
  }
}