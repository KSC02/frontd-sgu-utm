import { OpcionRespuesta, PreguntaTest, TestPsicologico } from '../../interfaces/test.interface';

// Clave del manual: en estos ítems suma punto "Igual a mí"; en los demás suma "Distinto a mí"
const ITEMS_VERDADEROS = [1, 4, 5, 8, 9, 14, 19, 20];

// Cada opción lleva el punto que le corresponde según la clave (1 si coincide, 0 si no)
const opcionesDe = (id: number): OpcionRespuesta[] => {
  const sumaVerdadero = ITEMS_VERDADEROS.includes(id);

  return [
    { id: 0, texto: 'Igual a mí', valor: sumaVerdadero ? 1 : 0 },
    { id: 1, texto: 'Distinto a mí', valor: sumaVerdadero ? 0 : 1 },
  ];
};

const pregunta = (id: number, texto: string): PreguntaTest => ({
  id,
  tipoRespuesta: 'radio',
  texto,
  opciones: opcionesDe(id),
});

export const COOPERSMITH: TestPsicologico = {
  id: 'coopersmith',
  nombre: 'Inventario de Autoestima de Coopersmith (Adultos)',
  descripcion:
    'Evaluación orientativa de la autoestima en tres áreas: sí mismo general, social y familiar.',
  instrucciones:
    'Responde a cada oración eligiendo la opción que corresponda a cómo te sientes usualmente. No hay respuestas buenas ni malas, correctas o incorrectas. Lo que interesa es conocer lo que habitualmente sientes o piensas.',
  duracion: '20 minutos',
  totalPreguntas: 25,
  orientativo: true,

  // Subescalas del manual con su color para el reporte
  subescalas: [
    {
      id: 'siMismo',
      nombre: 'Sí mismo general',
      color: '#2563eb',
      preguntas: [1, 3, 4, 7, 10, 12, 13, 15, 18, 19, 23, 24, 25],
    },
    {
      id: 'social',
      nombre: 'Social',
      color: '#16a34a',
      preguntas: [2, 5, 8, 14, 17, 21],
    },
    {
      id: 'familiar',
      nombre: 'Familiar',
      color: '#ea580c',
      preguntas: [6, 9, 11, 16, 20, 22],
    },
  ],

  // Texto de cómo se califica (se muestra en el reporte)
  comoSeCalifica:
    'Cada respuesta que coincide con la clave del manual vale 1 punto. Los ítems se agrupan en tres subescalas: sí mismo general (13 ítems), social (6 ítems) y familiar (6 ítems). El puntaje total es la suma de los puntos de las subescalas multiplicada por 4, con un máximo de 100. Las subescalas se muestran en puntos directos.',

  preguntas: [
    pregunta(1, 'Usualmente las cosas no me molestan.'),
    pregunta(2, 'Me resulta difícil hablar frente a un grupo.'),
    pregunta(3, 'Hay muchas cosas de mi que cambiaria, si pudiera.'),
    pregunta(4, 'Puedo tomar decisiones sin mayor dificultad.'),
    pregunta(5, 'Soy muy divertido(a).'),
    pregunta(6, 'Me altero fácilmente en casa.'),
    pregunta(7, 'Me toma mucho tiempo acostumbrarme a cualquier cosa nueva.'),
    pregunta(8, 'Soy popular entre las personas de mi edad.'),
    pregunta(9, 'Generalmente mi familia considera mis sentimientos.'),
    pregunta(10, 'Me rindo fácilmente.'),
    pregunta(11, 'Mi familia espera mucho de mí.'),
    pregunta(12, 'Es bastante difícil ser ”yo mismo”.'),
    pregunta(13, 'Me siento muchas veces confundido.'),
    pregunta(14, 'La gente usualmente sigue mis ideas.'),
    pregunta(15, 'Tengo una pobre opinión acerca de mí mismo'),
    pregunta(16, 'Hay muchas ocasiones que me gustaría irme de mi casa.'),
    pregunta(17, 'Frecuentemente me siento descontento con mi trabajo.'),
    pregunta(18, 'No estoy tan simpático como mucha gente.'),
    pregunta(19, 'Si tengo que decir, usualmente lo digo.'),
    pregunta(20, 'Mi familia me comprende.'),
    pregunta(21, 'Muchas personas son más preferidas que yo.'),
    pregunta(22, 'Frecuentemente siento como si mi familia me estuviera presionado.'),
    pregunta(23, 'Frecuentemente me siento desalentado con lo que hago.'),
    pregunta(24, 'Frecuentemente desearía ser otra persona.'),
    pregunta(25, 'No soy digno de confianza.'),
  ],
};
