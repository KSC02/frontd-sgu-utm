import { OpcionRespuesta, PreguntaTest, TestPsicologico } from '../../interfaces/test.interface';

// Crea las opciones en el orden impreso del protocolo con el puntaje de cada una
const opciones = (...items: [texto: string, valor: number][]): OpcionRespuesta[] =>
  items.map(([texto, valor], id) => ({ id, texto, valor }));

const pregunta = (
  id: number,
  texto: string,
  opcionesPregunta: OpcionRespuesta[],
  extra: Partial<PreguntaTest> = {},
): PreguntaTest => ({
  id,
  tipoRespuesta: 'radio',
  texto,
  opciones: opcionesPregunta,
  ...extra,
});

export const BECK_IDEACION: TestPsicologico = {
  id: 'beck-ideacion',
  nombre: 'Escala de Ideación Suicida de Beck (SSI)',
  descripcion:
    'Evaluación orientativa de la intensidad de los pensamientos suicidas. Se revisa junto al psicólogo.',
  instrucciones:
    'Responda pensando en cómo se siente en el momento presente, eligiendo en cada ítem la opción que mejor lo describa. No existen respuestas correctas o incorrectas. Su psicólogo revisará las respuestas con usted.',
  duracion: '5 - 10 minutos',
  totalPreguntas: 21,
  orientativo: true,

  // Protocolo: si los ítems 4 y 5 puntúan 0 no se sigue aplicando la escala y el resto cuenta 0
  flujo: { cierreAnticipado: { preguntas: [4, 5], valor: 0 } },

  // Subescalas de la hoja de respuestas con su color para el reporte
  subescalas: [
    { id: 'actitud', nombre: 'Actitud ante la vida/muerte', color: '#2563eb', preguntas: [1, 2, 3, 4, 5] },
    { id: 'pensamientos', nombre: 'Pensamientos/deseos suicidas', color: '#7c3aed', preguntas: [6, 7, 8, 9, 10, 11] },
    { id: 'proyecto', nombre: 'Proyecto de intento', color: '#ea580c', preguntas: [12, 13, 14, 15] },
    { id: 'intento', nombre: 'Intento proyectado', color: '#dc2626', preguntas: [16, 17, 18, 19] },
  ],

  // Texto de cómo se califica (se muestra en el reporte)
  comoSeCalifica:
    'Escala de 19 ítems puntuados de 0 a 2 según la intensidad o seriedad, con un total de 0 a 38. Los ítems 20 y 21 describen antecedentes y no suman. Se obtienen cuatro puntuaciones: actitud ante la vida/muerte (ítems 1 a 5), pensamientos/deseos suicidas (6 a 11), proyecto de intento (12 a 15) e intento proyectado (16 a 19). Si los ítems 4 y 5 puntúan 0, no se continúa aplicando la escala y el resto cuenta 0. Una puntuación de 1 o más se considera indicativa de riesgo y, a mayor puntuación, mayor riesgo. El resultado no debe ser el único criterio de valoración.',

  preguntas: [
    // I. Actitud hacia la vida / muerte (el 1 puntúa al revés que el 2 y el 4 aunque se impriman igual)
    pregunta(1, 'Deseo de vivir.', opciones(['Moderado a intenso', 0], ['Débil', 1], ['Ninguno', 2]), {
      categoria: 'Actitud hacia la vida / muerte',
    }),
    pregunta(2, 'Deseo de morir.', opciones(['Moderado a intenso', 2], ['Débil', 1], ['Ninguno', 0]), {
      categoria: 'Actitud hacia la vida / muerte',
    }),
    pregunta(
      3,
      'Razones para vivir / morir.',
      opciones(
        ['Las razones para vivir son superiores a las de morir', 0],
        ['Iguales', 1],
        ['Las razones para morir son superiores a las de vivir', 2],
      ),
      { categoria: 'Actitud hacia la vida / muerte' },
    ),
    pregunta(
      4,
      'Deseo de realizar un intento activo de suicidio.',
      opciones(['Moderado a intenso', 2], ['Débil', 1], ['Ninguno', 0]),
      { categoria: 'Actitud hacia la vida / muerte' },
    ),
    pregunta(
      5,
      'Intento pasivo de suicidio.',
      opciones(
        ['Tomaría precauciones para salvar su vida', 0],
        [
          'Dejaría su vida / muerte en manos del azar (por ej.: cruzar descuidadamente una calle muy transitada)',
          1,
        ],
        [
          'Evitaría los pasos necesarios para salvar o mantener su vida (por ej.: un diabético que deja de tomar la insulina)',
          2,
        ],
      ),
      { categoria: 'Actitud hacia la vida / muerte' },
    ),

    // II. Características de los pensamientos / deseos suicidas
    pregunta(
      6,
      'Dimensión temporal: duración.',
      opciones(['Breve, períodos pasajeros', 0], ['Períodos más largos', 1], ['Continuo (crónico), o casi continuo', 2]),
      { categoria: 'Pensamientos / deseos suicidas' },
    ),
    pregunta(
      7,
      'Dimensión temporal: frecuencia.',
      opciones(['Rara, ocasional', 0], ['Intermitente', 1], ['Persistente o continuo', 2]),
      { categoria: 'Pensamientos / deseos suicidas' },
    ),
    pregunta(
      8,
      'Actitud hacia el pensamiento / deseo.',
      opciones(['Rechazo', 0], ['Ambivalencia, indiferencia', 1], ['Aceptación', 2]),
      { categoria: 'Pensamientos / deseos suicidas' },
    ),
    pregunta(
      9,
      'Control sobre la acción del suicidio o el deseo de llevarlo a cabo.',
      opciones(['Tiene sensación de control', 0], ['No tiene seguridad de control', 1], ['No tiene sensación de control', 2]),
      { categoria: 'Pensamientos / deseos suicidas' },
    ),
    pregunta(
      10,
      'Factores disuasorios del intento activo (ej.: familia, religión, posibilidad de quedar seriamente lesionado si fracasa el intento, irreversibilidad).',
      opciones(
        ['No intentaría el suicidio debido a algún factor disuasorio', 0],
        ['Los factores disuasorios tienen cierta influencia', 1],
        ['Influencia mínima o nula de los factores disuasorios', 2],
      ),
      { categoria: 'Pensamientos / deseos suicidas' },
    ),
    pregunta(
      11,
      'Razones del proyecto de intento.',
      opciones(
        ['Manipular el medio, atraer atención, venganza', 0],
        ['Combinación de ambos', 1],
        ['Escapar, acabar, resolver problemas', 2],
      ),
      { categoria: 'Pensamientos / deseos suicidas' },
    ),

    // III. Características del proyecto de intento
    pregunta(
      12,
      'Método: especificación / planes.',
      opciones(
        ['No los ha considerado', 0],
        ['Los ha considerado, pero sin detalles específicos', 1],
        ['Los detalles están especificados / bien formulados', 2],
      ),
      { categoria: 'Proyecto de intento' },
    ),
    pregunta(
      13,
      'Método: accesibilidad / oportunidad.',
      opciones(
        ['Método no disponible; no hay oportunidad', 0],
        ['El método llevaría tiempo / esfuerzo; la oportunidad no es accesible fácilmente', 1],
        ['Método y oportunidad accesible', 2],
        // PENDIENTE (psicóloga): la 4.ª opción vale 2 por el rango 0-2; si cambia, edita su valor y borra este comentario
        ['Oportunidades o accesibilidad futura del método proyectado', 2],
      ),
      { categoria: 'Proyecto de intento' },
    ),
    pregunta(
      14,
      'Sensación de "capacidad" para llevar a cabo el intento.',
      opciones(
        ['No tiene coraje, demasiado débil, temeroso, incompetente', 0],
        ['Inseguro de su coraje, competencia', 1],
        ['Seguro de su competencia, coraje', 2],
      ),
      { categoria: 'Proyecto de intento' },
    ),
    pregunta(
      15,
      'Expectativas / anticipación de un intento real.',
      opciones(['No', 0], ['Incierto, no seguro', 1], ['Sí', 2]),
      { categoria: 'Proyecto de intento' },
    ),

    // IV. Realización del intento proyectado
    pregunta(
      16,
      'Preparación real.',
      opciones(
        ['Ninguna', 0],
        ['Parcial (ej.: empezar a recoger píldoras)', 1],
        ['Completa (ej.: tener las píldoras, la navaja, la pistola cargada)', 2],
      ),
      { categoria: 'Intento proyectado' },
    ),
    pregunta(
      17,
      'Notas acerca del suicidio.',
      opciones(
        ['No escribió ninguna nota', 0],
        ['Empezada pero no completada; solamente pensó en dejarla', 1],
        ['Completada', 2],
      ),
      { categoria: 'Intento proyectado' },
    ),
    pregunta(
      18,
      'Preparativos finales ante la anticipación de la muerte (ej.: seguro, testamento, donaciones).',
      opciones(
        ['Ninguno', 0],
        ['Pensamientos de dejar algunos asuntos arreglados', 1],
        ['Hacer planes definitivos o dejarlo todo arreglado', 2],
      ),
      { categoria: 'Intento proyectado' },
    ),
    pregunta(
      19,
      'Engaño / encubrimiento del intento proyectado (se refiere a la comunicación de su idea al terapeuta).',
      opciones(
        ['Reveló estas ideas abiertamente', 0],
        ['Fue reacio a revelarlas', 1],
        ['Intentó engañar, encubrir, mentir', 2],
      ),
      { categoria: 'Intento proyectado' },
    ),

    // V. Factores de fondo: solo descriptivos, no suman y son opcionales
    pregunta(20, 'Intentos previos de suicidio.', opciones(['Ninguno', 0], ['Uno', 1], ['Más de uno', 2]), {
      categoria: 'Factores de fondo',
      requerida: false,
    }),
    pregunta(
      21,
      'Intención de morir asociada al último intento.',
      opciones(['Baja', 0], ['Moderada; ambivalente, insegura', 1], ['Alta', 2]),
      {
        categoria: 'Factores de fondo',
        requerida: false,
        descripcion: 'Responda solo si ha tenido algún intento previo.',
      },
    ),
  ],
};
