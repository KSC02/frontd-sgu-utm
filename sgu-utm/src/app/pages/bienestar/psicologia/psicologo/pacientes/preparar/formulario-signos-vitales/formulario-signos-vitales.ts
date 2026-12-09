import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { InputGroupModule } from 'primeng/inputgroup';
import { InputGroupAddonModule } from 'primeng/inputgroupaddon';
import { InputTextModule } from 'primeng/inputtext';
import { TextareaModule } from 'primeng/textarea';
import { SolicitudesPreparacionService } from '../../../shared/services/solicitudes-preparacion.service';
import { SignosVitalesService } from '../../../shared/services/signos-vitales.service';
import { PacientesService } from '../../../shared/services/pacientes.service';
import { PreparadosService } from '../../../shared/services/preparados.service';
import { calcularEdadDetallada } from '../../../shared/utils/edad.util';

@Component({
  selector: 'app-formulario-signos-vitales',
  standalone: true,
  imports: [
    FormsModule,
    ButtonModule,
    InputGroupModule,
    InputGroupAddonModule,
    InputTextModule,
    TextareaModule,
  ],
  templateUrl: './formulario-signos-vitales.html',
})
export class FormularioSignosVitales implements OnInit, OnDestroy {
  // El id llega del padre porque este componente se usa como modal embebido y ya no como ruta
  @Input({ required: true }) solicitudId!: number;

  // Se emite al cancelar o al hacer clic fuera del modal
  @Output() cerrado = new EventEmitter<void>();

  // Se emite tras registrar los signos vitales con éxito
  @Output() guardado = new EventEmitter<void>();

  private solicitudesService = inject(SolicitudesPreparacionService);
  private signosVitalesService = inject(SignosVitalesService);
  private pacientesService = inject(PacientesService);
  private preparadosService = inject(PreparadosService);

  // Solicitud abierta; es undefined si el id no existe y la plantilla muestra el aviso
  solicitud = computed(() => this.solicitudesService.obtenerPorId(this.solicitudId));

  // Paciente dueño de la solicitud; depende de la solicitud, por eso es computed encadenado
  paciente = computed(() => {
    const s = this.solicitud();
    return s ? this.pacientesService.obtenerPorId(s.pacienteId) : undefined;
  });

  // Reloj interno que fuerza el recálculo de la edad
  private ahora = signal(new Date());
  private intervalId?: ReturnType<typeof setInterval>;

  edad = computed(() => {
    const p = this.paciente();
    // Leer el signal registra la dependencia para que la edad se recalcule con cada tick
    this.ahora();
    return p ? calcularEdadDetallada(p.fechaNacimiento) : null;
  });

  // Los campos numéricos arrancan en null para distinguir "vacío" de un 0 real
  form = {
    temperatura: null as number | null,
    pulso: null as number | null,
    peso: null as number | null,
    presionArterial: '',
    frecuenciaRespiratoria: null as number | null,
    talla: null as number | null,
    observacion: '',
  };

  guardando = signal(false);
  error = signal<string | null>(null);
  mensajeExito = signal<string | null>(null);

  // Actualiza el reloj cada minuto para mantener la edad al día sin recargar
  ngOnInit(): void {
    this.intervalId = setInterval(() => this.ahora.set(new Date()), 60000);
  }

  // Se libera el intervalo para que no siga corriendo después de cerrar el modal
  ngOnDestroy(): void {
    if (this.intervalId) clearInterval(this.intervalId);
  }

  limpiar(): void {
    this.form = {
      temperatura: null,
      pulso: null,
      peso: null,
      presionArterial: '',
      frecuenciaRespiratoria: null,
      talla: null,
      observacion: '',
    };
    this.error.set(null);
  }

  guardar(): void {
    const s = this.solicitud();
    const p = this.paciente();

    // Sin solicitud o paciente no hay nada que guardar; la plantilla ya muestra ese estado
    if (!s || !p) return;

    // Todos los signos son obligatorios; la observación es el único campo opcional
    if (
      this.form.temperatura === null ||
      this.form.pulso === null ||
      this.form.peso === null ||
      !this.form.presionArterial.trim() ||
      this.form.frecuenciaRespiratoria === null ||
      this.form.talla === null
    ) {
      this.error.set('Completa todos los signos vitales antes de guardar.');
      return;
    }

    this.guardando.set(true);
    this.error.set(null);

    // Paso 1: se registran los signos vitales del paciente
    this.signosVitalesService.crear({
      pacienteId: p.id,
      solicitudId: s.id,
      temperatura: this.form.temperatura,
      pulso: this.form.pulso,
      peso: this.form.peso,
      presionArterial: this.form.presionArterial.trim(),
      frecuenciaRespiratoria: this.form.frecuenciaRespiratoria,
      talla: this.form.talla,
      observacion: this.form.observacion.trim() || undefined,
    });

    // Paso 2: la solicitud sale de la lista de "Preparar"
    this.solicitudesService.marcarPreparado(s.id);

    // Paso 3: el paciente entra a la cola de "Lista de preparados" para psicología
    this.preparadosService.agregar({
      pacienteId: p.id,
      observacion: this.form.observacion.trim() || 'Signos vitales dentro de parámetros normales.',
      // La toma de signos siempre ocurre en la clínica, por eso la modalidad va fija
      modalidad: 'Presencial',
      hora: s.hora,
      fecha: s.fecha,
      estado: 'Preparado',
    });

    this.guardando.set(false);
    this.mensajeExito.set('Signos vitales registrados. Paciente listo para consulta.');

    // Pausa breve para que el usuario alcance a leer la confirmación antes de cerrar
    setTimeout(() => {
      this.guardado.emit();
    }, 1200);
  }

  cancelar(): void {
    this.cerrado.emit();
  }
}