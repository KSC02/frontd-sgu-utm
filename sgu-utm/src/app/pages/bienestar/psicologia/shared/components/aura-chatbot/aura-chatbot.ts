import { Component, DestroyRef, ElementRef, Injector, afterNextRender, computed, inject, input, signal, viewChild } from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';

import { MensajeAsistente } from '../../models/asistente.model';
import { AsistenteService } from '../../services/asistente.service';

type EstadoAvatar = 'disponible' | 'escuchando' | 'pensando';

interface MensajeChat {
  autor: 'aura' | 'usuario';
  texto: string;
  // Los mensajes de error se muestran al estudiante pero no se reenvían a la IA, para que el modelo no reciba su propio "no pude responder"
  esError?: boolean;
}

// Debe coincidir con el path real de estudiante.routes.ts; es el destino del enlace de ayuda del chat
const RUTA_SOLICITAR_CITA = '/bienestar/psicologia/estudiante/solicitar-cita';

const RESPUESTAS_POR_ESTADO: Record<string, string[]> = {
  feliz: ['¡Qué alegría verte así! 🌞 Cuéntame, ¿qué fue lo mejor de tu día?'],
  bien: ['Me alegra que estés bien. Si quieres, cuéntame algo que te haya hecho sentir así.'],
  regular: ['Los días regulares también cuentan. ¿Hay algo puntual que te esté pesando hoy?'],
  triste: ['Lamento que te sientas así. Estoy aquí para escucharte, sin apuro. ¿Quieres contarme qué pasó?'],
  muyTriste: ['Quiero que sepas que no estás solo/a en esto. Si lo necesitas, también puedes solicitar una cita con Psicología — yo te ayudo a hacerlo.'],
};

// Mensaje fijo y no una respuesta "inteligente" de respaldo: si la IA cae justo cuando alguien escribe algo delicado, lo más seguro es dirigirlo a una persona real
const MENSAJE_ERROR_ASISTENTE =
  'Ahora mismo no puedo responderte. Si necesitas apoyo, puedes solicitar una cita con Psicología desde la opción "Solicitar cita" del menú.';

