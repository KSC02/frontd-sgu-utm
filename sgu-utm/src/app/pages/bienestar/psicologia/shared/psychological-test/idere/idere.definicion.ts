import { OpcionRespuesta, PreguntaTest, TestPsicologico } from '../../interfaces/test.interface';

// Lista de números consecutivos, para escribir los rangos de ítems
const rango = (desde: number, hasta: number): number[] =>
  Array.from({ length: hasta - desde + 1 }, (_, i) => desde + i);

// Es un solo test con dos partes: el estado va del ítem 1 al 20 y el rasgo del 21 al 42
export const ITEMS_IDERE = {
  estado: rango(1, 20),
  rasgo: rango(21, 42),
};

// Qué ítems son de depresión (A) y cuáles antagónicos a la depresión (B) en cada escala
// Estado: la hoja decía A = 1, 2, 6, 8, 9, 10, 13, 15, 18, 20 y B = 3, 4, 5, 7, 11, 12, 14, 16, 7, 19, con el 4 y el 10 cambiados y un 7 repetido
// Aquí se corrigió por contenido, como dice el mismo documento: el 4 (cansancio) es de depresión y el 10 (lado bueno) es antagónico; confirmar con la psicóloga
const CLAVE_ESTADO = {
  depresivos: [1, 2, 4, 6, 8, 9, 13, 15, 18, 20],
  antagonicos: [3, 5, 7, 10, 11, 12, 14, 16, 17, 19],
};

// Rasgo: la clave de la hoja (ítems 1 a 22 de esa parte) coincide con el contenido; aquí se desplaza 20 porque va después del estado
const DESPLAZAMIENTO_RASGO = 20;
const CLAVE_RASGO = {
  depresivos: [1, 3, 5, 7, 8, 11, 14, 16, 17, 20, 22].map((n) => n + DESPLAZAMIENTO_RASGO),
  antagonicos: [2, 4, 6, 9, 10, 12, 13, 15, 18, 19, 21].map((n) => n + DESPLAZAMIENTO_RASGO),
};

export const CLAVE_IDERE = { estado: CLAVE_ESTADO, rasgo: CLAVE_RASGO };

// Ítem del estado que pregunta por quitarse la vida, tiene su propia alerta
export const ITEM_SUICIDIO_IDERE = 6;

// Textos de los ítems tal como están en el documento, con dos errores de tipeo corregidos
const TEXTOS_ESTADO = [
  'Pienso que mi futuro es desesperado y no mejorará mi situación',
  'Estoy preocupado',
  'Me siento con confianza en mí mismo',
  'Siento que me canso con facilidad',
  'Creo que no tengo nada de qué arrepentirme',
  'Siento deseos de quitarme la vida',
  'Me siento seguro',
  'Deseo desentenderme de todos los problemas que tengo',
  'Me canso más pronto que antes',
  'Me inclino a ver el lado bueno de las cosas',
  'Me siento bien sexualmente',
  'Ahora no tengo ganas de llorar',
  'He perdido la confianza en mí mismo',
  'Siento necesidad de vivir',
  'Siento que nada me alegra como antes',
  'No tengo sentimientos de culpa',
  'Duermo perfectamente',
  'Me siento incapaz de hacer cualquier trabajo por pequeño que sea',
  'Tengo gran confianza en el porvenir',
  'Me despierto más temprano que antes y me cuesta trabajo volverme a dormir',
];

const TEXTOS_RASGO = [
  'Quisiera ser tan feliz como otras personas',
  'Creo no haber fracasado más que otras personas',
  'Pienso que las cosas me van a salir mal',
  'Creo que he tenido suerte en mi vida',
  'Sufro cuando no me siento reconocido por los demás',
  'Pienso que todo saldrá bien en el futuro',
  'Sufro por no haber alcanzado mis mayores aspiraciones',
  'Me deprimo por pequeñas cosas',
  'Tengo confianza en mí mismo',
  'Me inclino a ver el lado bueno de las cosas',
  'Me siento aburrido',
  'Los problemas no me preocupan más de lo que se merecen',
  'He logrado cumplir mis propósitos fundamentales',
  'Soy indiferente ante las situaciones emocionales',
  'Todo me resulta de interés',
  'Me afectan tanto los desengaños que no me los puedo quitar de la cabeza',
  'Me falta confianza en mí mismo',
  'Me siento lleno de fuerzas y energías',
  'Pienso que los demás me estimulan adecuadamente',
  'Me ahogo en un vaso de agua',
  'Soy una persona alegre',
  'Pienso que la gente no me estimula las cosas buenas que hago',
];

