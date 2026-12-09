import { TestPsicologico } from '../interfaces/test.interface';

// Respuestas puntuadas: id de pregunta -> valor
type Respuestas = Record<number, number | string | number[]>;

export interface EstadoFlujo {
  cerrado: boolean;
  omitidas: number[];
  mensaje?: string;
}

// Si se cumple el cierre anticipado, las preguntas posteriores no se aplican y cuentan 0
export const calcularFlujo = (test: TestPsicologico, respuestas: Respuestas): EstadoFlujo => {
  const cierre = test.flujo?.cierreAnticipado;
  if (!cierre) return { cerrado: false, omitidas: [] };

  const cumple = cierre.preguntas.every((id) => respuestas[id] === cierre.valor);
  if (!cumple) return { cerrado: false, omitidas: [] };

  const ultima = Math.max(...cierre.preguntas);
  const omitidas = test.preguntas.filter((p) => p.id > ultima).map((p) => p.id);

  return { cerrado: true, omitidas, mensaje: cierre.mensaje };
};
