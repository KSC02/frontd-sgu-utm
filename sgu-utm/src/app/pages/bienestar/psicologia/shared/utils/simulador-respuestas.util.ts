import { TestPsicologico } from '../interfaces/test.interface';

/**
 * Genera respuestas simuladas para un test, determinísticas según el id
 * de la evaluación (misma evaluación siempre da las mismas respuestas,
 * no cambia en cada render). Se usa SOLO como fallback visual cuando
 * `evaluacion.respuestas` todavía no existe — es decir, cuando el
 * estudiante aún no completó el test de verdad en su módulo. En cuanto
 * el módulo estudiante guarde respuestas reales, esta función deja de
 * usarse para esa evaluación puntual.
 */
export function simularRespuestas(test: TestPsicologico, semilla: number): Record<number, number> {
  const respuestas: Record<number, number> = {};

  for (const pregunta of test.preguntas) {
    if (!pregunta.opciones || pregunta.opciones.length === 0) continue;

    const indice = (semilla + pregunta.id) % pregunta.opciones.length;
    respuestas[pregunta.id] = pregunta.opciones[indice].valor;
  }

  return respuestas;
}

export function obtenerTextoOpcionElegida(
  test: TestPsicologico,
  preguntaId: number,
  valorElegido: number,
): string {
  const pregunta = test.preguntas.find((p) => p.id === preguntaId);
  const opcion = pregunta?.opciones?.find((o) => o.valor === valorElegido);
  return opcion?.texto ?? '—';
}