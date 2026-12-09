import { Component, Input, OnChanges, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { SelectButtonModule } from 'primeng/selectbutton';
import { TextareaModule } from 'primeng/textarea';
import { AnalisisClinicoService } from '../../../../shared/services/analisis-clinico.service';
import {
  Afectividad,
  AnalisisClinico,
  Atencion,
  Conciencia,
  Lenguaje,
  Memoria,
  Pensamiento,
  Sensopercepciones,
} from '../../../../shared/models/analisis-clinico.model';

// "control" enlaza con el FormControl del mismo nombre y "opciones" alimenta el selectbutton
interface FuncionPsiquica {
  control: string;
  titulo: string;
  opciones: string[];
}

// Fuente única de las funciones: la plantilla las pinta con @for
const FUNCIONES_PSIQUICAS: FuncionPsiquica[] = [
  { control: 'conciencia', titulo: 'Conciencia', opciones: ['Lúcida', 'Alteración'] },
  { control: 'pensamiento', titulo: 'Pensamiento', opciones: ['Normal', 'Alteración'] },
  { control: 'sensopercepciones', titulo: 'Sensopercepciones', opciones: ['Sin alteración', 'Alteración'] },
  { control: 'memoria', titulo: 'Memoria', opciones: ['Normal', 'Afectada'] },
  { control: 'atencion', titulo: 'Atención', opciones: ['Adecuada', 'Alteración'] },
  { control: 'afectividad', titulo: 'Afectividad', opciones: ['Eutimia', 'Distimia', 'Disforia'] },
  { control: 'lenguaje', titulo: 'Lenguaje', opciones: ['Coherente', 'Afectado'] },
];

// Estado en blanco del formulario; "as const" mantiene el '' como literal para que encaje con los tipos de cada control
const VALORES_VACIOS = {
  conciencia: '',
  pensamiento: '',
  sensopercepciones: '',
  memoria: '',
  atencion: '',
  afectividad: '',
  lenguaje: '',
  exploracionEstadoMental: '',
  recomendaciones: '',
} as const;

@Component({
  selector: 'app-tab-analisis',
  standalone: true,
  imports: [ReactiveFormsModule, ButtonModule, SelectButtonModule, TextareaModule],
  templateUrl: './tab-analisis.html',
})
export class TabAnalisisComponent implements OnInit, OnChanges {
  private fb = inject(FormBuilder);
  private service = inject(AnalisisClinicoService);

  // Paciente cuyo análisis se edita; si cambia, ngOnChanges recarga el formulario
  @Input({ required: true }) pacienteId!: number;

  readonly funciones = FUNCIONES_PSIQUICAS;

  // Las funciones psíquicas son obligatorias porque forman parte del análisis clínico formal
  readonly form = this.fb.nonNullable.group({
    conciencia: this.fb.nonNullable.control<Conciencia | ''>('', Validators.required),
    pensamiento: this.fb.nonNullable.control<Pensamiento | ''>('', Validators.required),
    sensopercepciones: this.fb.nonNullable.control<Sensopercepciones | ''>('', Validators.required),
    memoria: this.fb.nonNullable.control<Memoria | ''>('', Validators.required),
    atencion: this.fb.nonNullable.control<Atencion | ''>('', Validators.required),
    afectividad: this.fb.nonNullable.control<Afectividad | ''>('', Validators.required),
    lenguaje: this.fb.nonNullable.control<Lenguaje | ''>('', Validators.required),
    exploracionEstadoMental: '',
    recomendaciones: '',
  });

  // Hasta el primer intento de guardar no se muestran errores en campos intactos
  intentoEnvio = signal(false);
  guardando = signal(false);
  mensajeExito = signal<string | null>(null);

  ngOnInit(): void {
    this.cargar();
  }

  ngOnChanges(): void {
    this.cargar();
  }

  // Carga el análisis guardado del paciente o deja el formulario en blanco si no hay uno
  private cargar(): void {
    if (!this.pacienteId) return;
    const existente = this.service.obtenerPorPaciente(this.pacienteId);
    if (existente) {
      this.form.patchValue(existente);
    } else {
      this.form.reset(VALORES_VACIOS);
    }
    this.intentoEnvio.set(false);
  }

  // Un campo se marca inválido solo después de tocarlo o de intentar guardar
  campoInvalido(controlName: string): boolean {
    const control = this.form.get(controlName);
    return !!control && control.invalid && (control.touched || this.intentoEnvio());
  }

  // Sin uso en la plantilla, candidato a eliminar
  valorDe(control: string): string | null {
    return this.form.get(control)?.value ?? null;
  }

  guardar(): void {
    this.intentoEnvio.set(true);

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const valores = this.form.getRawValue();

    this.guardando.set(true);

    const analisis: Omit<AnalisisClinico, 'actualizadoEn'> = {
      pacienteId: this.pacienteId,
      ...valores,
    };

    this.service.guardar_(analisis);

    // El guardado es síncrono, por eso el estado "guardando" dura un instante
    this.guardando.set(false);
    this.mensajeExito.set('Análisis clínico guardado correctamente.');
    setTimeout(() => this.mensajeExito.set(null), 2500);
  }

  // Vacía todo el formulario, a diferencia de cancelar que vuelve a lo guardado
  limpiar(): void {
    this.form.reset(VALORES_VACIOS);
    this.intentoEnvio.set(false);
  }

  // Descarta cambios no guardados, recargando desde el último estado persistido
  cancelar(): void {
    this.cargar();
  }
}