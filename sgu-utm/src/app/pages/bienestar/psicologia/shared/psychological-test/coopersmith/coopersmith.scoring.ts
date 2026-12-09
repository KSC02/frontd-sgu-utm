import {
  EstrategiaEvaluacion,
  MapaRespuestas,
  ResultadoCalculo,
} from '../../interfaces/resultado.interface';
import { COOPERSMITH } from './coopersmith.definicion';
import { AVISO_COOPERSMITH, RANGOS_COOPERSMITH } from './coopersmith.interpretacion';

// El manual multiplica los puntos por 4 para llevar el total a un máximo de 100
const FACTOR_TOTAL = 4;

// Lectura segura de una respuesta numérica
const valorDe = (respuestas: MapaRespuestas, id: number): number | undefined => {
  const valor = respuestas[id];
  return typeof valor === 'number' ? valor : undefined;
};

// La clave V/F ya viene en el valor de cada opción, aquí solo se suma y se multiplica
export const estrategiaCoopersmith: EstrategiaEvaluacion = {
  calcular(respuestas: MapaRespuestas): ResultadoCalculo {
    // Ítems sin responder
    const pendientes = COOPERSMITH.preguntas
      .filter((p) => valorDe(respuestas, p.id) === undefined)
      .map((p) => p.id);

    const completo = pendientes.length === 0;

    // Puntos directos por subescala (sí mismo, social y familiar)
    const subpuntajes: Record<string, number> = {};
    for (const sub of COOPERSMITH.subescalas ?? []) {
      subpuntajes[sub.id] = sub.preguntas.reduce(
        (acc, id) => acc + (valorDe(respuestas, id) ?? 0),
        0,
      );
    }

    const puntos = COOPERSMITH.preguntas.reduce(
      (acc, p) => acc + (valorDe(respuestas, p.id) ?? 0),
      0,
    );
    const total = puntos * FACTOR_TOTAL;

    // Sin todos los ítems no se clasifica ni se interpreta
    if (!completo) {
      return { total, subpuntajes, interpretacion: '', completo, pendientes };
    }

    const rango = RANGOS_COOPERSMITH.find((r) => total >= r.min && total <= r.max);

    return {
      total,
      subpuntajes,
      nivel: rango?.nivel ?? 'Sin clasificar',
      interpretacion: rango?.descripcion ?? '',
      recomendacion: AVISO_COOPERSMITH,
      alertaRiesgo: false,
      completo,
    };
  },
};
