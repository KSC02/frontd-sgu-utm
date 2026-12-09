import { RangoInterpretacion } from '../../interfaces/resultado.interface';

// Rangos sobre la puntuación total (10 a 40); el PDF no cubre el 25, aquí queda en baja
export const RANGOS_ROSENBERG: RangoInterpretacion[] = [
  {
    min: 10,
    max: 25,
    nivel: 'Autoestima baja',
    descripcion: 'Existen problemas significativos de autoestima.',
  },
  {
    min: 26,
    max: 29,
    nivel: 'Autoestima media',
    descripcion: 'No presenta problemas de autoestima graves, pero es conveniente mejorarla.',
  },
  {
    min: 30,
    max: 40,
    nivel: 'Autoestima elevada',
    descripcion: 'Se considera una autoestima normal.',
  },
];

// Aviso que acompaña a toda interpretación
export const AVISO_ROSENBERG =
  'Resultado orientativo. La interpretación final corresponde al psicólogo.';
