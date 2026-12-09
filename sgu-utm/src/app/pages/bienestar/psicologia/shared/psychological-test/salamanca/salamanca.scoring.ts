import {
  EstrategiaEvaluacion,
  MapaRespuestas,
  ResultadoCalculo,
} from '../../interfaces/resultado.interface';
import { SALAMANCA } from './salamanca.definicion';
import {
  AVISO_SALAMANCA,
  NIVEL_EN_CORTE_SALAMANCA,
  PUNTO_CORTE_SALAMANCA,
  TEXTO_SIN_CORTE_SALAMANCA,
} from './salamanca.interpretacion';

// Lectura segura de una respuesta numérica
const valorDe = (respuestas: MapaRespuestas, id: number): number | undefined => {
  const valor = respuestas[id];
  return typeof valor === 'number' ? valor : undefined;
};

export const estrategiaSalamanca: EstrategiaEvaluacion = {
  calcular(respuestas: MapaRespuestas): ResultadoCalculo {
    // Ítems sin responder
    const pendientes = SALAMANCA.preguntas
      .filter((p) => valorDe(respuestas, p.id) === undefined)
      .map((p) => p.id);

    const completo = pendientes.length === 0;

    // Cada subescala suma sus dos ítems, de 0 a 6
    const subpuntajes: Record<string, number> = {};
    for (const sub of SALAMANCA.subescalas ?? []) {
      subpuntajes[sub.id] = sub.preguntas.reduce((acc, id) => acc + (valorDe(respuestas, id) ?? 0), 0);
    }

    // Las subescalas que llegan al punto de corte, en el orden del cuestionario
    const enCorte = (SALAMANCA.subescalas ?? []).filter((s) => subpuntajes[s.id] >= PUNTO_CORTE_SALAMANCA);

    // El total cuenta cuántas subescalas llegan al punto de corte, el cuestionario no define una suma global
    const total = enCorte.length;

    // Sin todos los ítems no se interpreta
    if (!completo) {
      return { total, subpuntajes, interpretacion: '', completo, pendientes };
    }

    // Solo las subescalas en el punto de corte llevan nivel, para que no se llenen de texto las demás
    const nivelesSubescala = Object.fromEntries(enCorte.map((s) => [s.id, NIVEL_EN_CORTE_SALAMANCA]));

    return {
      total,
      subpuntajes,
      nivelesSubescala,
      nivel:
        total === 0
          ? 'Ninguna subescala en o sobre el punto de corte'
          : `${total} de ${SALAMANCA.subescalas?.length ?? 11} subescalas en o sobre el punto de corte`,
      interpretacion:
        total === 0
          ? TEXTO_SIN_CORTE_SALAMANCA
          : `Subescalas en o sobre el punto de corte (${PUNTO_CORTE_SALAMANCA} puntos): ${enCorte.map((s) => s.nombre).join(', ')}.`,
      recomendacion: AVISO_SALAMANCA,
      completo,
    };
  },
};