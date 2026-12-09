import {
  EstrategiaEvaluacion,
  MapaRespuestas,
  ResultadoCalculo,
} from '../../interfaces/resultado.interface';
import { ROSENBERG } from './rosenberg.definicion';
import { AVISO_ROSENBERG, RANGOS_ROSENBERG } from './rosenberg.interpretacion';

// Lectura segura de una respuesta numérica
const valorDe = (respuestas: MapaRespuestas, id: number): number | undefined => {
  const valor = respuestas[id];
  return typeof valor === 'number' ? valor : undefined;
};

// La inversión de los ítems 6 al 10 ya viene en el valor de cada opción, aquí solo se suma
export const estrategiaRosenberg: EstrategiaEvaluacion = {
  calcular(respuestas: MapaRespuestas): ResultadoCalculo {
    // Ítems sin responder
    const pendientes = ROSENBERG.preguntas
      .filter((p) => valorDe(respuestas, p.id) === undefined)
      .map((p) => p.id);

    const completo = pendientes.length === 0;

    const total = ROSENBERG.preguntas.reduce(
      (acc, p) => acc + (valorDe(respuestas, p.id) ?? 0),
      0,
    );

    // Sin todos los ítems no se clasifica ni se interpreta
    if (!completo) {
      return { total, interpretacion: '', completo, pendientes };
    }

    const rango = RANGOS_ROSENBERG.find((r) => total >= r.min && total <= r.max);

    return {
      total,
      nivel: rango?.nivel ?? 'Sin clasificar',
      interpretacion: rango?.descripcion ?? '',
      recomendacion: AVISO_ROSENBERG,
      alertaRiesgo: false,
      completo,
    };
  },
};
