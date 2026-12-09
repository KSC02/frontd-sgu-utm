import {
  EstrategiaEvaluacion,
  MapaRespuestas,
  ResultadoCalculo,
} from '../../interfaces/resultado.interface';
import { DASS21 } from './dass21.definicion';
import { AVISO_DASS21, RANGOS_DASS21, TEXTO_TOTAL_DASS21 } from './dass21.interpretacion';

// Lectura segura de una respuesta numérica
const valorDe = (respuestas: MapaRespuestas, id: number): number | undefined => {
  const valor = respuestas[id];
  return typeof valor === 'number' ? valor : undefined;
};

// Nivel de una subescala según sus puntos de corte
const nivelDe = (subescalaId: string, puntos: number): string =>
  RANGOS_DASS21[subescalaId]?.find((r) => puntos >= r.min && puntos <= r.max)?.nivel ??
  'Sin clasificar';

export const estrategiaDass21: EstrategiaEvaluacion = {
  calcular(respuestas: MapaRespuestas): ResultadoCalculo {
    // Ítems sin responder
    const pendientes = DASS21.preguntas
      .filter((p) => valorDe(respuestas, p.id) === undefined)
      .map((p) => p.id);

    const completo = pendientes.length === 0;

    // Suma por subescala (depresión, ansiedad y estrés)
    const subpuntajes: Record<string, number> = {};
    for (const sub of DASS21.subescalas ?? []) {
      subpuntajes[sub.id] = sub.preguntas.reduce(
        (acc, id) => acc + (valorDe(respuestas, id) ?? 0),
        0,
      );
    }

    // Indicador general: suma de todos los ítems, sin rangos propios
    const total = Object.values(subpuntajes).reduce((a, b) => a + b, 0);

    // Sin todos los ítems no se clasifica ni se interpreta
    if (!completo) {
      return { total, subpuntajes, interpretacion: '', completo, pendientes };
    }

    // Cada subescala se clasifica por separado; el total no tiene nivel
    const nivelesSubescala = Object.fromEntries(
      Object.entries(subpuntajes).map(([id, puntos]) => [id, nivelDe(id, puntos)]),
    );

    return {
      total,
      subpuntajes,
      nivelesSubescala,
      interpretacion: TEXTO_TOTAL_DASS21,
      recomendacion: AVISO_DASS21,
      completo,
    };
  },
};
