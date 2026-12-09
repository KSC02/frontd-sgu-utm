import { OpcionRespuesta, PreguntaTest, TestPsicologico } from '../../interfaces/test.interface';

// Lista de números consecutivos, para escribir los rangos de ítems
const rango = (desde: number, hasta: number): number[] =>
  Array.from({ length: hasta - desde + 1 }, (_, i) => desde + i);

// Cada ítem lleva su texto y si es "positivo" (de calma o bienestar), que puntúa al revés
type ItemIdare = [texto: string, invertido: boolean];

// Ítems de ansiedad estado, tal como están en la hoja STAIE del Excel (los invertidos son 1, 2, 5, 8, 10, 11, 15, 16, 19 y 20)
const ITEMS_ESTADO: ItemIdare[] = [
  ['Me siento calmado.', true],
  ['Me siento seguro.', true],
  ['Estoy tenso.', false],
  ['Estoy contrariado', false],
  ['Me siento a gusto.', true],
  ['Me siento alterado.', false],
  ['Estoy alterado por algún posible contratiempo.', false],
  ['Me siento descansado.', true],
  ['Me siento ansioso.', false],
  ['Me siento cómodo.', true],
  ['Me siento con confianza en mí mismo.', true],
  ['Me siento nervioso.', false],
  ['Estoy agitado.', false],
  ['Me siento “a punto de explotar”.', false],
  ['Me siento relajado.', true],
  ['Me siento satisfecho.', true],
  ['Estoy preocupado.', false],
  ['Me siento muy excitado y aturdido.', false],
  ['Me siento alegre.', true],
  ['Me siento bien.', true],
];

// Ítems de ansiedad rasgo, tal como están en la hoja STAIR del Excel (los invertidos son 1, 6, 7, 10, 13, 16 y 19 de esta parte)
const ITEMS_RASGO: ItemIdare[] = [
  ['Me siento bien.', true],
  ['Me canso rápidamente.', false],
  ['Siento ganas de llorar.', false],
  ['Quisiera ser tan feliz como otros parecen serlo.', false],
  ['Me pierdo cosas por no poder decidirme rápidamente.', false],
  ['Me siento descansado.', true],
  ['Soy una persona “tranquila, serena y sosegada”.', true],
  ['Siento que las dificultades se amontonan al punto de no poder soportarlas.', false],
  ['Me preocupo demasiado por cosas sin importancia.', false],
  ['Soy feliz.', true],
  ['Me inclino a tomar las cosas muy a pecho.', false],
  ['Me falta confianza en mí mismo.', false],
  ['Me siento seguro.', true],
  ['Trato de evitar, enfrentar una crisis o dificultad.', false],
  ['Me siento melancólico.', false],
  ['Estoy satisfecho.', true],
  ['Algunas ideas poco importantes pasan por mi mente y me molestan.', false],
  ['Me afectan tanto los desengaños que no me los puedo quitar de la cabeza.', false],
  ['Soy una persona estable.', true],
  ['Cuando pienso en los asuntos que tengo entre las manos me pongo tenso y alterado.', false],
];

const ETIQUETAS_ESTADO = ['Nada', 'Algo', 'Bastante', 'Mucho'];
const ETIQUETAS_RASGO = ['Casi nunca', 'A veces', 'A menudo', 'Casi siempre'];

// Es un solo test con dos partes: el estado va del ítem 1 al 20 y el rasgo del 21 al 40
export const ITEMS_IDARE = {
  estado: rango(1, 20),
  rasgo: rango(21, 40),
};

// Los ítems invertidos puntúan de 3 a 0 y los demás de 0 a 3, igual que las fórmulas del Excel
const opcionesDe = (etiquetas: string[], invertido: boolean): OpcionRespuesta[] =>
  etiquetas.map((texto, i) => ({ id: i, texto, valor: invertido ? 3 - i : i }));

const preguntasDe = (items: ItemIdare[], etiquetas: string[], primerId: number): PreguntaTest[] =>
  items.map(([texto, invertido], i) => ({
    id: primerId + i,
    tipoRespuesta: 'radio',
    texto,
    categoria: invertido ? 'Puntuación invertida' : 'Puntuación directa',
    opciones: opcionesDe(etiquetas, invertido),
    disposicion: 'horizontal',
  }));

export const IDARE: TestPsicologico = {
  id: 'idare',
  nombre: 'IDARE - Inventario de Ansiedad Estado-Rasgo (STAI)',
  descripcion:
    'Evaluación orientativa de la ansiedad en dos partes: cómo se siente la persona ahora (estado) y cómo se siente habitualmente (rasgo).',
  instrucciones:
    'Este inventario tiene dos partes. Lea las indicaciones de cada una antes de responder. No hay respuestas buenas ni malas.',
  // El Excel no indica la duración, es un estimado por ser un cuestionario de 40 ítems
  duracion: '10 minutos',
  totalPreguntas: 40,
  orientativo: true,
  requiereDatos: true,

  // Una pantalla por parte, cada una con sus indicaciones y sus opciones
  secciones: [
    {
      titulo: 'Parte 1: Ansiedad como estado',
      descripcion:
        'Marque la opción que indique cómo se siente ahora mismo, en este momento. No se detenga demasiado en cada frase y dé la respuesta que mejor describa sus sentimientos ahora.',
      desde: 1,
      hasta: 20,
    },
    {
      titulo: 'Parte 2: Ansiedad como rasgo',
      descripcion:
        'Marque la opción que indique cómo se siente generalmente, en la mayoría de los casos. No se detenga demasiado en cada frase y dé la respuesta que mejor describa cómo se siente habitualmente.',
      desde: 21,
      hasta: 40,
    },
  ],

  // Las dos escalas se califican y se clasifican por separado, cada una con sus normas
  subescalas: [
    { id: 'estado', nombre: 'Ansiedad como estado', color: '#2563eb', preguntas: ITEMS_IDARE.estado },
    { id: 'rasgo', nombre: 'Ansiedad como rasgo', color: '#ea580c', preguntas: ITEMS_IDARE.rasgo },
  ],

  comoSeCalifica:
    'Son dos escalas de 20 ítems con cuatro opciones cada una. En la escala de estado (ítems 1 a 20) los ítems de calma o bienestar (1, 2, 5, 8, 10, 11, 15, 16, 19 y 20) puntúan al revés, de 3 a 0, y los demás de 0 a 3. En la escala de rasgo (ítems 21 a 40) puntúan al revés los de bienestar (21, 26, 27, 30, 33, 36 y 39). Cada escala va de 0 a 60 y se clasifica por separado como bajo, medio o alto con normas según el sexo y el grupo de edad (adolescentes, universitarios y adultos). El estado y el rasgo no se suman.',

  preguntas: [
    ...preguntasDe(ITEMS_ESTADO, ETIQUETAS_ESTADO, 1),
    ...preguntasDe(ITEMS_RASGO, ETIQUETAS_RASGO, 21),
  ],
};
