import { Evaluacion } from '../models/evaluacion.model';

// Prioriza el puntaje ya calculado por el módulo estudiante al completar.
// Si por algún motivo no vino seteado pero sí hay respuestas crudas, se
// suma como respaldo. Si no hay nada, el test sigue pendiente.
export function calcularPuntaje(evaluacion: Evaluacion): number | null {
  if (evaluacion.puntajeTotal != null) return evaluacion.puntajeTotal;
  if (evaluacion.respuestas) {
    return Object.values(evaluacion.respuestas).reduce((acc, v) => acc + v, 0);
  }
  return null;
}