import { OpcionRespuesta, PreguntaTest, TestPsicologico } from '../../interfaces/test.interface';
import { TEXTOS_EGEP } from './egep.textos';

// Lista de números consecutivos, para escribir los rangos de ítems de la hoja de corrección
const rango = (desde: number, hasta: number): number[] =>
  Array.from({ length: hasta - desde + 1 }, (_, i) => desde + i);

// ── Qué ítems usa cada criterio o escala de la hoja de corrección ──

export const ITEMS_EGEP = {
  // Ítems 1 a 12: acontecimientos, el criterio A1 pide marcar al menos uno
  acontecimientos: rango(1, 12),
  // Ítem 15: cuándo ocurrió por primera vez, el criterio A1 pide que no sea "en el último mes"
  primeraVez: 15,
  // Ítems 17 a 19: miedo, indefensión u horror, el criterio A2 pide un Sí en cualquiera
  sensaciones: [17, 18, 19],
  // Ítems 28 a 32: reexperimentación (criterio B)
  reexperimentacion: rango(28, 32),
  // Ítems 33 a 39: evitación y embotamiento afectivo (criterio C)
  evitacion: rango(33, 39),
  // Ítems 40 a 44: hiperactivación (criterio D)
  hiperactivacion: rango(40, 44),
  // Ítems 45 a 53: síntomas clínicos subjetivos, se muestran aparte y no son criterio diagnóstico
  subjetivos: rango(45, 53),
  // Ítem 56: desde cuándo tiene los problemas (criterio E y curso)
  duracion: 56,
  // Ítem 57: cuánto tardaron en aparecer (inicio demorado)
  inicio: 57,
  // Ítems 58 a 64: áreas de funcionamiento afectadas (criterio F)
  funcionamiento: rango(58, 64),
};

// ── Códigos de respuesta guardados (el motor de calificación los decodifica) ──

// Síntomas (ítems 28 a 55): 0 es No, y de 10 a 14 es Sí con grado de molestia 0 a 4 (grado = valor - 10)
export const BASE_SI_SINTOMA = 10;

// Respuestas de los ítems de opción única que el motor necesita reconocer
export const CODIGOS_EGEP = {
  // Ítem 15, "En el último mes"
  ultimoMes: 4,
  // Ítem 56, "Desde hace menos de 1 mes" (criterio E no se cumple)
  menosDeUnMes: 1,
  // Ítem 56, "Desde hace más de 1 mes y menos de 3 meses" (curso agudo)
  agudo: 2,
  // Ítem 56, "Desde hace más de 3 meses" (curso crónico)
  cronico: 3,
  // Ítem 57, "6 meses o más después del acontecimiento" (inicio demorado)
  inicioDemorado: 3,
};

// ── Opciones de respuesta ──

// Acontecimientos: se pueden marcar varias casillas a la vez, el valor guardado es la suma (1, 2 y 4)
const OPCIONES_ACONTECIMIENTO: OpcionRespuesta[] = [
  { id: 0, texto: 'Me sucedió', valor: 1 },
  { id: 1, texto: 'Lo presencié directamente pero no me sucedió', valor: 2 },
  { id: 2, texto: 'Le sucedió a alguien cercano', valor: 4 },
];

// Preguntas de Sí o No: Sí vale 1 y No vale 0
const OPCIONES_SI_NO: OpcionRespuesta[] = [
  { id: 0, texto: 'Sí', valor: 1 },
  { id: 1, texto: 'No', valor: 0 },
];

// Ítem 14: gravedad del acontecimiento, solo se guarda
const OPCIONES_GRAVEDAD: OpcionRespuesta[] = [
  { id: 0, texto: 'Leve', valor: 1 },
  { id: 1, texto: 'Moderada', valor: 2 },
  { id: 2, texto: 'Grave', valor: 3 },
  { id: 3, texto: 'Extrema', valor: 4 },
];

// Ítem 15: cuándo ocurrió por primera vez
const OPCIONES_PRIMERA_VEZ: OpcionRespuesta[] = [
  { id: 0, texto: 'En la infancia o en la adolescencia', valor: 1 },
  { id: 1, texto: 'Hace más de 3 meses', valor: 2 },
  { id: 2, texto: 'Hace más de 1 mes pero menos de 3 meses', valor: 3 },
  { id: 3, texto: 'En el último mes', valor: CODIGOS_EGEP.ultimoMes },
];

