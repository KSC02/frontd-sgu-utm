import { RangoInterpretacion } from '../../interfaces/resultado.interface';

// Crea un rango con una descripción neutral basada en los puntos de corte del manual
const rango = (min: number, max: number, nivel: string): RangoInterpretacion => ({
  min,
  max,
  nivel,
  descripcion: `${nivel} según los puntos de corte del manual.`,
});

// Puntos de corte por subescala sobre puntaje directo (cada una suma de 0 a 21)
// El nivel "Normal" no está nombrado en el manual: es todo puntaje por debajo del primer corte
export const RANGOS_DASS21: Record<string, RangoInterpretacion[]> = {
  depresion: [
    rango(0, 4, 'Normal'),
    rango(5, 6, 'Depresión leve'),
    rango(7, 10, 'Depresión moderada'),
    rango(11, 13, 'Depresión severa'),
    rango(14, 21, 'Depresión extremadamente severa'),
  ],
  ansiedad: [
    rango(0, 3, 'Normal'),
    rango(4, 4, 'Ansiedad leve'),
    rango(5, 7, 'Ansiedad moderada'),
    rango(8, 9, 'Ansiedad severa'),
    rango(10, 21, 'Ansiedad extremadamente severa'),
  ],
  estres: [
    rango(0, 7, 'Normal'),
    rango(8, 9, 'Estrés leve'),
    rango(10, 12, 'Estrés moderado'),
    rango(13, 16, 'Estrés severo'),
    rango(17, 21, 'Estrés extremadamente severo'),
  ],
};

// Texto del indicador general, el manual no define rangos para el total
export const TEXTO_TOTAL_DASS21 =
  'Indicador general de síntomas emocionales: a mayor puntuación, mayor grado de sintomatología.';

// Aviso que acompaña a toda interpretación
export const AVISO_DASS21 =
  'Resultado orientativo. La interpretación final corresponde al psicólogo.';
