import { OpcionRespuesta, TestPsicologico } from '../../interfaces/test.interface';

// Ítems 1 al 5 (enunciado positivo): A a D puntúan de 4 a 1
const OPCIONES_POSITIVAS: OpcionRespuesta[] = [
  { id: 0, texto: 'Muy de acuerdo', valor: 4 },
  { id: 1, texto: 'De acuerdo', valor: 3 },
  { id: 2, texto: 'En desacuerdo', valor: 2 },
  { id: 3, texto: 'Muy en desacuerdo', valor: 1 },
];

// Ítems 6 al 10 (enunciado negativo): A a D puntúan de 1 a 4
const OPCIONES_NEGATIVAS: OpcionRespuesta[] = [
  { id: 0, texto: 'Muy de acuerdo', valor: 1 },
  { id: 1, texto: 'De acuerdo', valor: 2 },
  { id: 2, texto: 'En desacuerdo', valor: 3 },
  { id: 3, texto: 'Muy en desacuerdo', valor: 4 },
];

const CATEGORIA_POSITIVA = 'Enunciado positivo';
const CATEGORIA_NEGATIVA = 'Enunciado negativo (puntuación invertida)';

export const ROSENBERG: TestPsicologico = {
  id: 'rosenberg',
  nombre: 'Escala de Autoestima de Rosenberg',
  descripcion:
    'Evaluación orientativa de la autoestima personal: sentimientos de valía personal y de respeto a sí mismo.',
  instrucciones:
    'Conteste las siguientes frases con la respuesta que considere más apropiada. No existen respuestas correctas o incorrectas.',
  duracion: '5 minutos',
  totalPreguntas: 10,
  orientativo: true,

  // Texto de cómo se califica (se muestra en el reporte)
  comoSeCalifica:
    'Escala autoadministrada de 10 ítems: cinco enunciados en forma positiva y cinco en forma negativa, para controlar el efecto de la aquiescencia. En los ítems 1 al 5, las respuestas de A a D puntúan de 4 a 1. En los ítems 6 al 10, puntúan de 1 a 4. La puntuación total va de 10 a 40 puntos.',

  preguntas: [
    {
      id: 1,
      tipoRespuesta: 'radio',
      categoria: CATEGORIA_POSITIVA,
      texto: 'Siento que soy una persona digna de aprecio, al menos en igual medida que los demás.',
      opciones: OPCIONES_POSITIVAS,
    },
    {
      id: 2,
      tipoRespuesta: 'radio',
      categoria: CATEGORIA_POSITIVA,
      texto: 'Estoy convencido/a de que tengo cualidades buenas.',
      opciones: OPCIONES_POSITIVAS,
    },
    {
      id: 3,
      tipoRespuesta: 'radio',
      categoria: CATEGORIA_POSITIVA,
      texto: 'Soy capaz de hacer las cosas tan bien como la mayoría de la gente.',
      opciones: OPCIONES_POSITIVAS,
    },
    {
      id: 4,
      tipoRespuesta: 'radio',
      categoria: CATEGORIA_POSITIVA,
      texto: 'Tengo una actitud positiva hacia mí mismo/a.',
      opciones: OPCIONES_POSITIVAS,
    },
    {
      id: 5,
      tipoRespuesta: 'radio',
      categoria: CATEGORIA_POSITIVA,
      texto: 'En general estoy satisfecho/a de mí mismo/a.',
      opciones: OPCIONES_POSITIVAS,
    },
    {
      id: 6,
      tipoRespuesta: 'radio',
      categoria: CATEGORIA_NEGATIVA,
      texto: 'Siento que no tengo mucho de lo que estar orgulloso/a.',
      opciones: OPCIONES_NEGATIVAS,
    },
    {
      id: 7,
      tipoRespuesta: 'radio',
      categoria: CATEGORIA_NEGATIVA,
      texto: 'En general, me inclino a pensar que soy un fracasado/a.',
      opciones: OPCIONES_NEGATIVAS,
    },
    {
      id: 8,
      tipoRespuesta: 'radio',
      categoria: CATEGORIA_NEGATIVA,
      texto: 'Me gustaría poder sentir más respeto por mí mismo/a.',
      opciones: OPCIONES_NEGATIVAS,
    },
    {
      id: 9,
      tipoRespuesta: 'radio',
      categoria: CATEGORIA_NEGATIVA,
      texto: 'Hay veces que realmente pienso que soy un inútil.',
      opciones: OPCIONES_NEGATIVAS,
    },
    {
      id: 10,
      tipoRespuesta: 'radio',
      categoria: CATEGORIA_NEGATIVA,
      texto: 'A veces creo que no soy buena persona.',
      opciones: OPCIONES_NEGATIVAS,
    },
  ],
};
