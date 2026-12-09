import { OpcionRespuesta, PreguntaTest, TestPsicologico } from '../../interfaces/test.interface';

// Opciones iguales para los 7 ítems, el valor es el puntaje directo de 0 a 3
const OPCIONES_GAD7: OpcionRespuesta[] = [
  { id: 0, texto: 'Nunca', valor: 0 },
  { id: 1, texto: 'Varios días', valor: 1 },
  { id: 2, texto: 'La mitad de los días', valor: 2 },
  { id: 3, texto: 'Casi cada día', valor: 3 },
];

const pregunta = (id: number, texto: string): PreguntaTest => ({
  id,
  tipoRespuesta: 'radio',
  texto,
  opciones: OPCIONES_GAD7,
  disposicion: 'horizontal',
});

export const GAD7: TestPsicologico = {
  id: 'gad7',
  nombre: 'Escala del Trastorno de Ansiedad Generalizada (GAD-7)',
  descripcion:
    'Evaluación orientativa de síntomas de ansiedad durante las últimas 2 semanas (Spitzer, Kroenke, Williams y Löwe, 2006).',
  instrucciones:
    'Las siguientes frases describen problemas que puede haber tenido. Piense en las últimas 2 semanas e indique con qué frecuencia le han afectado. No existen respuestas correctas o incorrectas.',
  // El documento no indica la duración, es un estimado por ser un cuestionario de 7 ítems
  duracion: '2 - 3 minutos',
  totalPreguntas: 7,
  orientativo: true,

  // Texto de cómo se califica (se muestra en el reporte)
  comoSeCalifica:
    'Siete ítems puntuados de 0 a 3 (nunca = 0, varios días = 1, la mitad de los días = 2, casi cada día = 3), con un total de 0 a 21. Puntos de corte sugeridos por los autores: 0 a 4 no se aprecia ansiedad, 5 a 9 síntomas leves, 10 a 14 moderados y 15 a 21 severos. Con 10 puntos o más se recomienda consultar con un profesional de la salud.',

  // Traducción al castellano publicada en EspectroAutista.Info, tal como la proporcionaste
  preguntas: [
    pregunta(1, 'Sentirse nervioso, ansioso, notar que se le ponen los nervios de punta.'),
    pregunta(2, 'No ser capaz de parar o controlar sus preocupaciones.'),
    pregunta(3, 'Preocuparse demasiado sobre diferentes cosas.'),
    pregunta(4, 'Dificultad para relajarse.'),
    pregunta(5, 'Estar tan desasosegado que le resulte difícil parar quieto.'),
    pregunta(6, 'Sentirse fácilmente disgustado o irritable.'),
    pregunta(7, 'Sentirse asustado como si algo horrible pudiese pasar.'),
  ],
};