@Component({
  selector: 'app-aura-chatbot',
  standalone: true,
  imports: [FormsModule, NgTemplateOutlet, RouterLink],
  templateUrl: './aura-chatbot.html',
  // El host no tiene caja propia para que no reserve espacio en el layout de la página; el widget flota con posición fija
  host: { class: 'contents', '(document:keydown.escape)': 'alPresionarEscape()' },
})
export class AuraChatbotComponent {
  private readonly asistenteService = inject(AsistenteService);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);

  // Signal inputs: todo el componente habla el mismo idioma reactivo
  estadoEmocional = input<string | null>(null);
  nombreEstudiante = input('Estudiante');

  // Debe coincidir con MAX_CARACTERES_POR_MENSAJE de server.js: el servidor es quien valida, esto solo evita que el estudiante escriba de más
  readonly maxCaracteres = 500;

  readonly rutaSolicitarCita = RUTA_SOLICITAR_CITA;

  // Ocho pétalos a 45° forman el ícono de AURA; la plantilla dibuja uno por ángulo
  readonly petalos = [0, 45, 90, 135, 180, 225, 270, 315];

  // Referencias a elementos que existen solo en un estado del widget (cerrado o abierto)
  private readonly listaMensajes = viewChild<ElementRef<HTMLElement>>('listaMensajes');
  private readonly campoMensaje = viewChild<ElementRef<HTMLInputElement>>('campoMensaje');
  private readonly disparador = viewChild<ElementRef<HTMLElement>>('disparador');

  abierto = signal(false);
  estadoAvatar = signal<EstadoAvatar>('disponible');
  mensajes = signal<MensajeChat[]>([]);
  textoInput = signal('');

  // Verdadero mientras se espera la respuesta del servidor, para que el ícono gire
  isLoading = signal(false);

  // Enviar se apaga con el campo vacío o mientras AURA responde, para no gastar saldo con Enter repetido
  readonly puedeEnviar = computed(() => this.textoInput().trim() !== '' && !this.isLoading());

  // El contador solo aparece al acercarse al límite, para no recargar el campo
  readonly mostrarContador = computed(() => this.textoInput().length >= this.maxCaracteres * 0.8);

  private saludoInicialEnviado = false;

  toggleChat(): void {
    this.abierto.set(!this.abierto());
    if (!this.abierto()) return;

    if (!this.saludoInicialEnviado) {
      this.enviarSaludoInicial();
      this.saludoInicialEnviado = true;
    }
    this.enfocar(this.campoMensaje);
  }

  cerrarChat(): void {
    this.abierto.set(false);
    this.enfocar(this.disparador);
  }

  // Escape se escucha en todo el documento, pero solo actúa si el chat está abierto
  alPresionarEscape(): void {
    if (this.abierto()) this.cerrarChat();
  }

  private enviarSaludoInicial(): void {
    // Se lee el input() en el momento de abrir el chat, por eso no hace falta ningún hook de ciclo de vida
    const primerNombre = this.nombreEstudiante().split(' ')[0];
    let saludo = `¡Hola, ${primerNombre}! 👋 Soy AURA, tu asistente de bienestar. ¿Cómo estás hoy?`;

    const estado = this.estadoEmocional();
    if (estado && RESPUESTAS_POR_ESTADO[estado]) {
      const opciones = RESPUESTAS_POR_ESTADO[estado];
      saludo = `¡Hola, ${primerNombre}! 👋 ${opciones[0]}`;
    }

    this.agregarMensajeAura(saludo);
  }

  enviarMensaje(): void {
    const texto = this.textoInput().trim();
    // Bloquear mientras carga evita que Enter repetido dispare varias llamadas
    if (!texto || this.isLoading()) return;

    this.mensajes.update((m) => [...m, { autor: 'usuario', texto }]);
    this.textoInput.set('');
    this.estadoAvatar.set('pensando');
    this.isLoading.set(true);
    this.desplazarAlFinal();

    this.asistenteService
      .preguntar(this.construirHistorial())
      .pipe(
        // Si el componente se destruye con la petición en vuelo, se cancela la suscripción
        takeUntilDestroyed(this.destroyRef),
        finalize(() => {
          this.estadoAvatar.set('disponible');
          this.isLoading.set(false);
        }),
      )
      .subscribe({
        next: (respuesta) =>
          respuesta
            ? this.agregarMensajeAura(respuesta)
            : this.agregarMensajeAura(MENSAJE_ERROR_ASISTENTE, true),
        error: () => this.agregarMensajeAura(MENSAJE_ERROR_ASISTENTE, true),
      });
  }

  onFocoInput(): void {
    this.estadoAvatar.set('escuchando');
  }

  onDesenfoqueInput(): void {
    this.estadoAvatar.set('disponible');
  }

  // Traduce el modelo de la vista (autor 'aura'/'usuario') al contrato con el servidor (rol 'asistente'/'usuario'); se mantienen separados para que cambiar uno no rompa el otro
  private construirHistorial(): MensajeAsistente[] {
    return this.mensajes()
      .filter((mensaje) => !mensaje.esError)
      .map(({ autor, texto }) => ({
        rol: autor === 'usuario' ? 'usuario' : 'asistente',
        texto,
      }));
  }

  private agregarMensajeAura(texto: string, esError = false): void {
    this.mensajes.update((m) => [...m, { autor: 'aura', texto, esError }]);
    this.desplazarAlFinal();
  }

  // Lleva la conversación al último mensaje una vez que Angular lo pintó
  private desplazarAlFinal(): void {
    afterNextRender(
      () => {
        const lista = this.listaMensajes()?.nativeElement;
        lista?.scrollTo({ top: lista.scrollHeight, behavior: 'smooth' });
      },
      { injector: this.injector },
    );
  }

  // Espera a que Angular pinte el elemento antes de enfocarlo, porque el botón y el campo no existen a la vez
  private enfocar(referencia: () => ElementRef<HTMLElement> | undefined): void {
    afterNextRender(() => referencia()?.nativeElement.focus(), { injector: this.injector });
  }
}