import { Component, EventEmitter, Input, Output, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { DiagnosticosService } from '../../../../../shared/services/diagnosticos.service';

@Component({
  selector: 'app-modal-tratamiento',
  standalone: true,
  imports: [ReactiveFormsModule, ButtonModule, InputTextModule, TextareaModule],
  templateUrl: './modal-tratamiento.html',
})
export class ModalTratamientoComponent {
  private fb = inject(FormBuilder);
  private diagnosticosService = inject(DiagnosticosService);

  // Diagnóstico al que se asocia el tratamiento que se registra
  @Input({ required: true }) diagnosticoId!: number;

  // Solo se muestra como contexto para que el usuario sepa a qué diagnóstico agrega el tratamiento
  @Input({ required: true }) descripcionDiagnostico!: string;

  // El padre decide cuándo desmontar el modal, aquí solo se avisa que se quiere cerrar
  @Output() cerrar = new EventEmitter<void>();

  // Se emite tras guardar con éxito; el padre normalmente cierra el modal
  @Output() tratamientoGuardado = new EventEmitter<void>();

  // nonNullable evita los "string | null" y permite leer los valores sin "!"
  readonly form = this.fb.nonNullable.group({
    nombre: ['', Validators.required],
    indicaciones: ['', Validators.required],
    fechaInicio: ['', Validators.required],
    observaciones: [''],
  });

  // Hasta el primer intento de guardar no se muestran errores en campos intactos
  intentoEnvio = signal(false);

  // Un campo se marca inválido solo después de tocarlo o de intentar guardar
  campoInvalido(controlName: string): boolean {
    const control = this.form.get(controlName);
    return !!control && control.invalid && (control.touched || this.intentoEnvio());
  }

  guardar(): void {
    this.intentoEnvio.set(true);
    if (this.form.invalid) return;

    const valores = this.form.getRawValue();

    this.diagnosticosService.agregarTratamiento({
      diagnosticoId: this.diagnosticoId,
      ...valores,
      // Las observaciones son opcionales: un texto vacío se guarda como ausencia de dato
      observaciones: valores.observaciones || undefined,
    });

    this.tratamientoGuardado.emit();
  }
}