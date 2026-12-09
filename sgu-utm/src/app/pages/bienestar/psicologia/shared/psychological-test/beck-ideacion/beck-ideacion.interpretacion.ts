// Puntaje desde el cual el protocolo considera indicativo de riesgo (cámbialo aquí si la psicóloga lo ajusta)
export const UMBRAL_ALERTA_BECK = 1;

// Texto cuando hay puntaje en la escala
export const TEXTO_CON_PUNTAJE_BECK =
  'Una puntuación de 1 o más se considera indicativa de riesgo y, a mayor puntuación, mayor riesgo. Debe valorarse con el juicio clínico.';

// Texto cuando el total es 0
export const TEXTO_SIN_PUNTAJE_BECK =
  'Sin indicadores de ideación suicida en esta escala. Debe valorarse con el juicio clínico.';

// Texto cuando la escala se cerró antes de tiempo por los ítems 4 y 5
export const TEXTO_CIERRE_BECK =
  'Los ítems 4 y 5 puntuaron 0: según el protocolo indica inexistencia de intencionalidad suicida y no se continuó aplicando la escala.';

// Aviso que acompaña a toda interpretación, la escala no define rangos de gravedad
export const AVISO_BECK =
  'Resultado orientativo. La escala no define puntos de corte de gravedad ni debe ser el único criterio; la valoración corresponde al psicólogo.';
