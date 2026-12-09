import {
  EstrategiaEvaluacion,
  MapaRespuestas,
  ResultadoCalculo,
} from '../../interfaces/resultado.interface';
import { calcularFlujo } from '../../utils/flujo-test';
import { ITEMS_SISCO, SISCO } from './sisco.definicion';
import {
  AVISO_SISCO,
  NIVEL_SIN_PREOCUPACION_SISCO,
  RANGOS_SISCO,
  TEXTO_CIERRE_SISCO,
} from './sisco.interpretacion';

// Valor más alto de un ítem de frecuencia (5 = siempre)
const MAXIMO_POR_ITEM = 5;

// Lectura segura de una respuesta numérica
const valorDe = (respuestas: MapaRespuestas, id: number): number | undefined => {
  const valor = respuestas[id];
  return typeof valor === 'number' ? valor : undefined;
};

// Porcentaje del máximo posible (equivale al promedio por 20), redondeado para encajar en los rangos enteros del baremo
const porcentaje = (suma: number, cantidadItems: number): number =>
  Math.round((suma / (cantidadItems * MAXIMO_POR_ITEM)) * 100);

export const estrategiaSisco: EstrategiaEvaluacion = {
  calcular(respuestas: MapaRespuestas): ResultadoCalculo {
    // Con el filtro en No el inventario concluye y el resto de ítems no cuenta
    const flujo = calcularFlujo(SISCO, respuestas);
    const omitidas = new Set(flujo.omitidas);

    // Respuesta de un ítem, ignorando lo que haya quedado guardado en ítems omitidos
    const valor = (id: number): number | undefined =>
      omitidas.has(id) ? undefined : valorDe(respuestas, id);

    // Pendientes: obligatorios, vigentes y sin responder
    const pendientes = SISCO.preguntas
      .filter((p) => p.requerida !== false && !omitidas.has(p.id) && valor(p.id) === undefined)
      .map((p) => p.id);

    const completo = pendientes.length === 0;

    // Suma de puntos de una dimensión
    const sumar = (ids: number[]): number => ids.reduce((acc, id) => acc + (valor(id) ?? 0), 0);

    const sumaEstresores = sumar(ITEMS_SISCO.estresores);
    const sumaSintomas = sumar(ITEMS_SISCO.sintomas);
    const sumaAfrontamiento = sumar(ITEMS_SISCO.afrontamiento);

    // Cada dimensión se expresa como porcentaje del máximo, sin nivel propio
    const subpuntajes: Record<string, number> = {
      estresores: porcentaje(sumaEstresores, ITEMS_SISCO.estresores.length),
      sintomas: porcentaje(sumaSintomas, ITEMS_SISCO.sintomas.length),
      afrontamiento: porcentaje(sumaAfrontamiento, ITEMS_SISCO.afrontamiento.length),
    };

    // Puntaje global: los 29 ítems de frecuencia; la intensidad (ítem 2) queda aparte
    const totalItems =
      ITEMS_SISCO.estresores.length + ITEMS_SISCO.sintomas.length + ITEMS_SISCO.afrontamiento.length;
    const total = porcentaje(sumaEstresores + sumaSintomas + sumaAfrontamiento, totalItems);

    // Sin los ítems obligatorios no se clasifica ni se interpreta
    if (!completo) {
      return { total, subpuntajes, interpretacion: '', completo, pendientes };
    }

    // Filtro en No: concluye sin puntajes
    if (flujo.cerrado) {
      return {
        total: 0,
        subpuntajes: { estresores: 0, sintomas: 0, afrontamiento: 0 },
        nivel: NIVEL_SIN_PREOCUPACION_SISCO,
        interpretacion: TEXTO_CIERRE_SISCO,
        recomendacion: AVISO_SISCO,
        completo,
      };
    }

    // Solo el puntaje global se clasifica, porque más afrontamiento no significa más estrés
    const rango = RANGOS_SISCO.find((r) => total >= r.min && total <= r.max);
    const intensidad = valor(ITEMS_SISCO.intensidad);

    return {
      total,
      subpuntajes,
      nivel: rango?.nivel ?? 'Sin clasificar',
      interpretacion: `Puntaje global: ${total}% del máximo. Intensidad del estrés que refiere (ítem 2): ${intensidad} de 5.`,
      recomendacion: AVISO_SISCO,
      completo,
    };
  },
};
