import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { DatePickerModule } from 'primeng/datepicker';
import { TextareaModule } from 'primeng/textarea';
import { CitasService } from '../../shared/services/citas.service';

type Modalidad = 'Presencial' | 'Virtual';

// Paciente fijo mientras no haya sesión real; debe salir de AuthSessionService antes de usar datos reales
const PACIENTE_DEMO_ID = 1;
const MEDICO_FIJO = 'Dra. Karen Mendoza';
const ESPECIALIDAD_FIJA = 'Psicología Clínica';

// Debe coincidir con el path real de estudiante.routes.ts; la usan el enlace "Volver" y la navegación tras enviar
const RUTA_CITAS = '/bienestar/psicologia/estudiante/citas';

const MODALIDADES = [
  { label: 'Presencial', value: 'Presencial' as const, icon: 'pi pi-building', descripcion: 'En persona' },
  { label: 'Virtual', value: 'Virtual' as const, icon: 'pi pi-video', descripcion: 'En línea' },
];

@Component({
  selector: 'app-solicitar-cita-estudiante',
  standalone: true,
  imports: [FormsModule, RouterLink, ButtonModule, DatePickerModule, TextareaModule],
  templateUrl: './solicitar-cita.html',
})
export class SolicitarCitaEstudiante {
  private readonly citasService = inject(CitasService);
  private readonly router = inject(Router);

  readonly medico = MEDICO_FIJO;
  readonly especialidad = ESPECIALIDAD_FIJA;
  readonly modalidades = MODALIDADES;
  readonly rutaCitas = RUTA_CITAS;

  // El calendario no permite elegir días anteriores a hoy
  readonly fechaMinima = this.obtenerInicioDeHoy();

  // Fecha como objeto Date para el calendario; form.fecha guarda la misma fecha en formato ISO para el servicio
  readonly fechaSeleccionada = signal<Date | null>(null);

  // Campos que fallaron en el último intento de enviar; se van limpiando al corregirlos
  readonly camposFaltantes = signal<ReadonlySet<string>>(new Set());

  // Aviso de error junto al botón de enviar; vacío significa que no hay aviso
  readonly mensaje = signal('');
  readonly enviando = signal(false);
  readonly maxMotivo = 500;
  readonly form: { modalidad: Modalidad | ''; fecha: string; hora: string; motivo: string } = {
    modalidad: '',
    fecha: '',
    hora: '',
    motivo: '',
  };

  // Horas libres del día elegido; si es hoy, solo las que todavía no pasaron
  horariosDisponibles(): string[] {
    if (!this.form.fecha) return [];
    const disponibles = this.citasService.horariosDisponibles(this.form.fecha);
    return this.esFechaDeHoy(this.form.fecha) ? disponibles.filter((hora) => this.horaEsFutura(hora)) : disponibles;
  }

  seleccionarModalidad(modalidad: Modalidad): void {
    this.form.modalidad = modalidad;
    this.limpiarError('modalidad');
  }

  seleccionarFecha(fecha: Date | null): void {
    this.fechaSeleccionada.set(fecha);
    this.form.fecha = fecha ? this.formatearFechaIso(fecha) : '';
    this.limpiarError('fecha');
    this.actualizarHorarios();
  }

  seleccionarHora(hora: string | null): void {
    this.form.hora = hora ?? '';
    this.limpiarError('hora');
  }

  // Si la hora elegida ya no existe en el día nuevo, se descarta para no enviar una hora inválida
  actualizarHorarios(): void {
    if (this.form.hora && !this.horariosDisponibles().includes(this.form.hora)) this.form.hora = '';
  }

  // Fecha en texto largo para confirmarle al estudiante qué día eligió
  fechaSeleccionadaTexto(): string {
    const fecha = this.fechaSeleccionada();
    return fecha
      ? new Intl.DateTimeFormat('es-EC', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).format(fecha)
      : '';
  }

  enviarSolicitud(): void {
    const faltantes = new Set<string>();
    if (!this.form.modalidad) faltantes.add('modalidad');
    if (!this.form.fecha) faltantes.add('fecha');
    if (!this.form.hora) faltantes.add('hora');
    if (!this.form.motivo.trim()) faltantes.add('motivo');
    this.camposFaltantes.set(faltantes);

    if (faltantes.size > 0) {
      this.mensaje.set('Completa los campos resaltados para enviar tu solicitud.');
      return;
    }

    // Nunca ocurre tras la validación de arriba; existe solo para que TypeScript descarte el '' del tipo
    if (!this.form.modalidad) return;
    this.enviando.set(true);
    const resultado = this.citasService.agregarCita({
      pacienteId: PACIENTE_DEMO_ID,
      fecha: this.form.fecha,
      hora: this.form.hora,
      motivo: this.form.motivo.trim(),
      modalidad: this.form.modalidad,
      medico: this.medico,
      especialidad: this.especialidad,
    });
    this.enviando.set(false);

    if (!resultado.ok) {
      this.mensaje.set(resultado.error);
      return;
    }

    // Navega como consecuencia de guardar; "Mis citas" lee ?creada=1 para mostrar el aviso de éxito
    void this.router.navigate([RUTA_CITAS], { queryParams: { creada: '1' } });
  }

  campoInvalido(campo: string): boolean {
    return this.camposFaltantes().has(campo);
  }

  limpiarError(campo: string): void {
    if (!this.camposFaltantes().has(campo)) return;
    const actualizados = new Set(this.camposFaltantes());
    actualizados.delete(campo);
    this.camposFaltantes.set(actualizados);
  }

  private obtenerInicioDeHoy(): Date {
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);
    return hoy;
  }

  // Convierte un Date a "aaaa-mm-dd" con la fecha local, sin pasar por toISOString que usa UTC y puede cambiar el día
  private formatearFechaIso(fecha: Date): string {
    const year = fecha.getFullYear();
    const month = String(fecha.getMonth() + 1).padStart(2, '0');
    const day = String(fecha.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  private esFechaDeHoy(fechaIso: string): boolean {
    return fechaIso === this.formatearFechaIso(new Date());
  }

  private horaEsFutura(hora: string): boolean {
    const [horas, minutos] = hora.split(':').map(Number);
    const fecha = new Date();
    fecha.setHours(horas, minutos, 0, 0);
    return fecha.getTime() > Date.now();
  }
}