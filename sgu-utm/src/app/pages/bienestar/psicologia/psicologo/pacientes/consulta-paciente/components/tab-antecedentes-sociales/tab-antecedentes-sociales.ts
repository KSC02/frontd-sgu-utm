import { Component, Input, OnChanges, OnInit, computed, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { SelectButtonModule } from 'primeng/selectbutton';
import { TagModule } from 'primeng/tag';
import { AntecedentesSocialesService } from '../../../../shared/services/antecedentes-sociales.service';
import { TipoAntecedenteSocial } from '../../../../shared/models/antecedente-social-laboral.model';

// El ícono de cada opción no se muestra hoy; queda disponible por si se agrega un template al selectbutton
const OPCIONES_TIPO_ANTECEDENTE = [
  { label: 'Social', value: 'Social', icon: 'pi pi-users' },
  { label: 'Laboral', value: 'Laboral', icon: 'pi pi-briefcase' },
];

@Component({
  selector: 'app-tab-antecedentes-sociales',
  standalone: true,
  imports: [ReactiveFormsModule, ButtonModule, InputTextModule, SelectButtonModule, TagModule],
  templateUrl: './tab-antecedentes-sociales.html',
})
export class TabAntecedentesSocialesComponent implements OnInit, OnChanges {
  readonly opcionesTipo = OPCIONES_TIPO_ANTECEDENTE;
  private fb = inject(FormBuilder);
  private service = inject(AntecedentesSocialesService);

  // Paciente cuyos antecedentes se muestran; si cambia, ngOnChanges recarga la lista
  @Input({ required: true }) pacienteId!: number;

  // nonNullable evita los "string | null" y permite leer los valores sin "!"
  readonly form = this.fb.nonNullable.group({
    antecedente: ['', Validators.required],
    descripcion: ['', Validators.required],
    tipo: ['Social' as TipoAntecedenteSocial, Validators.required],
  });

  // Hasta el primer intento de guardar no se muestran errores en campos intactos
  intentoEnvio = signal(false);

  // Id del registro que se está editando; null significa que el formulario crea uno nuevo
  idEnEdicion = signal<number | null>(null);

  // Copia local de los registros del paciente; se vuelve a leer del servicio tras cada cambio
  registros = signal<ReturnType<AntecedentesSocialesService['obtenerPorPaciente']>>([]);

  // Alimenta el contador del encabezado de la lista
  totalRegistros = computed(() => this.registros().length);

  ngOnInit(): void {
    this.cargar();
  }

  ngOnChanges(): void {
    this.cargar();
  }

  private cargar(): void {
    if (!this.pacienteId) return;
    this.registros.set(this.service.obtenerPorPaciente(this.pacienteId));
  }

  // Un campo se marca inválido solo después de tocarlo o de intentar guardar
  campoInvalido(controlName: string): boolean {
    const control = this.form.get(controlName);
    return !!control && control.invalid && (control.touched || this.intentoEnvio());
  }

  // Sirve tanto para agregar como para actualizar, según haya un registro en edición
  guardarAntecedente(): void {
    this.intentoEnvio.set(true);

    if (this.form.invalid) return;

    const valores = this.form.getRawValue();
    const idEditando = this.idEnEdicion();

    if (idEditando) {
      this.service.actualizar(idEditando, valores);
    } else {
      this.service.agregar({ pacienteId: this.pacienteId, ...valores });
    }

    this.cargar();
    this.resetForm();
  }

  // Copia el registro al formulario y activa el modo edición
  editar(id: number): void {
    const registro = this.registros().find((r) => r.id === id);
    if (!registro) return;

    this.idEnEdicion.set(id);
    this.form.setValue({
      antecedente: registro.antecedente,
      descripcion: registro.descripcion,
      tipo: registro.tipo,
    });
  }

  cancelarEdicion(): void {
    this.resetForm();
  }

  eliminar(id: number): void {
    this.service.eliminar(id);
    this.cargar();

    // Si se borra justo el registro que estaba en edición, el formulario no debe quedar apuntando a él
    if (this.idEnEdicion() === id) this.resetForm();
  }

  // Sin argumentos, reset() vuelve a los valores iniciales del formulario
  private resetForm(): void {
    this.form.reset();
    this.idEnEdicion.set(null);
    this.intentoEnvio.set(false);
  }
}