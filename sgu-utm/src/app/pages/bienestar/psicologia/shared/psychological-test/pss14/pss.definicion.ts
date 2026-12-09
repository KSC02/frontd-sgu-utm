import { OpcionRespuesta, PreguntaTest, TestPsicologico } from '../../interfaces/test.interface';

// Ítems de puntuación invertida según el manual: 0=4, 1=3, 2=2, 3=1, 4=0
const ITEMS_INVERTIDOS = [4, 5, 6, 7, 9, 10, 13];

const TEXTOS_OPCIONES = ['Nunca', 'Casi nunca', 'De vez en cuando', 'A menudo', 'Muy a menudo'];

// Cada opción lleva el puntaje que le corresponde, ya invertido cuando el ítem lo requiere
const opcionesDe = (id: number): OpcionRespuesta[] => {
  const invertido = ITEMS_INVERTIDOS.includes(id);

  return TEXTOS_OPCIONES.map((texto, indice) => ({
    id: indice,
    texto,
    valor: invertido ? 4 - indice : indice,
  }));
};

const pregunta = (id: number, texto: string): PreguntaTest => ({
  id,
  tipoRespuesta: 'radio',
  categoria: ITEMS_INVERTIDOS.includes(id) ? 'Puntuación invertida' : 'Puntuación directa',
  texto,
  opciones: opcionesDe(id),
});

// Encabezado común de los 14 ítems
const EN_EL_ULTIMO_MES = 'En el último mes, ¿con qué frecuencia';

export const PSS: TestPsicologico = {
  id: 'pss',
  nombre: 'Escala de Estrés Percibido (PSS-14)',
  descripcion:
    'Evaluación orientativa del estrés percibido durante el último mes. Versión española 2.0 de Cohen, Kamarck y Mermelstein (1983), adaptada por E. Remor.',
  instrucciones:
    'Las preguntas hacen referencia a sus sentimientos y pensamientos durante el último mes. En cada caso, indique cómo se ha sentido o ha pensado en cada situación. No existen respuestas correctas o incorrectas.',
  duracion: '5 minutos',
  totalPreguntas: 14,
  orientativo: true,

  // Texto de cómo se califica (se muestra en el reporte)
  comoSeCalifica:
    'Escala de autoinforme de 14 ítems con cinco opciones de respuesta (0 = nunca a 4 = muy a menudo). La puntuación total se obtiene invirtiendo los ítems 4, 5, 6, 7, 9, 10 y 13 (0=4, 1=3, 2=2, 3=1 y 4=0) y sumando los 14 ítems. A mayor puntuación, mayor nivel de estrés percibido. El puntaje va de 0 a 56.',

  preguntas: [
    pregunta(1, `${EN_EL_ULTIMO_MES} ha estado afectado por algo que ha ocurrido inesperadamente?`),
    pregunta(2, `${EN_EL_ULTIMO_MES} se ha sentido incapaz de controlar las cosas importantes en su vida?`),
    pregunta(3, `${EN_EL_ULTIMO_MES} se ha sentido nervioso o estresado?`),
    pregunta(4, `${EN_EL_ULTIMO_MES} ha manejado con éxito los pequeños problemas irritantes de la vida?`),
    pregunta(
      5,
      `${EN_EL_ULTIMO_MES} ha sentido que ha afrontado efectivamente los cambios importantes que han estado ocurriendo en su vida?`,
    ),
    pregunta(6, `${EN_EL_ULTIMO_MES} ha estado seguro sobre su capacidad para manejar sus problemas personales?`),
    pregunta(7, `${EN_EL_ULTIMO_MES} ha sentido que las cosas le van bien?`),
    pregunta(8, `${EN_EL_ULTIMO_MES} ha sentido que no podía afrontar todas las cosas que tenía que hacer?`),
    pregunta(9, `${EN_EL_ULTIMO_MES} ha podido controlar las dificultades de su vida?`),
    pregunta(10, `${EN_EL_ULTIMO_MES} se ha sentido que tenía todo bajo control?`),
    pregunta(
      11,
      `${EN_EL_ULTIMO_MES} ha estado enfadado porque las cosas que le han ocurrido estaban fuera de su control?`,
    ),
    pregunta(12, `${EN_EL_ULTIMO_MES} ha pensado sobre las cosas que le quedan por hacer?`),
    pregunta(13, `${EN_EL_ULTIMO_MES} ha podido controlar la forma de pasar el tiempo?`),
    pregunta(
      14,
      `${EN_EL_ULTIMO_MES} ha sentido que las dificultades se acumulan tanto que no puede superarlas?`,
    ),
  ],
};
