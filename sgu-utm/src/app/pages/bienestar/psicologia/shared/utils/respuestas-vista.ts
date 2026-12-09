import { PreguntaTest } from '../interfaces/test.interface';
import { Evaluacion } from '../services/evaluaciones.service';

// Texto de lo que contestó el estudiante, usando la opción exacta que eligió cuando se guardó
export const textoRespuesta = (evaluacion: Evaluacion, pregunta: PreguntaTest): string | null => {
  const { respuestas, elecciones, textos } = evaluacion;
  const escrito = textos?.[pregunta.id]?.trim();

  // Pregunta de texto libre
  if (pregunta.tipoRespuesta === 'texto') return escrito ? escrito : null;

  const valor = respuestas[pregunta.id];
  if (valor === undefined) return null;

  // Casillas: la elección guarda un bit por cada opción marcada
  if (pregunta.tipoRespuesta === 'checkbox') {
    const marcas = elecciones?.[pregunta.id] ?? 0;
    const marcadas = (pregunta.opciones ?? [])
      .filter((o) => (marcas & (1 << o.id)) !== 0)
      .map((o) => o.texto);
    const base = marcadas.length > 0 ? marcadas.join(' · ') : 'Sin marcar';

    return escrito ? `${base} - ${escrito}` : base;
  }

  // Opción única: si no se guardó la opción exacta, se usa la primera con ese valor
  const opcion = (pregunta.opciones ?? [])[indiceOpcionElegida(evaluacion, pregunta)];

  return opcion?.texto ?? String(valor);
};

// Posición, dentro de pregunta.opciones, de la opción elegida en una pregunta de opción única (-1 si no hay)
export const indiceOpcionElegida = (evaluacion: Evaluacion, pregunta: PreguntaTest): number => {
  const opciones = pregunta.opciones ?? [];
  const idOpcion = evaluacion.elecciones?.[pregunta.id];

  if (idOpcion !== undefined) return opciones.findIndex((o) => o.id === idOpcion);

  const valor = evaluacion.respuestas[pregunta.id];
  return valor === undefined ? -1 : opciones.findIndex((o) => o.valor === valor);
};
