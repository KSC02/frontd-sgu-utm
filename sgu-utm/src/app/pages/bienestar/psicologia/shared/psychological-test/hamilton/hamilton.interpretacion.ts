import { RangoInterpretacion } from '../../interfaces/resultado.interface';

// ── Rangos sobre la puntuación total (0 a 56) ───────────────

export const RANGOS_HAMILTON: RangoInterpretacion[] = [
  {
    min: 0,
    max: 17,
    nivel: 'Ansiedad leve',
    descripcion: 'Los síntomas de ansiedad se ubican en un nivel leve.',
  },
  {
    min: 18,
    max: 24,
    nivel: 'Ansiedad moderada',
    descripcion: 'Los síntomas de ansiedad se ubican en un nivel moderado.',
  },
  {
    min: 25,
    max: 56,
    nivel: 'Ansiedad severa',
    descripcion: 'Los síntomas de ansiedad se ubican en un nivel severo.',
  },
];

// ── Aviso que acompaña a toda interpretación ────────────────

export const AVISO_HAMILTON =
  'Resultado orientativo. La interpretación final corresponde al psicólogo.';
