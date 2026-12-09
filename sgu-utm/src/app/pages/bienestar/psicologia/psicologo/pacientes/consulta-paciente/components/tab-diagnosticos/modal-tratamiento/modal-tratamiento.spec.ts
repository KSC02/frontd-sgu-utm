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

  @Input({ required: true }) diagnosticoId!: number;
  @Input({ required: true }) descripcionDiagnostico = '';
  @Output() cerrar = new EventEmitter<void>();
  @Output() tratamientoGuardado = new EventEmitter<void>();

  form = this.fb.group({
    nombre: ['', Validators.required],
    indicaciones: ['', Validators.required],
    fechaInicio: ['', Validators.required],
    observaciones: [''],
  });

  intentoEnvio = signal(false);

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
      nombre: valores.nombre!,
      indicaciones: valores.indicaciones!,
      fechaInicio: valores.fechaInicio!,
      observaciones: valores.observaciones || undefined,
    });

    this.tratamientoGuardado.emit();
  }
}