// Ítem 16: cuántas veces ocurrió, solo se guarda
const OPCIONES_FRECUENCIA: OpcionRespuesta[] = [
  { id: 0, texto: 'En una única ocasión', valor: 1 },
  { id: 1, texto: 'En varias ocasiones', valor: 2 },
  { id: 2, texto: 'De forma repetida o reiterada', valor: 3 },
];

// Síntomas: la hoja pide Sí o No y, si es Sí, un grado de molestia de 0 a 4; aquí van en una sola respuesta
const GRADOS_MOLESTIA = ['Ninguna', 'Leve', 'Moderada', 'Grave', 'Extrema'];
const OPCIONES_SINTOMA: OpcionRespuesta[] = [
  { id: 0, texto: 'No', valor: 0 },
  ...GRADOS_MOLESTIA.map((grado, i) => ({
    id: i + 1,
    texto: `Sí, molestia ${grado.toLowerCase()}`,
    valor: BASE_SI_SINTOMA + i,
  })),
];

// Ítem 56: desde cuándo tiene los problemas
const OPCIONES_DURACION: OpcionRespuesta[] = [
  { id: 0, texto: 'Desde hace menos de 1 mes', valor: CODIGOS_EGEP.menosDeUnMes },
  { id: 1, texto: 'Desde hace más de 1 mes y menos de 3 meses', valor: CODIGOS_EGEP.agudo },
  { id: 2, texto: 'Desde hace más de 3 meses', valor: CODIGOS_EGEP.cronico },
];

// Ítem 57: cuánto tardaron en aparecer los problemas
const OPCIONES_INICIO: OpcionRespuesta[] = [
  { id: 0, texto: 'Nada más ocurrir el acontecimiento', valor: 1 },
  { id: 1, texto: 'Durante los 6 primeros meses después del acontecimiento', valor: 2 },
  { id: 2, texto: '6 meses o más después del acontecimiento', valor: CODIGOS_EGEP.inicioDemorado },
];

// ── Constructores de preguntas ──

// El texto sale del archivo egep.textos.ts; si falta, se avisa en pantalla para no dejar la pregunta vacía
const texto = (id: number): string => TEXTOS_EGEP[id]?.trim() || `[Falta el texto del ítem ${id}]`;

const unica = (id: number, opciones: OpcionRespuesta[], horizontal = false): PreguntaTest => ({
  id,
  tipoRespuesta: 'radio',
  texto: texto(id),
  opciones,
  ...(horizontal ? { disposicion: 'horizontal' as const } : {}),
});

// Acontecimientos: son opcionales porque no marcar ninguna casilla significa que no le ocurrió
const acontecimiento = (id: number): PreguntaTest => ({
  id,
  tipoRespuesta: 'checkbox',
  texto: texto(id),
  opciones: OPCIONES_ACONTECIMIENTO,
  requerida: false,
  disposicion: 'horizontal',
  // El ítem 12 ("otro acontecimiento") pide además una breve descripción
  ...(id === 12 ? { textoAdicional: 'Descríbalo brevemente' } : {}),
});

