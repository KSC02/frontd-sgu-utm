// Puntaje mínimo (inclusive) desde el cual una evaluación se considera crítica.
// Valores asumidos: PHQ-9 >= 20 (depresión severa) y GAD-7 >= 15 (ansiedad severa).
// Confírmalos con quien pidió el reporte: si "crítico" incluye "moderadamente severo",
// PHQ-9 baja a 15 y GAD-7 a 10.
const UMBRAL_CRITICO_POR_TEST: Readonly<Record<string, number>> = {
  'phq-9': 20,
  'gad-7': 15,
};

export function sumarRespuestas(respuestas: Record<number, number>): number {
  return Object.values(respuestas).reduce((acumulado, valor) => acumulado + valor, 0);
}

// Única definición de "crítico": si el criterio cambia, se toca solo aquí.
export function esPuntajeCritico(testId: string, puntaje: number): boolean {
  const umbral = UMBRAL_CRITICO_POR_TEST[testId];
  // Un test sin umbral no puede declararse crítico: mejor no clasificar que clasificar mal.
  return umbral !== undefined && puntaje >= umbral;
}