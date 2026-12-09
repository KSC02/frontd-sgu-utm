import {
  EstrategiaEvaluacion,
  MapaRespuestas,
  ResultadoCalculo,
} from '../../interfaces/resultado.interface';
import { GAD7 } from './gad7.definicion';
import {
  AVISO_GAD7,
  RANGOS_GAD7,
  TEXTO_CONSULTA_GAD7,
  UMBRAL_CONSULTA_GAD7,
} from './gad7.interpretacion';

// Lectura segura de una respuesta numérica
const valorDe = (respuestas: MapaRespuestas, id: number): number | undefined => {
  const valor = respuestas[id];
  return typeof valor === 'number' ? valor : undefined;
};

export const estrategiaGad7: EstrategiaEvaluacion = {
  calcular(respuestas: MapaRespuestas): ResultadoCalculo {
    // Ítems sin responder
    const pendientes = GAD7.preguntas
      .filter((p) => valorDe(respuestas, p.id) === undefined)
      .map((p) => p.id);

    const completo = pendientes.length === 0;

    // El total es la suma directa de los 7 ítems, de 0 a 21
    const total = GAD7.preguntas.reduce((acc, p) => acc + (valorDe(respuestas, p.id) ?? 0), 0);

    // Sin todos los ítems no se clasifica ni se interpreta
    if (!completo) {
      return { total, interpretacion: '', completo, pendientes };
    }

    const rango = RANGOS_GAD7.find((r) => total >= r.min && total <= r.max);

    // Desde el umbral de consulta se agrega la recomendación de los autores
    const recomendacion =
      total >= UMBRAL_CONSULTA_GAD7 ? `${AVISO_GAD7} ${TEXTO_CONSULTA_GAD7}` : AVISO_GAD7;

    return {
      total,
      nivel: rango?.nivel ?? 'Sin clasificar',
      interpretacion: rango?.descripcion ?? '',
      recomendacion,
      completo,
    };
  },
};