// Las opciones valen de 1 a 4 sin invertir: la polaridad de cada ítem se resuelve al restar B de A
const opcionesDe = (etiquetas: string[]): OpcionRespuesta[] =>
  etiquetas.map((texto, i) => ({ id: i, texto, valor: i + 1 }));

const preguntasDe = (
  textos: string[],
  etiquetas: string[],
  primerId: number,
  depresivos: number[],
): PreguntaTest[] =>
  textos.map((texto, i) => ({
    id: primerId + i,
    tipoRespuesta: 'radio',
    texto,
    categoria: depresivos.includes(primerId + i) ? 'Ítem de depresión (A)' : 'Ítem antagónico (B)',
    opciones: opcionesDe(etiquetas),
    disposicion: 'horizontal',
  }));

export const IDERE: TestPsicologico = {
  id: 'idere',
  nombre: 'IDERE - Inventario de Depresión Estado-Rasgo',
  descripcion:
    'Evaluación orientativa de la depresión en dos partes: cómo se siente la persona ahora (estado) y su tendencia habitual (rasgo). Para mayores de 15 años.',
  instrucciones:
    'Este inventario tiene dos partes. Lea las indicaciones de cada una antes de responder. No hay respuestas buenas ni malas.',
  // El documento no indica la duración, es un estimado por ser un cuestionario de 42 ítems
  duracion: '10 minutos',
  totalPreguntas: 42,
  orientativo: true,

  // Una pantalla por parte, cada una con sus indicaciones y sus opciones
  secciones: [
    {
      titulo: 'Parte 1: Depresión como estado',
      descripcion: 'Marque con qué frecuencia le ocurre cada expresión ahora, en este momento.',
      desde: 1,
      hasta: 20,
    },
    {
      // El documento repite aquí "lo que le pasa ahora", se cambió a "en general" porque el rasgo mide lo habitual
      titulo: 'Parte 2: Depresión como rasgo',
      descripcion: 'Marque con qué frecuencia le ocurre cada expresión en general, de forma habitual.',
      desde: 21,
      hasta: 42,
    },
  ],

  // Las dos escalas se califican y se clasifican por separado
  subescalas: [
    { id: 'estado', nombre: 'Depresión como estado', color: '#2563eb', preguntas: ITEMS_IDERE.estado },
    { id: 'rasgo', nombre: 'Depresión como rasgo', color: '#ea580c', preguntas: ITEMS_IDERE.rasgo },
  ],

  comoSeCalifica:
    'Son dos escalas con cuatro opciones que valen de 1 a 4. En cada una, la mitad de los ítems son de depresión (A) y la otra mitad antagónicos a la depresión (B). Se suma cada grupo y al resultado de A menos B se le suman 50. Estado (ítems 1 a 20): A son los ítems 1, 2, 4, 6, 8, 9, 13, 15, 18 y 20, y B son 3, 5, 7, 10, 11, 12, 14, 16, 17 y 19; hasta 34 es bajo, de 35 a 42 medio y desde 43 alto. Rasgo (ítems 21 a 42): A son 21, 23, 25, 27, 28, 31, 34, 36, 37, 40 y 42, y B son 22, 24, 26, 29, 30, 32, 33, 35, 38, 39 y 41; hasta 35 es bajo, de 36 a 46 medio y desde 47 alto. El estado y el rasgo no se suman.',

  preguntas: [
    ...preguntasDe(TEXTOS_ESTADO, ['No, en absoluto', 'Un poco', 'Bastante', 'Mucho'], 1, CLAVE_ESTADO.depresivos),
    ...preguntasDe(TEXTOS_RASGO, ['Casi nunca', 'Algunas veces', 'Frecuentemente', 'Casi siempre'], 21, CLAVE_RASGO.depresivos),
  ],
};
