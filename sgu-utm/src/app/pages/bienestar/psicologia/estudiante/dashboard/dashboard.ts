import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { LocalDataService } from '../../shared/services/local-data.service';
import { AuraChatbotComponent } from '../../shared/components/aura-chatbot/aura-chatbot';

type EstadoEmocional = 'feliz' | 'bien' | 'regular' | 'triste' | 'muyTriste';
type Recomendacion = { titulo: string; mensaje: string; consejo: string; frase: string; autor: string; sugerirCita: boolean };

const RUTA_ESTUDIANTE = '/bienestar/psicologia/estudiante';
const ESTADOS_EMOCIONALES = [
  { id: 'feliz' as const, texto: 'Muy bien', icon: 'pi pi-sun' },
  { id: 'bien' as const, texto: 'Bien', icon: 'pi pi-thumbs-up' },
  { id: 'regular' as const, texto: 'Regular', icon: 'pi pi-minus-circle' },
  { id: 'triste' as const, texto: 'Triste', icon: 'pi pi-heart' },
  { id: 'muyTriste' as const, texto: 'Muy mal', icon: 'pi pi-heart-fill' },
];
const ACCESOS = [
  { icono: 'pi pi-calendar-plus', titulo: 'Solicitar cita', texto: 'Registra una nueva solicitud de atención.', ruta: `${RUTA_ESTUDIANTE}/solicitar-cita` },
  { icono: 'pi pi-calendar', titulo: 'Mis citas', texto: 'Consulta tus solicitudes de atención.', ruta: `${RUTA_ESTUDIANTE}/citas` },
  { icono: 'pi pi-file-edit', titulo: 'Evaluaciones', texto: 'Completa tus cuestionarios de bienestar.', ruta: `${RUTA_ESTUDIANTE}/evaluaciones` },
];
const CONSEJOS: Record<EstadoEmocional, readonly Recomendacion[]> = {
  feliz: [
    { titulo: 'Qué buena energía', mensaje: 'Nos alegra saber que estás teniendo un buen día.', consejo: 'Comparte algo positivo y reserva unos minutos para agradecer lo que salió bien.', frase: 'La felicidad depende de nosotros mismos.', autor: 'Aristóteles', sugerirCita: false },
    { titulo: 'Sigue cultivando tu bienestar', mensaje: 'Tu ánimo positivo es una fortaleza que vale la pena cuidar.', consejo: 'Mantén una rutina de descanso, alimentación y movimiento.', frase: 'Haz cada día una obra maestra.', autor: 'John Wooden', sugerirCita: false },
  ],
  bien: [
    { titulo: 'Vas por buen camino', mensaje: 'Tener un día estable también es un logro importante.', consejo: 'Toma una pausa breve, hidrátate y organiza una prioridad para hoy.', frase: 'El bienestar se construye en pequeños pasos.', autor: 'Anónimo', sugerirCita: false },
    { titulo: 'Cuida ese equilibrio', mensaje: 'Darte atención hoy puede ayudarte a sentirte aún mejor.', consejo: 'Agenda un momento agradable para ti o conversa con alguien de confianza.', frase: 'Nada es tan fuerte como un corazón sereno.', autor: 'Séneca', sugerirCita: false },
  ],
  regular: [
    { titulo: 'No tienes que resolver todo hoy', mensaje: 'Los días regulares son parte de la vida universitaria.', consejo: 'Divide una tarea grande en un paso pequeño y empieza por ese.', frase: 'Siempre parece imposible hasta que se hace.', autor: 'Nelson Mandela', sugerirCita: false },
    { titulo: 'Date permiso para pausar', mensaje: 'Reconocer cómo te sientes es una forma de cuidarte.', consejo: 'Respira lentamente durante un minuto y escribe algo que sí puedes controlar.', frase: 'La calma es la cuna del poder.', autor: 'Josiah Gilbert Holland', sugerirCita: false },
  ],
  triste: [
    { titulo: 'No tienes que atravesarlo sin apoyo', mensaje: 'Sentirse triste puede ser difícil.', consejo: 'Habla con alguien de confianza y considera solicitar una cita con Psicología.', frase: 'Incluso la noche más oscura termina con el amanecer.', autor: 'Victor Hugo', sugerirCita: true },
    { titulo: 'Tu bienestar importa', mensaje: 'Pedir acompañamiento es una decisión valiente.', consejo: 'Busca un lugar seguro y registra una solicitud si necesitas conversar.', frase: 'La esperanza permite ver luz aun en la oscuridad.', autor: 'Desmond Tutu', sugerirCita: true },
  ],
  muyTriste: [
    { titulo: 'Mereces apoyo', mensaje: 'No estás solo; puedes pedir acompañamiento.', consejo: 'Contacta a una persona de confianza y solicita una cita psicológica. Si estás en peligro, comunícate con emergencias locales.', frase: 'Después de la tormenta, el sol vuelve a aparecer.', autor: 'Khalil Gibran', sugerirCita: true },
    { titulo: 'Tu seguridad es prioridad', mensaje: 'No tienes que cargar con esto por tu cuenta.', consejo: 'Busca apoyo cercano. Si podrías hacerte daño o estás en peligro, contacta de inmediato a emergencias locales.', frase: 'Mientras haya vida, hay esperanza.', autor: 'Cicerón', sugerirCita: true },
  ],
};

@Component({
  selector: 'app-estudiante-dashboard',
  standalone: true,
  imports: [RouterLink, ButtonModule, TagModule, AuraChatbotComponent],
  templateUrl: './dashboard.html',
})
export class EstudianteDashboard {
  private readonly datos = inject(LocalDataService);

  // Nombre fijo mientras no se lea de la sesión
  readonly nombreEstudiante = 'Kevin';
  readonly accesos = ACCESOS;
  readonly estados = ESTADOS_EMOCIONALES;

  // Destino del botón "Solicitar una cita" del consejo; es el mismo de ACCESOS
  readonly rutaSolicitarCita = `${RUTA_ESTUDIANTE}/solicitar-cita`;

  // Estado guardado de una visita anterior; se lee una sola vez porque se usa para dos señales
  private readonly estadoGuardado = this.leerEstado();
  readonly estadoSeleccionado = signal<EstadoEmocional | null>(this.estadoGuardado);

  // El consejo se elige al azar entre los del estado; al volver a entrar puede salir otro
  readonly recomendacion = signal<Recomendacion | null>(this.estadoGuardado ? this.elegirConsejo(this.estadoGuardado) : null);
  readonly estadoRegistrado = computed(() => this.estadoSeleccionado() !== null);

  seleccionarEstado(estado: EstadoEmocional | null): void {
    if (!estado) return;
    this.estadoSeleccionado.set(estado);
    this.datos.guardarEstadoEmocional(estado);
    this.recomendacion.set(this.elegirConsejo(estado));
  }

  // Solo devuelve un estado conocido; cualquier otro valor guardado se ignora
  private leerEstado(): EstadoEmocional | null {
    const estado = this.datos.obtenerEstadoEmocional();
    return ESTADOS_EMOCIONALES.some((opcion) => opcion.id === estado) ? estado as EstadoEmocional : null;
  }

  private elegirConsejo(estado: EstadoEmocional): Recomendacion {
    const opciones = CONSEJOS[estado];
    return opciones[Math.floor(Math.random() * opciones.length)];
  }

}