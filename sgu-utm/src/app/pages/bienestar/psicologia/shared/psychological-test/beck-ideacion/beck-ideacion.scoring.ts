import {
  EstrategiaEvaluacion,
  MapaRespuestas,
  ResultadoCalculo,
} from '../../interfaces/resultado.interface';
import { calcularFlujo } from '../../utils/flujo-test';
import { BECK_IDEACION } from './beck-ideacion.definicion';
import {
  AVISO_BECK,
  TEXTO_CIERRE_BECK,
  TEXTO_CON_PUNTAJE_BECK,
  TEXTO_SIN_PUNTAJE_BECK,
  UMBRAL_ALERTA_BECK,
} from './beck-ideacion.interpretacion';

// Lectura segura de una respuesta numérica
const valorDe = (respuestas: MapaRespuestas, id: number): number | undefined => {
  const valor = respuestas[id];
  return typeof valor === 'number' ? valor : undefined;
};

export const estrategiaBeckIdeacion: EstrategiaEvaluacion = {
  calcular(respuestas: MapaRespuestas): ResultadoCalculo {
    // Ítems 4 y 5 en 0: el resto no se aplica, cuenta 0 y se ignora lo que haya quedado respondido
    const flujo = calcularFlujo(BECK_IDEACION, respuestas);
    const omitidas = new Set(flujo.omitidas);

    // Pendientes: obligatorios, vigentes y sin responder (los ítems 20 y 21 son opcionales)
    const pendientes = BECK_IDEACION.preguntas
      .filter(
        (p) =>
          p.requerida !== false && !omitidas.has(p.id) && valorDe(respuestas, p.id) === undefined,
      )
      .map((p) => p.id);

    const completo = pendientes.length === 0;

    // Suma por subescala; los ítems 20 y 21 no pertenecen a ninguna, por eso no suman
    const subpuntajes: Record<string, number> = {};
    for (const sub of BECK_IDEACION.subescalas ?? []) {
      subpuntajes[sub.id] = sub.preguntas.reduce(
        (acc, id) => acc + (omitidas.has(id) ? 0 : (valorDe(respuestas, id) ?? 0)),
        0,
      );
    }

    const total = Object.values(subpuntajes).reduce((a, b) => a + b, 0);

    // Sin los ítems obligatorios no se interpreta ni se alerta
    if (!completo) {
      return { total, subpuntajes, interpretacion: '', completo, pendientes };
    }

    // La escala no define niveles de gravedad: solo el texto y la alerta del protocolo
    const interpretacion =
      total === 0
        ? TEXTO_SIN_PUNTAJE_BECK
        : flujo.cerrado
          ? `${TEXTO_CIERRE_BECK} ${TEXTO_CON_PUNTAJE_BECK}`
          : TEXTO_CON_PUNTAJE_BECK;

    return {
      total,
      subpuntajes,
      interpretacion,
      recomendacion: AVISO_BECK,
      alertaRiesgo: total >= UMBRAL_ALERTA_BECK,
      completo,
    };
  },
};
