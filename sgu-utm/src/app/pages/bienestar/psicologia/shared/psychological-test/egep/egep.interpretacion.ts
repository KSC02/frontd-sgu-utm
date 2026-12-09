// Mínimo de síntomas (o de áreas) para cumplir cada criterio, tal como indica la hoja de corrección
export const UMBRALES_EGEP = {
  // Criterio B: reexperimentación
  reexperimentacion: 1,
  // Criterio C: evitación y embotamiento afectivo
  evitacion: 3,
  // Criterio D: hiperactivación
  hiperactivacion: 2,
  // Síntomas clínicos subjetivos: informativo, no es criterio diagnóstico
  subjetivos: 3,
  // Criterio F: áreas de funcionamiento afectadas
  funcionamiento: 2,
};

// La hoja titula este resultado como diagnóstico; aquí se muestra como cumplimiento de criterios del instrumento
export const NIVEL_CUMPLE_EGEP = 'Cumple los criterios del instrumento para TEPT';
export const NIVEL_NO_CUMPLE_EGEP = 'No cumple los criterios del instrumento para TEPT';

// Texto cuando la escala se cerró porque no marcó ningún acontecimiento
export const TEXTO_SIN_ACONTECIMIENTO_EGEP =
  'No marcó ningún acontecimiento: no se cumple el criterio A y no se aplicó el resto de la escala.';

// Aviso que acompaña a toda interpretación
export const AVISO_EGEP =
  'Resultado orientativo. El diagnóstico clínico corresponde al psicólogo; las puntuaciones directas no incluyen el baremo de percentiles.';