export const EGEP: TestPsicologico = {
  id: 'egep',
  nombre: 'EGEP - Estrés postraumático',
  descripcion:
    'Evaluación orientativa de síntomas de estrés postraumático después de un acontecimiento difícil.',
  instrucciones:
    'Responda a todas las preguntas. No hay límite de tiempo ni respuestas correctas o incorrectas. Su psicólogo revisará las respuestas con usted.',
  duracion: '15 - 20 minutos',
  totalPreguntas: 64,
  orientativo: true,

  // Si no marca ningún acontecimiento (ítems 1 a 12) no se cumple el criterio A y no se aplica el resto
  flujo: {
    cierreAnticipado: {
      preguntas: ITEMS_EGEP.acontecimientos,
      valor: 0,
      mensaje:
        'Si no ha vivido, presenciado ni conocido ninguno de estos acontecimientos, puede entregar la prueba. Si marcó alguno, continúe.',
    },
  },

  // Tres pantallas para no mostrar los 64 ítems juntos
  secciones: [
    {
      titulo: 'Sección 1: Acontecimientos',
      descripcion:
        'Marque los acontecimientos que ha vivido, presenciado o que le sucedieron a alguien cercano. Puede marcar una o varias opciones por acontecimiento.',
      desde: 1,
      hasta: 27,
    },
    {
      titulo: 'Sección 2: Síntomas',
      descripcion:
        'Indique si ha tenido cada síntoma durante el último mes en relación con el acontecimiento y, en caso afirmativo, el grado de molestia.',
      desde: 28,
      hasta: 57,
    },
    {
      titulo: 'Sección 3: Funcionamiento',
      descripcion: 'Responda Sí o No sobre el último mes en relación con los síntomas anteriores.',
      desde: 58,
      hasta: 64,
    },
  ],

  // Escalas del perfil de intensidad; la de funcionamiento muestra el número de áreas afectadas
  subescalas: [
    { id: 'reexperimentacion', nombre: 'Reexperimentación (R)', color: '#2563eb', preguntas: ITEMS_EGEP.reexperimentacion },
    { id: 'evitacion', nombre: 'Evitación y embotamiento (E)', color: '#7c3aed', preguntas: ITEMS_EGEP.evitacion },
    { id: 'hiperactivacion', nombre: 'Hiperactivación (H)', color: '#ea580c', preguntas: ITEMS_EGEP.hiperactivacion },
    { id: 'subjetivos', nombre: 'Síntomas clínicos subjetivos', color: '#0d9488', preguntas: ITEMS_EGEP.subjetivos },
    { id: 'funcionamiento', nombre: 'Funcionamiento (áreas afectadas)', color: '#64748b', preguntas: ITEMS_EGEP.funcionamiento },
  ],

  // Texto de cómo se califica (se muestra en el reporte)
  comoSeCalifica:
    'Se evalúan seis criterios. A: haber marcado al menos un acontecimiento (ítems 1 a 12), que el primero no haya ocurrido en el último mes (ítem 15) y haber sentido miedo, indefensión u horror (ítems 17 a 19). B: al menos 1 síntoma de reexperimentación (ítems 28 a 32). C: al menos 3 de evitación y embotamiento afectivo (33 a 39). D: al menos 2 de hiperactivación (40 a 44). E: duración distinta de menos de 1 mes (ítem 56). F: al menos 2 áreas de funcionamiento afectadas (ítems 58 a 64). Si se cumplen todos, el instrumento indica TEPT, con curso agudo o crónico (ítem 56) e inicio demorado (ítem 57). Cada escala suma además el grado de molestia (0 a 4) de sus síntomas, y el total es R + E + H. Los síntomas clínicos subjetivos (ítems 45 a 53) se muestran aparte y no son criterio diagnóstico.',

  preguntas: [
    // Sección 1: acontecimientos (1 a 12) y preguntas sobre el acontecimiento descrito
    ...ITEMS_EGEP.acontecimientos.map(acontecimiento),

    // Ítem 13: descripción breve; la marca con círculo del acontecimiento principal no se captura, la descripción lo identifica
    { id: 13, tipoRespuesta: 'texto', texto: texto(13), requerida: false },

    unica(14, OPCIONES_GRAVEDAD, true),
    unica(15, OPCIONES_PRIMERA_VEZ),
    unica(16, OPCIONES_FRECUENCIA, true),

    // Ítems 17 a 19 (criterio A2) y 20 a 27 (solo se guardan, la hoja no los usa en ningún criterio)
    ...rango(17, 27).map((id) => unica(id, OPCIONES_SI_NO, true)),

    // Sección 2: síntomas (28 a 55) con Sí y grado de molestia, y luego duración e inicio
    ...rango(28, 55).map((id) => unica(id, OPCIONES_SINTOMA, true)),
    unica(56, OPCIONES_DURACION),
    unica(57, OPCIONES_INICIO),

    // Sección 3: funcionamiento (58 a 64)
    ...ITEMS_EGEP.funcionamiento.map((id) => unica(id, OPCIONES_SI_NO, true)),
  ],
};
