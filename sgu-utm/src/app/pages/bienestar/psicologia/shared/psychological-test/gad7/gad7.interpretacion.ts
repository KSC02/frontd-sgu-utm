import { RangoInterpretacion } from '../../interfaces/resultado.interface';

// Puntos de corte sobre el total (0 a 21), tal como los sugieren los autores
export const RANGOS_GAD7: RangoInterpretacion[] = [
  {
    min: 0,
    max: 4,
    nivel: 'Sin ansiedad apreciable',
    descripcion: 'No se aprecia ansiedad.',
  },
  {
    min: 5,
    max: 9,
    nivel: 'Ansiedad leve',
    descripcion: 'Se aprecian síntomas de ansiedad leves.',
  },
  {
    min: 10,
    max: 14,
    nivel: 'Ansiedad moderada',
    descripcion: 'Se aprecian síntomas de ansiedad moderados.',
  },
  {
    min: 15,
    max: 21,
    nivel: 'Ansiedad severa',
    descripcion: 'Se aprecian síntomas de ansiedad severos.',
  },
];

// Puntaje desde el cual los autores recomiendan consultar con un profesional de la salud
export const UMBRAL_CONSULTA_GAD7 = 10;

// Frase que se agrega al aviso cuando se llega al umbral de consulta
export const TEXTO_CONSULTA_GAD7 =
  'Con 10 puntos o más los autores recomiendan consultar con un profesional de la salud.';

// Aviso que acompaña a toda interpretación
export const AVISO_GAD7 = 'Resultado orientativo. La interpretación final corresponde al psicólogo.';
