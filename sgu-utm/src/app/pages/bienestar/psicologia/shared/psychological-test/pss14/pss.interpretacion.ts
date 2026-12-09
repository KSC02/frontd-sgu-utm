import { RangoInterpretacion } from '../../interfaces/resultado.interface';

// Rangos sobre la puntuación total (0 a 56), tal como aparecen al final del documento
export const RANGOS_PSS: RangoInterpretacion[] = [
  {
    min: 0,
    max: 18,
    nivel: 'Bajo nivel de estrés percibido',
    descripcion: 'El puntaje se ubica en el rango de bajo nivel de estrés percibido.',
  },
  {
    min: 19,
    max: 37,
    nivel: 'Nivel moderado de estrés percibido',
    descripcion: 'El puntaje se ubica en el rango de nivel moderado de estrés percibido.',
  },
  {
    min: 38,
    max: 56,
    nivel: 'Alto nivel de estrés percibido',
    descripcion: 'El puntaje se ubica en el rango de alto nivel de estrés percibido.',
  },
];

// Aviso que acompaña a toda interpretación
export const AVISO_PSS = 'Resultado orientativo. La interpretación final corresponde al psicólogo.';
