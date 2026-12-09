import { RangoInterpretacion } from '../../interfaces/resultado.interface';

// Baremo sobre el puntaje global en porcentaje; el artículo que subiste no lo incluye, viene de la literatura sobre el SISCO
// Algunas fuentes llaman "severo" al último nivel; aquí se usa "profundo" y se cambia solo en la línea del nivel 67 a 100
export const RANGOS_SISCO: RangoInterpretacion[] = [
  {
    min: 0,
    max: 33,
    nivel: 'Estrés leve',
    descripcion: 'El puntaje global se ubica en el rango de estrés leve (0 a 33%).',
  },
  {
    min: 34,
    max: 66,
    nivel: 'Estrés moderado',
    descripcion: 'El puntaje global se ubica en el rango de estrés moderado (34 a 66%).',
  },
  {
    min: 67,
    max: 100,
    nivel: 'Estrés profundo',
    descripcion: 'El puntaje global se ubica en el rango de estrés profundo (67 a 100%).',
  },
];

// Nivel cuando el filtro (ítem 1) es No y el inventario concluye
export const NIVEL_SIN_PREOCUPACION_SISCO = 'Sin preocupación o nerviosismo referido';

// Texto cuando el inventario concluye por el filtro
export const TEXTO_CIERRE_SISCO =
  'Respondió que no ha tenido momentos de preocupación o nerviosismo este semestre, por lo que el inventario concluye.';

// Aviso que acompaña a toda interpretación
export const AVISO_SISCO =
  'Resultado orientativo. La interpretación final corresponde al psicólogo.';
