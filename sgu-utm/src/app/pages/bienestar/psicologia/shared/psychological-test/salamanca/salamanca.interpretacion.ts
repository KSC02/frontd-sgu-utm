// Puntaje desde el cual una subescala se considera en el punto de corte, cada una va de 0 a 6
// El documento no lo indica; la literatura lo fija en 2 (algunos estudios usan 3), confirmar con la psicóloga
export const PUNTO_CORTE_SALAMANCA = 2;

// Nivel que se muestra en las subescalas que alcanzan el punto de corte
export const NIVEL_EN_CORTE_SALAMANCA = 'En o sobre el punto de corte';

// Texto cuando ninguna subescala alcanza el punto de corte
export const TEXTO_SIN_CORTE_SALAMANCA = `Ninguna subescala alcanza el punto de corte de ${PUNTO_CORTE_SALAMANCA} puntos.`;

// Aviso que acompaña a toda interpretación
export const AVISO_SALAMANCA =
  'Cuestionario de cribado: no es un diagnóstico. Las subescalas en o sobre el punto de corte orientan a una evaluación clínica más profunda; la interpretación final corresponde al psicólogo.';