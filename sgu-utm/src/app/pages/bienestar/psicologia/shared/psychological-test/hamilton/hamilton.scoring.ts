import {
  EstrategiaEvaluacion,
  MapaRespuestas,
  ResultadoCalculo,
} from '../../interfaces/resultado.interface';
import { HAMILTON } from './hamilton.definicion';
import { AVISO_HAMILTON, RANGOS_HAMILTON } from './hamilton.interpretacion';

// ── Lectura segura de una respuesta numérica ────────────────

const valorDe = (respuestas: MapaRespuestas, id: number): number | undefined => {
  const valor = respuestas[id];
  return typeof valor === 'number' ? valor : undefined;
};

// ── Estrategia de calificación ──────────────────────────────

export const estrategiaHamilton: EstrategiaEvaluacion = {
  calcular(respuestas: MapaRespuestas): ResultadoCalculo {
    // Ítems sin responder (ej. el 14 mientras el psicólogo no lo llene)
    const pendientes = HAMILTON.preguntas
      .filter((p) => valorDe(respuestas, p.id) === undefined)
      .map((p) => p.id);

    const completo = pendientes.length === 0;

    // Suma por subescala (psíquica y somática)
    const subpuntajes: Record<string, number> = {};
    for (const sub of HAMILTON.subescalas ?? []) {
      subpuntajes[sub.id] = sub.preguntas.reduce(
        (acc, id) => acc + (valorDe(respuestas, id) ?? 0),
        0,
      );
    }

    const total = Object.values(subpuntajes).reduce((a, b) => a + b, 0);

    // Sin ítems completos no se clasifica ni se interpreta
    if (!completo) {
      return { total, subpuntajes, interpretacion: '', completo, pendientes };
    }

    const rango = RANGOS_HAMILTON.find((r) => total >= r.min && total <= r.max);

    return {
      total,
      subpuntajes,
      nivel: rango?.nivel ?? 'Sin clasificar',
      interpretacion: rango?.descripcion ?? '',
      recomendacion: AVISO_HAMILTON,
      alertaRiesgo: false,
      completo,
    };
  },
};
