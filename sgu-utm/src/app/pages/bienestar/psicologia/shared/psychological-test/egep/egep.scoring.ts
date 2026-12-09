import {
  CriterioResultado,
  EstrategiaEvaluacion,
  MapaRespuestas,
  ResultadoCalculo,
} from '../../interfaces/resultado.interface';
import { calcularFlujo } from '../../utils/flujo-test';
import { BASE_SI_SINTOMA, CODIGOS_EGEP, EGEP, ITEMS_EGEP } from './egep.definicion';
import {
  AVISO_EGEP,
  NIVEL_CUMPLE_EGEP,
  NIVEL_NO_CUMPLE_EGEP,
  TEXTO_SIN_ACONTECIMIENTO_EGEP,
  UMBRALES_EGEP,
} from './egep.interpretacion';

// Lectura segura de una respuesta numérica
const valorDe = (respuestas: MapaRespuestas, id: number): number | undefined => {
  const valor = respuestas[id];
  return typeof valor === 'number' ? valor : undefined;
};

// Texto Sí o No para los detalles de cada criterio
const siNo = (condicion: boolean): string => (condicion ? 'sí' : 'no');

// Los percentiles del baremo de TEA no se calculan: se muestran solo las puntuaciones directas
// La hoja prorratea las omisiones; aquí todo ítem obligatorio debe responderse, por eso no hay prorrateo
export const estrategiaEgep: EstrategiaEvaluacion = {
  calcular(respuestas: MapaRespuestas): ResultadoCalculo {
    // Sin acontecimientos marcados (ítems 1 a 12) la escala se cierra y el resto de ítems no cuenta
    const flujo = calcularFlujo(EGEP, respuestas);
    const omitidas = new Set(flujo.omitidas);

    // Respuesta de un ítem, ignorando lo que haya quedado guardado en ítems omitidos
    const valor = (id: number): number | undefined =>
      omitidas.has(id) ? undefined : valorDe(respuestas, id);

    // Pendientes: obligatorios, vigentes y sin responder
    const pendientes = EGEP.preguntas
      .filter((p) => p.requerida !== false && !omitidas.has(p.id) && valor(p.id) === undefined)
      .map((p) => p.id);

    const completo = pendientes.length === 0;

    // Número de síntomas (respuestas Sí) e intensidad (suma del grado de molestia 0 a 4) de una escala
    const escala = (ids: number[]): { sintomas: number; intensidad: number } => {
      let sintomas = 0;
      let intensidad = 0;

      for (const id of ids) {
        const v = valor(id) ?? 0;
        if (v >= BASE_SI_SINTOMA) {
          sintomas += 1;
          intensidad += v - BASE_SI_SINTOMA;
        }
      }

      return { sintomas, intensidad };
    };

    const reexperimentacion = escala(ITEMS_EGEP.reexperimentacion);
    const evitacion = escala(ITEMS_EGEP.evitacion);
    const hiperactivacion = escala(ITEMS_EGEP.hiperactivacion);
    const subjetivos = escala(ITEMS_EGEP.subjetivos);

    // Funcionamiento: cuántas de las 7 áreas marcó con Sí
    const areas = ITEMS_EGEP.funcionamiento.filter((id) => valor(id) === 1).length;

    // Puntuaciones directas del perfil de intensidad, el total es R + E + H
    const subpuntajes: Record<string, number> = {
      reexperimentacion: reexperimentacion.intensidad,
      evitacion: evitacion.intensidad,
      hiperactivacion: hiperactivacion.intensidad,
      subjetivos: subjetivos.intensidad,
      funcionamiento: areas,
    };
    const total =
      reexperimentacion.intensidad + evitacion.intensidad + hiperactivacion.intensidad;

    // Sin los ítems obligatorios no se evalúan los criterios
    if (!completo) {
      return { total, subpuntajes, interpretacion: '', completo, pendientes };
    }

    // Criterio A1, parte 1: marcó al menos un acontecimiento (cualquier casilla de los ítems 1 a 12)
    const hayAcontecimiento = ITEMS_EGEP.acontecimientos.some((id) => (valor(id) ?? 0) > 0);

    // Escala cerrada: no hay acontecimiento, el criterio A falla y los demás quedan sin información
    if (!hayAcontecimiento) {
      const sinAplicar = (id: string, nombre: string): CriterioResultado => ({
        id,
        nombre,
        cumple: null,
        detalle: 'No se aplicó',
      });

      return {
        total: 0,
        subpuntajes: {
          reexperimentacion: 0,
          evitacion: 0,
          hiperactivacion: 0,
          subjetivos: 0,
          funcionamiento: 0,
        },
        nivel: NIVEL_NO_CUMPLE_EGEP,
        interpretacion: TEXTO_SIN_ACONTECIMIENTO_EGEP,
        recomendacion: AVISO_EGEP,
        criterios: [
          { id: 'A', nombre: 'A. Exposición a acontecimiento traumático', cumple: false, detalle: 'No marcó ningún acontecimiento' },
          sinAplicar('B', 'B. Reexperimentación'),
          sinAplicar('C', 'C. Evitación y embotamiento afectivo'),
          sinAplicar('D', 'D. Hiperactivación'),
          sinAplicar('E', 'E. Duración'),
          sinAplicar('F', 'F. Funcionamiento'),
        ],
        completo,
      };
    }

    // Criterio A1: acontecimiento marcado y primera vez distinta de "en el último mes" (ítem 15)
    const primeraVezValida = valor(ITEMS_EGEP.primeraVez) !== CODIGOS_EGEP.ultimoMes;
    const a1 = hayAcontecimiento && primeraVezValida;

    // Criterio A2: Sí en miedo, indefensión u horror (ítems 17, 18 o 19)
    const a2 = ITEMS_EGEP.sensaciones.some((id) => valor(id) === 1);

    // Criterios B a F con los umbrales de la hoja de corrección
    const a = a1 && a2;
    const b = reexperimentacion.sintomas >= UMBRALES_EGEP.reexperimentacion;
    const c = evitacion.sintomas >= UMBRALES_EGEP.evitacion;
    const d = hiperactivacion.sintomas >= UMBRALES_EGEP.hiperactivacion;
    const e = valor(ITEMS_EGEP.duracion) !== CODIGOS_EGEP.menosDeUnMes;
    const f = areas >= UMBRALES_EGEP.funcionamiento;

    // TEPT según el instrumento: se cumplen todos los criterios
    const tept = a && b && c && d && e && f;

    const criterios: CriterioResultado[] = [
      {
        id: 'A',
        nombre: 'A. Exposición a acontecimiento traumático',
        cumple: a,
        detalle: `Acontecimiento marcado: ${siNo(hayAcontecimiento)}. Primera vez distinta de "en el último mes": ${siNo(primeraVezValida)}. Miedo, indefensión u horror: ${siNo(a2)}.`,
      },
      {
        id: 'B',
        nombre: 'B. Reexperimentación',
        cumple: b,
        detalle: `Síntomas: ${reexperimentacion.sintomas} (mínimo ${UMBRALES_EGEP.reexperimentacion}).`,
      },
      {
        id: 'C',
        nombre: 'C. Evitación y embotamiento afectivo',
        cumple: c,
        detalle: `Síntomas: ${evitacion.sintomas} (mínimo ${UMBRALES_EGEP.evitacion}).`,
      },
      {
        id: 'D',
        nombre: 'D. Hiperactivación',
        cumple: d,
        detalle: `Síntomas: ${hiperactivacion.sintomas} (mínimo ${UMBRALES_EGEP.hiperactivacion}).`,
      },
      {
        id: 'E',
        nombre: 'E. Duración',
        cumple: e,
        detalle: 'Los problemas duran 1 mes o más.',
      },
      {
        id: 'F',
        nombre: 'F. Funcionamiento',
        cumple: f,
        detalle: `Áreas afectadas: ${areas} (mínimo ${UMBRALES_EGEP.funcionamiento}).`,
      },
      {
        // Informativo: la hoja aclara que no es criterio diagnóstico
        id: 'SCS',
        nombre: 'Síntomas clínicos subjetivos (informativo, no es criterio diagnóstico)',
        cumple: subjetivos.sintomas >= UMBRALES_EGEP.subjetivos,
        detalle: `Síntomas: ${subjetivos.sintomas} (mínimo ${UMBRALES_EGEP.subjetivos}).`,
      },
    ];

    // Especificaciones: solo se completan si se cumplen los criterios de TEPT
    const especificaciones: string[] = [];
    if (tept) {
      const duracion = valor(ITEMS_EGEP.duracion);
      if (duracion === CODIGOS_EGEP.agudo) especificaciones.push('Curso: agudo');
      if (duracion === CODIGOS_EGEP.cronico) especificaciones.push('Curso: crónico');
      if (valor(ITEMS_EGEP.inicio) === CODIGOS_EGEP.inicioDemorado) {
        especificaciones.push('Inicio: demorado');
      }
    }

    return {
      total,
      subpuntajes,
      nivel: tept ? NIVEL_CUMPLE_EGEP : NIVEL_NO_CUMPLE_EGEP,
      // Total + SCS es el segundo indicador del perfil de la hoja
      interpretacion: `Puntuación directa R + E + H: ${total}. Sumando los síntomas clínicos subjetivos: ${total + subjetivos.intensidad}.`,
      recomendacion: AVISO_EGEP,
      criterios,
      especificaciones,
      completo,
    };
  },
};
