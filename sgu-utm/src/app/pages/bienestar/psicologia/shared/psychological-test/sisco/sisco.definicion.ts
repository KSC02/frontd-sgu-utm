import { OpcionRespuesta, PreguntaTest, TestPsicologico } from '../../interfaces/test.interface';

// Lista de números consecutivos, para escribir los rangos de ítems
const rango = (desde: number, hasta: number): number[] =>
  Array.from({ length: hasta - desde + 1 }, (_, i) => desde + i);

// Qué ítems forman cada parte del inventario (la numeración sigue el orden del cuestionario)
export const ITEMS_SISCO = {
  // Ítem 1: filtro Sí o No, con No el inventario concluye
  filtro: 1,
  // Ítem 2: intensidad del estrés de 1 a 5, se muestra aparte y no entra en el puntaje global
  intensidad: 2,
  // Ítems 3 a 10: frecuencia con que las demandas del entorno inquietaron (8 estresores)
  estresores: rango(3, 10),
  // Ítems 11 a 25: frecuencia de los síntomas o reacciones (6 físicas, 5 psicológicas y 4 comportamentales)
  sintomas: rango(11, 25),
  // Ítems 26 a 31: frecuencia de uso de estrategias de afrontamiento
  afrontamiento: rango(26, 31),
};

// ── Opciones de respuesta ──

// Ítem 1: Sí vale 1 y No vale 0
const OPCIONES_FILTRO: OpcionRespuesta[] = [
  { id: 0, texto: 'Sí', valor: 1 },
  { id: 1, texto: 'No', valor: 0 },
];

// Ítem 2: escala de 1 (poco) a 5 (mucho)
const OPCIONES_INTENSIDAD: OpcionRespuesta[] = [
  { id: 0, texto: '1 (poco)', valor: 1 },
  { id: 1, texto: '2', valor: 2 },
  { id: 2, texto: '3', valor: 3 },
  { id: 3, texto: '4', valor: 4 },
  { id: 4, texto: '5 (mucho)', valor: 5 },
];

// Ítems 3 a 31: frecuencia de 1 (nunca) a 5 (siempre)
const OPCIONES_FRECUENCIA: OpcionRespuesta[] = ['Nunca', 'Rara vez', 'Algunas veces', 'Casi siempre', 'Siempre'].map(
  (texto, i) => ({ id: i, texto, valor: i + 1 }),
);

// ── Textos de los ítems ──

const ESTRESORES = [
  'La competencia con los compañeros del grupo',
  'Sobrecarga de tareas y trabajos escolares',
  'La personalidad y el carácter del profesor',
  'Las evaluaciones de los profesores (exámenes, ensayos, trabajos de investigación, etc.)',
  'El tipo de trabajo que te piden los profesores (consulta de temas, fichas de trabajo, ensayos, mapas conceptuales, etc.)',
  'No entender los temas que se abordan en la clase',
  'Participación en clase (responder a preguntas, exposiciones, etc.)',
  'Tiempo limitado para hacer el trabajo',
];

// Cada síntoma lleva su tipo de reacción en categoria, para agruparlos en el reporte
const REACCIONES: [categoria: string, texto: string][] = [
  ['Reacciones físicas', 'Trastornos en el sueño (insomnio o pesadillas)'],
  ['Reacciones físicas', 'Fatiga crónica (cansancio permanente)'],
  ['Reacciones físicas', 'Dolores de cabeza o migrañas'],
  ['Reacciones físicas', 'Problemas de digestión, dolor abdominal o diarrea'],
  ['Reacciones físicas', 'Rascarse, morderse las uñas, frotarse, etc.'],
  ['Reacciones físicas', 'Somnolencia o mayor necesidad de dormir'],
  ['Reacciones psicológicas', 'Inquietud (incapacidad de relajarse y estar tranquilo)'],
  ['Reacciones psicológicas', 'Sentimientos de depresión y tristeza (decaído)'],
  ['Reacciones psicológicas', 'Ansiedad, angustia o desesperación'],
  ['Reacciones psicológicas', 'Problemas de concentración'],
  ['Reacciones psicológicas', 'Sentimiento de agresividad o aumento de irritabilidad'],
  ['Reacciones comportamentales', 'Conflictos o tendencia a polemizar o discutir'],
  ['Reacciones comportamentales', 'Aislamiento de los demás'],
  ['Reacciones comportamentales', 'Desgano para realizar las labores escolares'],
  ['Reacciones comportamentales', 'Aumento o reducción del consumo de alimentos'],
];

const AFRONTAMIENTO = [
  'Habilidad asertiva (defender nuestras preferencias, ideas o sentimientos sin dañar a otros)',
  'Elaboración de un plan y ejecución de sus tareas',
  'Elogios a sí mismo',
  'La religiosidad (oraciones o asistencia a misa)',
  'Búsqueda de información sobre la situación',
  'Ventilación y confidencias (verbalización de la situación que preocupa)',
];

