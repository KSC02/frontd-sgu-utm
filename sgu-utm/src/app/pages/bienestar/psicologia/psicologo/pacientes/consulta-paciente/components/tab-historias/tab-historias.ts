import { Component, Input, OnChanges, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ButtonModule } from 'primeng/button';
import { CheckboxModule } from 'primeng/checkbox';
import { TextareaModule } from 'primeng/textarea';
import { HistoriaClinicaDetalladaService } from '../../../../shared/services/historia-clinica-detallada.service';

@Component({
  selector: 'app-tab-historias',
  standalone: true,
  imports: [ReactiveFormsModule, ButtonModule, CheckboxModule, TextareaModule],
  templateUrl: './tab-historias.html',
})
export class TabHistoriasComponent implements OnChanges {
  private fb = inject(FormBuilder);
  private service = inject(HistoriaClinicaDetalladaService);

  // Paciente cuya historia se edita; si cambia, ngOnChanges recarga el formulario
  @Input({ required: true }) pacienteId!: number;

  // nonNullable evita los "string | null"; historiaPersonal arranca deshabilitado hasta marcar el checkbox
  readonly form = this.fb.nonNullable.group({
    historiaProblemaActual: [''],
    incluirHistoriaPersonal: [false],
    historiaPersonal: [{ value: '', disabled: true }],
    historiaFamiliar: [''],
  });

  // Hasta el primer intento de guardar no se muestran errores en campos intactos
  intentoEnvio = signal(false);
  guardando = signal(false);
  mensajeExito = signal<string | null>(null);

  constructor() {
    // Va en el constructor y no en ngOnInit porque ngOnChanges corre antes, y la primera carga ya necesita esta suscripción activa
    this.form.controls.incluirHistoriaPersonal.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe((activado) => {
        const control = this.form.controls.historiaPersonal;

        // Habilita y exige el campo al activarlo; al desactivarlo lo vacía, lo deshabilita y quita la exigencia
        if (activado) {
          control.enable();
          control.setValidators([Validators.required]);
        } else {
          control.setValue('');
          control.disable();
          control.clearValidators();
        }

        control.updateValueAndValidity();
      });
  }

  ngOnChanges(): void {
    this.cargar();
  }

  // Carga la historia guardada del paciente o deja el formulario en blanco si no hay una
  private cargar(): void {
    if (!this.pacienteId) return;

    const existente = this.service.obtenerPorPaciente(this.pacienteId);

    if (existente) {
      this.form.patchValue({
        historiaProblemaActual: existente.historiaProblemaActual,
        incluirHistoriaPersonal: existente.incluirHistoriaPersonal,
        historiaFamiliar: existente.historiaFamiliar,
      });

      // Cambiar el checkbox ya disparó la suscripción del constructor, que habilitó historiaPersonal; ahora solo falta su texto
      if (existente.incluirHistoriaPersonal) {
        this.form.controls.historiaPersonal.setValue(existente.historiaPersonal);
      }
    } else {
      this.resetFormulario();
    }

    this.intentoEnvio.set(false);
  }

  // La plantilla lo usa para mostrar u ocultar el campo de historia personal
  get mostrarHistoriaPersonal(): boolean {
    return this.form.controls.incluirHistoriaPersonal.value;
  }

  // Un campo se marca inválido solo después de tocarlo o de intentar guardar
  campoInvalido(controlName: string): boolean {
    const control = this.form.get(controlName);
    return !!control && control.invalid && (control.touched || this.intentoEnvio());
  }

  guardar(): void {
    this.intentoEnvio.set(true);

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    // getRawValue() incluye los controles deshabilitados (historiaPersonal con el checkbox apagado); .value los omite
    const valores = this.form.getRawValue();

    this.guardando.set(true);

    this.service.guardar({ pacienteId: this.pacienteId, ...valores });

    // El guardado es síncrono, por eso el estado "guardando" dura un instante
    this.guardando.set(false);
    this.mensajeExito.set('Historia clínica guardada correctamente.');
    setTimeout(() => this.mensajeExito.set(null), 2500);
  }

  // Vacía todo el formulario, a diferencia de cancelar que vuelve a lo guardado
  limpiar(): void {
    this.resetFormulario();
  }

  // Descarta los cambios no guardados recargando desde el último estado persistido
  cancelar(): void {
    this.cargar();
  }

  // Sin argumentos, reset() vuelve a los valores iniciales; el checkbox en false dispara la suscripción, que deshabilita y vacía historiaPersonal
  private resetFormulario(): void {
    this.form.reset();
    this.intentoEnvio.set(false);
  }
}