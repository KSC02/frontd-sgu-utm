import { RangoInterpretacion, ResultadoCalculo } from '../interfaces/resultado.interface';
import { TestPsicologico } from '../interfaces/test.interface';
import {
  RANGOS_COOPERSMITH,
  RANGOS_DASS21,
  RANGOS_GAD7,
  RANGOS_HAMILTON,
  RANGOS_PSS,
  PUNTO_CORTE_SALAMANCA,
  RANGOS_ROSENBERG,
  RANGOS_SISCO,
  UMBRALES_EGEP,
  UMBRAL_ALERTA_BECK,
} from '../psychological-test';

// Fila de la tabla de interpretación que se muestra al elegir un test
export interface FilaTablaInterpretacion {
  rango: string;
  etiqueta: string;
}

// Convierte rangos numéricos en filas de la tabla, con un sufijo opcional para la unidad
const filas = (rangos: RangoInterpretacion[], unidad = ''): FilaTablaInterpretacion[] =>
  rangos.map((r) => ({ rango: `${r.min} - ${r.max}${unidad}`, etiqueta: r.nivel }));

// El DASS-21 clasifica cada subescala por separado, así que su tabla trae un bloque por subescala
const NOMBRES_DASS21: Record<string, string> = {
  depresion: 'Depresión',
  ansiedad: 'Ansiedad',
  estres: 'Estrés',
};

// Tabla de interpretación de cada test, sale de las mismas constantes que usa el motor de calificación
export const tablaInterpretacion = (testId: string): FilaTablaInterpretacion[] => {
  switch (testId) {
    case 'hamilton':
      return filas(RANGOS_HAMILTON);
    case 'rosenberg':
      return filas(RANGOS_ROSENBERG);
    case 'coopersmith':
      return filas(RANGOS_COOPERSMITH);
    case 'pss':
      return filas(RANGOS_PSS);
    case 'gad7':
      return filas(RANGOS_GAD7);
    // El puntaje global del SISCO es un porcentaje del máximo
    case 'sisco':
      return filas(RANGOS_SISCO, '%');
    case 'dass21':
      return Object.entries(RANGOS_DASS21).flatMap(([id, rangos]) =>
        rangos.map((r) => ({ rango: `${NOMBRES_DASS21[id] ?? id}: ${r.min} - ${r.max}`, etiqueta: r.nivel })),
      );
    // La escala de Beck no define niveles de gravedad, solo el punto desde el cual indica riesgo
    case 'beck-ideacion':
      return [
        { rango: '0', etiqueta: 'Sin indicadores de ideación suicida en esta escala' },
        {
          rango: `${UMBRAL_ALERTA_BECK} o más`,
          etiqueta: 'Indicativo de riesgo según el protocolo, sin niveles de gravedad',
        },
      ];
    // El EGEP concluye con criterios cumplidos o no, no con rangos de puntaje
    case 'egep':
      return [
        { rango: 'Criterio A', etiqueta: 'Acontecimiento marcado, primera vez distinta de "en el último mes" y miedo, indefensión u horror' },
        { rango: 'Criterio B', etiqueta: `Reexperimentación: al menos ${UMBRALES_EGEP.reexperimentacion} síntoma` },
        { rango: 'Criterio C', etiqueta: `Evitación y embotamiento afectivo: al menos ${UMBRALES_EGEP.evitacion} síntomas` },
        { rango: 'Criterio D', etiqueta: `Hiperactivación: al menos ${UMBRALES_EGEP.hiperactivacion} síntomas` },
        { rango: 'Criterio E', etiqueta: 'Duración: desde hace 1 mes o más' },
        { rango: 'Criterio F', etiqueta: `Funcionamiento: al menos ${UMBRALES_EGEP.funcionamiento} áreas afectadas` },
        { rango: 'A a F', etiqueta: 'Se cumplen todos: cumple los criterios del instrumento para TEPT' },
      ];
    // El Salamanca no tiene niveles: cada subescala está o no en el punto de corte y el total cuenta cuántas lo están
    case 'salamanca':
      return [
        { rango: `0 - ${PUNTO_CORTE_SALAMANCA - 1}`, etiqueta: 'Subescala bajo el punto de corte' },
        { rango: `${PUNTO_CORTE_SALAMANCA} - 6`, etiqueta: 'Subescala en o sobre el punto de corte' },
        { rango: 'Total', etiqueta: 'Número de subescalas en o sobre el punto de corte (0 a 11)' },
      ];
    default:
      return [];
  }
};

// Une nivel, niveles por subescala, interpretación, especificaciones y aviso en un solo texto para el modal
export const textoInterpretacion = (test: TestPsicologico, resultado: ResultadoCalculo): string => {
  const nivelesSubescala = (test.subescalas ?? [])
    .filter((s) => resultado.nivelesSubescala?.[s.id] !== undefined)
    .map((s) => `${s.nombre}: ${resultado.nivelesSubescala?.[s.id]}`)
    .join(', ');

  const partes = [
    resultado.nivel,
    nivelesSubescala,
    resultado.interpretacion,
    resultado.especificaciones?.join(', '),
    resultado.recomendacion,
  ]
    .map((parte) => (parte ?? '').trim().replace(/\.$/, ''))
    .filter((parte) => parte !== '');

  return partes.length > 0 ? `${partes.join('. ')}.` : '';
};