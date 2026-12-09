import { RangoInterpretacion } from '../../interfaces/resultado.interface';

// Rangos sobre el puntaje total ya multiplicado por 4 (0 a 100), tal como los define el manual
export const RANGOS_COOPERSMITH: RangoInterpretacion[] = [
  {
    min: 0,
    max: 24,
    nivel: 'Nivel de autoestima bajo',
    descripcion: 'El puntaje se ubica en el nivel de autoestima bajo según el manual.',
  },
  {
    min: 25,
    max: 49,
    nivel: 'Nivel de autoestima medio bajo',
    descripcion: 'El puntaje se ubica en el nivel de autoestima medio bajo según el manual.',
  },
  {
    min: 50,
    max: 74,
    nivel: 'Nivel de autoestima medio alto',
    descripcion: 'El puntaje se ubica en el nivel de autoestima medio alto según el manual.',
  },
  {
    min: 75,
    max: 100,
    nivel: 'Nivel de autoestima alto',
    descripcion: 'El puntaje se ubica en el nivel de autoestima alto según el manual.',
  },
];

// Aviso que acompaña a toda interpretación
export const AVISO_COOPERSMITH =
  'Resultado orientativo. El manual no reporta datos de validez ni confiabilidad; la interpretación final corresponde al psicólogo.';
