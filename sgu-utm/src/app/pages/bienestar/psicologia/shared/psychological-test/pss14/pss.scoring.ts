import {
  EstrategiaEvaluacion,
  MapaRespuestas,
  ResultadoCalculo,
} from '../../interfaces/resultado.interface';
import { PSS } from './pss.definicion';
import { AVISO_PSS, RANGOS_PSS } from './pss.interpretacion';

// Lectura segura de una respuesta numérica
const valorDe = (respuestas: MapaRespuestas, id: number): number | undefined => {
  const valor = respuestas[id];
  return typeof valor === 'number' ? valor : undefined;
};

// La inversión de los ítems 4, 5, 6, 7, 9, 10 y 13 ya viene en el valor de cada opción, aquí solo se suma
export const estrategiaPss: EstrategiaEvaluacion = {
  calcular(respuestas: MapaRespuestas): ResultadoCalculo {
    // Ítems sin responder
    const pendientes = PSS.preguntas
      .filter((p) => valorDe(respuestas, p.id) === undefined)
      .map((p) => p.id);

    const completo = pendientes.length === 0;

    const total = PSS.preguntas.reduce((acc, p) => acc + (valorDe(respuestas, p.id) ?? 0), 0);

    // Sin todos los ítems no se clasifica ni se interpreta
    if (!completo) {
      return { total, interpretacion: '', completo, pendientes };
    }

    const rango = RANGOS_PSS.find((r) => total >= r.min && total <= r.max);

    return {
      total,
      nivel: rango?.nivel ?? 'Sin clasificar',
      interpretacion: rango?.descripcion ?? '',
      recomendacion: AVISO_PSS,
      alertaRiesgo: false,
      completo,
    };
  },
};