// Las filas "Otra (especifique)" del cuestionario original no se incluyen: no forman parte de los 31 ítems
const frecuencia = (id: number, texto: string, categoria: string): PreguntaTest => ({
  id,
  tipoRespuesta: 'radio',
  texto,
  categoria,
  opciones: OPCIONES_FRECUENCIA,
  disposicion: 'horizontal',
});

export const SISCO: TestPsicologico = {
  id: 'sisco',
  nombre: 'Inventario SISCO del Estrés Académico',
  descripcion:
    'Evaluación orientativa del estrés académico: situaciones que lo generan, reacciones y estrategias de afrontamiento (Barraza, 2007).',
  instrucciones:
    'Responder es voluntario y la información es confidencial. La sinceridad con que respondas es de gran utilidad. Contesta pensando en lo que has vivido durante este semestre. Tu psicólogo revisará las respuestas contigo.',
  duracion: '10 minutos',
  totalPreguntas: 31,
  orientativo: true,

  // Si responde que no ha tenido preocupación o nerviosismo (ítem 1) el inventario concluye
  flujo: {
    cierreAnticipado: {
      preguntas: [ITEMS_SISCO.filtro],
      valor: 0,
      mensaje:
        'Si no has tenido momentos de preocupación o nerviosismo este semestre, el inventario concluye y puedes entregarlo.',
    },
  },

  // Cuatro pantallas, una por cada parte del inventario
  secciones: [
    {
      titulo: 'Parte 1: Preocupación o nerviosismo',
      descripcion: 'Indica si has tenido momentos de preocupación o nerviosismo y qué tan intensos fueron.',
      desde: 1,
      hasta: 2,
    },
    {
      titulo: 'Parte 2: Situaciones que te inquietaron',
      descripcion:
        'Señala con qué frecuencia te inquietaron las siguientes situaciones, donde 1 es nunca y 5 es siempre.',
      desde: 3,
      hasta: 10,
    },
    {
      titulo: 'Parte 3: Reacciones',
      descripcion:
        'Señala con qué frecuencia tuviste las siguientes reacciones físicas, psicológicas y comportamentales cuando estabas preocupado o nervioso.',
      desde: 11,
      hasta: 25,
    },
    {
      titulo: 'Parte 4: Estrategias para enfrentarlo',
      descripcion:
        'Señala con qué frecuencia utilizaste las siguientes estrategias para enfrentar la situación que te causaba preocupación o nerviosismo.',
      desde: 26,
      hasta: 31,
    },
  ],

  // Las tres dimensiones del inventario con su color; cada una se muestra como porcentaje del máximo
  subescalas: [
    { id: 'estresores', nombre: 'Estresores (%)', color: '#ea580c', preguntas: ITEMS_SISCO.estresores },
    { id: 'sintomas', nombre: 'Síntomas o reacciones (%)', color: '#7c3aed', preguntas: ITEMS_SISCO.sintomas },
    { id: 'afrontamiento', nombre: 'Estrategias de afrontamiento (%)', color: '#16a34a', preguntas: ITEMS_SISCO.afrontamiento },
  ],

  // Texto de cómo se califica (se muestra en el reporte)
  comoSeCalifica:
    'El ítem 1 funciona como filtro: si la respuesta es no, el inventario concluye. El ítem 2 mide la intensidad del estrés de 1 a 5 y se muestra aparte. Los 29 ítems de frecuencia (de 1 = nunca a 5 = siempre) se agrupan en tres dimensiones: estresores (ítems 3 a 10), síntomas o reacciones (11 a 25) y estrategias de afrontamiento (26 a 31). Cada puntaje se expresa como porcentaje del máximo posible (promedio por 20). El puntaje global se clasifica así: 0 a 33% estrés leve, 34 a 66% moderado y 67 a 100% profundo. Las dimensiones se muestran como porcentaje sin nivel propio.',

  preguntas: [
    // Parte 1: filtro e intensidad
    {
      id: ITEMS_SISCO.filtro,
      tipoRespuesta: 'radio',
      texto: '¿Durante el transcurso de este semestre has tenido momentos de preocupación o nerviosismo?',
      opciones: OPCIONES_FILTRO,
    },
    {
      id: ITEMS_SISCO.intensidad,
      tipoRespuesta: 'radio',
      texto: 'Señala tu nivel de preocupación o nerviosismo en una escala del 1 al 5, donde (1) es poco y (5) mucho.',
      opciones: OPCIONES_INTENSIDAD,
      disposicion: 'horizontal',
    },

    // Partes 2, 3 y 4: ítems de frecuencia
    ...ESTRESORES.map((texto, i) => frecuencia(ITEMS_SISCO.estresores[i], texto, 'Estresores')),
    ...REACCIONES.map(([categoria, texto], i) => frecuencia(ITEMS_SISCO.sintomas[i], texto, categoria)),
    ...AFRONTAMIENTO.map((texto, i) =>
      frecuencia(ITEMS_SISCO.afrontamiento[i], texto, 'Estrategias de afrontamiento'),
    ),
  ],
};
