import { Injectable, inject, signal } from '@angular/core';
import { BrowserStorageService } from '../../../../../core/service/browser-storage.service';
import { DatosEvaluacion } from '../interfaces/test.interface';

export type EstadoEvaluacion = 'Asignada' | 'En revisión' | 'Completada' | 'Vencida';

export interface Evaluacion {
  id: number;
  testId: string;
  pacienteId: number;
  estado: EstadoEvaluacion;
  fechaAsignacion: string;
  fechaEntrega?: string;
  fechaCompletado?: string;
  // Respuestas del estudiante: id de pregunta -> valor elegido
  respuestas: Record<number, number>;
  // Opción elegida: id de pregunta -> id de opción (distingue opciones con el mismo valor)
  elecciones?: Record<number, number>;
  // Textos libres: id de pregunta -> texto escrito
  textos?: Record<number, string>;
  // Nombre de quien revisó y cerró la evaluación
  revisadoPor?: string;
  // Sexo y grupo de edad, para los tests que se interpretan con normas
  datos?: DatosEvaluacion;
}


const CLAVE = 'sgu-utm.evaluaciones';

@Injectable({ providedIn: 'root' })
export class EvaluacionesService {
  private readonly storage = inject(BrowserStorageService);
  private readonly estado = signal<Evaluacion[]>(this.leer());

  readonly todas = this.estado.asReadonly();

  constructor() {
    // Actualiza la lista cuando otra pestaña guarda cambios
    window.addEventListener('storage', (evento) => {
      if (evento.key === CLAVE) this.estado.set(this.leer());
    });
  }

  obtenerPorPaciente(pacienteId: number): Evaluacion[] {
    return this.estado().filter((e) => e.pacienteId === pacienteId);
  }

  obtenerPorId(id: number): Evaluacion | undefined {
    return this.estado().find((e) => e.id === id);
  }

  // La psicóloga asigna un test a un paciente
  asignar(testId: string, pacienteId: number, datos?: DatosEvaluacion): void {
    const siguienteId = Math.max(0, ...this.estado().map((e) => e.id)) + 1;

    this.guardar([
      ...this.estado(),
      {
        id: siguienteId,
        testId,
        pacienteId,
        estado: 'Asignada',
        fechaAsignacion: new Date().toISOString().slice(0, 10),
        respuestas: {},
        ...(datos ? { datos } : {}),
      },
    ]);
  }

  // El estudiante entrega; queda en revisión si el test tiene ítems del psicólogo, si no se completa
  entregar(
    id: number,
    respuestas: Record<number, number>,
    requiereRevision = true,
    elecciones?: Record<number, number>,
    textos?: Record<number, string>,
  ): void {
    const ahora = new Date().toISOString();

    this.guardar(
      this.estado().map(
        (e): Evaluacion =>
          e.id === id
            ? {
                ...e,
                respuestas,
                ...(elecciones ? { elecciones } : {}),
                ...(textos ? { textos } : {}),
                estado: requiereRevision ? 'En revisión' : 'Completada',
                fechaEntrega: ahora,
                ...(requiereRevision ? {} : { fechaCompletado: ahora }),
              }
            : e,
      ),
    );
  }

  // El psicólogo agrega sus respuestas (ej. ítem 14) y la evaluación queda completada
  completar(
    id: number,
    respuestasPsicologo: Record<number, number>,
    revisadoPor?: string,
  ): void {
    this.guardar(
      this.estado().map(
        (e): Evaluacion =>
          e.id === id
            ? {
                ...e,
                respuestas: { ...e.respuestas, ...respuestasPsicologo },
                estado: 'Completada',
                fechaCompletado: new Date().toISOString(),
                ...(revisadoPor ? { revisadoPor } : {}),
              }
            : e,
      ),
    );
  }

  // Borra todo, útil para repetir las pruebas
  reiniciar(): void {
    this.guardar([]);
  }

  private leer(): Evaluacion[] {
    return this.storage.read<Evaluacion[]>(CLAVE, []);
  }

  private guardar(lista: Evaluacion[]): void {
    this.storage.write(CLAVE, lista);
    this.estado.set(lista);
  }
}
