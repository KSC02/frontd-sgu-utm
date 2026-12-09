import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { ButtonModule } from 'primeng/button';
import { DatePickerModule } from 'primeng/datepicker';
import { InputTextModule } from 'primeng/inputtext';
import { SelectModule } from 'primeng/select';
import { SelectButtonModule } from 'primeng/selectbutton';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';

import { CitasService } from '../../shared/services/citas.service';
import { Modalidad } from '../../shared/models/cita.model';
import { Paciente } from '../shared/models/paciente.model';
import { PacientesService } from '../shared/services/pacientes.service';

interface OpcionSelect {
  label: string;
  value: string;
}

interface HorarioSlot {
  hora: string;
  disponible: boolean;
}

const ESPECIALIDADES: OpcionSelect[] = [
  { label: 'Psicología Clínica', value: 'Psicología Clínica' },
  { label: 'Psicología Educativa', value: 'Psicología Educativa' },
  { label: 'Orientación Vocacional', value: 'Orientación Vocacional' },
];
const PROFESIONALES: OpcionSelect[] = [{ label: 'Dra. María López', value: 'Dra. María López' }];
const MODALIDADES: Array<{ label: Modalidad; value: Modalidad }> = [
  { label: 'Presencial', value: 'Presencial' },
  { label: 'Virtual', value: 'Virtual' },
];

@Component({
  selector: 'app-agenda-psicologia',
  standalone: true,
  imports: [
    FormsModule,
    ButtonModule,
    DatePickerModule,
    InputTextModule,
    SelectModule,
    SelectButtonModule,
    TagModule,
    ToastModule,
    IconFieldModule,
    InputIconModule,
  ],
  providers: [MessageService],
  templateUrl: './agendar.html',
})
export class AgendaPsicologia {
  private readonly citasService = inject(CitasService);
  private readonly pacientesService = inject(PacientesService);
  private readonly messageService = inject(MessageService);

  readonly especialidades = ESPECIALIDADES;
  readonly profesionales = PROFESIONALES;
  readonly modalidades = MODALIDADES;
  readonly horariosBase = this.citasService.horariosBase;
  readonly fechaMinima = this.iniciarFecha(new Date());

  terminoBusqueda = signal('');
  mostrarSugerencias = signal(false);
  pacienteSeleccionado = signal<Paciente | null>(null);
  fechaSeleccionada = signal<Date | null>(null);
  hora = signal('');

  form = {
    cedula: '',
    nombrePaciente: '',
    modalidad: 'Presencial' as Modalidad,
    especialidad: ESPECIALIDADES[0].value,
    medico: PROFESIONALES[0].value,
  };

  fechaIso = computed(() => this.formatoIso(this.fechaSeleccionada()));
  sugerencias = computed(() => {
    const termino = this.terminoBusqueda().trim();
    if (termino.length < 2 || this.pacienteSeleccionado()) return [];
    return this.pacientesService.buscar(termino).slice(0, 6);
  });
  horariosDisponibles = computed(() => this.fechaIso()
    ? this.citasService.horariosDisponibles(this.fechaIso())
    : this.horariosBase);
  horariosConEstado = computed<HorarioSlot[]>(() => {
    const disponibles = new Set(this.horariosDisponibles());
    return this.horariosBase.map((hora) => ({ hora, disponible: disponibles.has(hora) }));
  });
  totalHorarios = computed(() => this.horariosBase.length);
  totalDisponibles = computed(() => this.horariosDisponibles().length);
  fechaFormateada = computed(() => {
    const fecha = this.fechaSeleccionada();
    return fecha
      ? fecha.toLocaleDateString('es-EC', { weekday: 'long', day: 'numeric', month: 'long' })
      : '';
  });
  resumenListo = computed(() => !!this.pacienteSeleccionado() && !!this.fechaIso() && !!this.hora());

  onBusquedaInput(valor: string): void {
    this.terminoBusqueda.set(valor);
    this.mostrarSugerencias.set(true);
    if (!valor.trim()) this.limpiarPacienteSeleccionado();
  }

  onFocoBusqueda(): void {
    if (this.terminoBusqueda().trim() && !this.pacienteSeleccionado()) this.mostrarSugerencias.set(true);
  }

  ocultarSugerenciasConDelay(): void {
    setTimeout(() => this.mostrarSugerencias.set(false), 150);
  }

  seleccionarPaciente(paciente: Paciente): void {
    this.pacienteSeleccionado.set(paciente);
    this.form.cedula = paciente.cedula;
    this.form.nombrePaciente = paciente.nombre;
    this.terminoBusqueda.set(paciente.nombre);
    this.mostrarSugerencias.set(false);
  }

  onCedulaChange(valor: string): void {
    this.form.cedula = valor;
    const paciente = this.pacientesService.obtenerPorCedula(valor.trim());
    this.pacienteSeleccionado.set(paciente ?? null);
    this.form.nombrePaciente = paciente?.nombre ?? '';
    if (paciente) this.terminoBusqueda.set(paciente.nombre);
  }

  onFechaChange(fecha: Date | null): void {
    this.fechaSeleccionada.set(fecha ? this.iniciarFecha(fecha) : null);
    if (!this.horariosDisponibles().includes(this.hora())) this.hora.set('');
  }

  seleccionarHora(slot: HorarioSlot): void {
    if (slot.disponible) this.hora.set(slot.hora);
  }

  limpiar(): void {
    this.terminoBusqueda.set('');
    this.pacienteSeleccionado.set(null);
    this.fechaSeleccionada.set(null);
    this.hora.set('');
    this.form = {
      cedula: '',
      nombrePaciente: '',
      modalidad: 'Presencial',
      especialidad: ESPECIALIDADES[0].value,
      medico: PROFESIONALES[0].value,
    };
  }

  guardar(): void {
    const paciente = this.pacienteSeleccionado();
    if (!paciente || !this.fechaIso() || !this.hora()) {
      this.messageService.add({ severity: 'warn', summary: 'Faltan datos', detail: 'Selecciona un paciente, fecha y hora antes de guardar.' });
      return;
    }

    const resultado = this.citasService.agregarCita({
      pacienteId: paciente.id,
      fecha: this.fechaIso(),
      hora: this.hora(),
      motivo: `${this.form.especialidad} · ${this.form.medico}`,
      modalidad: this.form.modalidad,
      medico: this.form.medico,
      especialidad: this.form.especialidad,
    });
    if (!resultado.ok) {
      this.messageService.add({ severity: 'error', summary: 'Horario ocupado', detail: resultado.error });
      return;
    }

    this.messageService.add({ severity: 'success', summary: 'Cita agendada', detail: 'La cita se guardó correctamente.' });
    setTimeout(() => this.limpiar(), 900);
  }

  private iniciarFecha(fecha: Date): Date {
    return new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate());
  }

  private formatoIso(fecha: Date | null): string {
    if (!fecha) return '';
    const anio = fecha.getFullYear();
    const mes = String(fecha.getMonth() + 1).padStart(2, '0');
    const dia = String(fecha.getDate()).padStart(2, '0');
    return `${anio}-${mes}-${dia}`;
  }

  private limpiarPacienteSeleccionado(): void {
    this.pacienteSeleccionado.set(null);
    this.form.cedula = '';
    this.form.nombrePaciente = '';
  }
}
