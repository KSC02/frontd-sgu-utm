import { OpcionRespuesta, PreguntaTest, TestPsicologico } from '../../interfaces/test.interface';

// Opciones iguales para los 21 ítems, el valor es el puntaje directo
const OPCIONES_DASS21: OpcionRespuesta[] = [
  { id: 0, texto: 'No me ha ocurrido', valor: 0 },
  { id: 1, texto: 'Me ha ocurrido un poco, o durante parte del tiempo', valor: 1 },
  { id: 2, texto: 'Me ha ocurrido bastante, o durante una buena parte del tiempo', valor: 2 },
  { id: 3, texto: 'Me ha ocurrido mucho, o la mayor parte del tiempo', valor: 3 },
];

const pregunta = (id: number, texto: string): PreguntaTest => ({
  id,
  tipoRespuesta: 'radio',
  texto,
  opciones: OPCIONES_DASS21,
});

export const DASS21: TestPsicologico = {
  id: 'dass21',
  nombre: 'Escala de Depresión, Ansiedad y Estrés (DASS-21)',
  descripcion:
    'Evaluación orientativa de síntomas emocionales de depresión, ansiedad y estrés durante la última semana.',
  instrucciones:
    'Lee cada afirmación y elige el grado en que te ha ocurrido durante la semana pasada. No existen respuestas correctas o incorrectas.',
  duracion: '5 - 10 minutos',
  totalPreguntas: 21,
  orientativo: true,

  // Subescalas del manual con su color para el reporte
  subescalas: [
    {
      id: 'depresion',
      nombre: 'Depresión',
      color: '#2563eb',
      preguntas: [3, 5, 10, 13, 16, 17, 21],
    },
    {
      id: 'ansiedad',
      nombre: 'Ansiedad',
      color: '#ea580c',
      preguntas: [2, 4, 7, 9, 15, 19, 20],
    },
    {
      id: 'estres',
      nombre: 'Estrés',
      color: '#7c3aed',
      preguntas: [1, 6, 8, 11, 12, 14, 18],
    },
  ],

  // Texto de cómo se califica (se muestra en el reporte)
  comoSeCalifica:
    'Cada ítem se puntúa de 0 a 3. El DASS-21 tiene tres subescalas: depresión (ítems 3, 5, 10, 13, 16, 17 y 21), ansiedad (ítems 2, 4, 7, 9, 15, 19 y 20) y estrés (ítems 1, 6, 8, 11, 12, 14 y 18). Cada subescala se evalúa por separado sumando los puntajes de sus ítems y se clasifica con sus puntos de corte. Sumando todos los ítems se obtiene un indicador general de síntomas emocionales: a mayor puntuación, mayor sintomatología.',

  preguntas: [
    pregunta(1, 'Me ha costado mucho descargar la tensión.'),
    pregunta(2, 'Me di cuenta que tenía la boca seca.'),
    pregunta(3, 'No podía sentir ningún sentimiento positivo.'),
    pregunta(4, 'Se me hizo difícil respirar.'),
    pregunta(5, 'Se me hizo difícil tomar la iniciativa para hacer cosas.'),
    pregunta(6, 'Reaccioné exageradamente en ciertas situaciones.'),
    pregunta(7, 'Sentí que mis manos temblaban.'),
    pregunta(8, 'He sentido que estaba gastando una gran cantidad de energía.'),
    pregunta(
      9,
      'Estaba preocupado por situaciones en las cuales podía tener pánico o en las que podría hacer el ridículo.',
    ),
    pregunta(10, 'He sentido que no había nada que me ilusionara.'),
    pregunta(11, 'Me he sentido inquieto.'),
    pregunta(12, 'Se me hizo difícil relajarme.'),
    pregunta(13, 'Me sentí triste y deprimido.'),
    pregunta(14, 'No toleré nada que no me permitiera continuar con lo que estaba haciendo.'),
    pregunta(15, 'Sentí que estaba al punto de pánico.'),
    pregunta(16, 'No me pude entusiasmar por nada.'),
    pregunta(17, 'Sentí que valía muy poco como persona.'),
    pregunta(18, 'He tendido a sentirme enfadado con facilidad.'),
    pregunta(19, 'Sentí los latidos de mi corazón a pesar de no haber hecho ningún esfuerzo físico.'),
    pregunta(20, 'Tuve miedo sin razón.'),
    pregunta(21, 'Sentí que la vida no tenía ningún sentido.'),
  ],
};
