import { EstrategiaEvaluacion, MapaRespuestas, ResultadoCalculo } from '../../interfaces/resultado.interface';
import { DatosEvaluacion } from '../../interfaces/test.interface';
import { nivelDeTres, zonasTresNiveles } from '../../utils/zonas-escala';
import { IDARE, ITEMS_IDARE } from './idare.definicion';
import {
  AVISO_IDARE,
  NOMBRE_GENERO_IDARE,
  NOMBRE_GRUPO_IDARE,
  NORMAS_IDARE,
  PUNTAJE_MAXIMO_IDARE,
  TEXTO_SIN_DATOS_IDARE,
} from './idare.interpretacion';

// Lectura segura de una respuesta numérica
const valorDe = (respuestas: MapaRespuestas, id: number): number | undefined => {
  const valor = respuestas[id];
  return typeof valor === 'number' ? valor : undefined;
};

// Cómo se nombra cada nivel: el estado es masculino ("estado de ansiedad alto") y el rasgo femenino ("rasgo de ansiedad alta")
const NIVELES = ['Nivel bajo', 'Nivel medio', 'Nivel alto'];
const PALABRA_ESTADO = ['bajo', 'medio', 'alto'];
const PALABRA_RASGO = ['baja', 'media', 'alta'];

export const estrategiaIdare: EstrategiaEvaluacion = {
  calcular(respuestas: MapaRespuestas, datos?: DatosEvaluacion): ResultadoCalculo {
    const pendientes = IDARE.preguntas.filter((p) => valorDe(respuestas, p.id) === undefined).map((p) => p.id);
    const completo = pendientes.length === 0;

    // Cada escala suma sus 20 ítems, ya invertidos en la definición
    const sumar = (ids: number[]): number => ids.reduce((acc, id) => acc + (valorDe(respuestas, id) ?? 0), 0);
    const estado = sumar(ITEMS_IDARE.estado);
    const rasgo = sumar(ITEMS_IDARE.rasgo);
    const subpuntajes = { estado, rasgo };

    // El estado y el rasgo no se suman: el total existe solo para ordenar y el resumen muestra cada escala
    const total = estado + rasgo;
    const resumen = `Estado ${estado} · Rasgo ${rasgo}`;

    // Sin todos los ítems no se clasifica ni se interpreta
    if (!completo) return { total, subpuntajes, resumen, interpretacion: '', completo, pendientes };

    // Sin sexo y grupo de edad hay puntajes pero no norma con la cual clasificarlos
    if (!datos) {
      return { total, subpuntajes, resumen, interpretacion: TEXTO_SIN_DATOS_IDARE, recomendacion: AVISO_IDARE, completo };
    }

    const normas = NORMAS_IDARE[datos.grupo][datos.genero];
    const nivelEstado = nivelDeTres(estado, normas.estado.bajoHasta, normas.estado.medioHasta);
    const nivelRasgo = nivelDeTres(rasgo, normas.rasgo.bajoHasta, normas.rasgo.medioHasta);
    const grupoSexo = `${NOMBRE_GENERO_IDARE[datos.genero]} ${NOMBRE_GRUPO_IDARE[datos.grupo]}`;

    const rangos = (c: { bajoHasta: number; medioHasta: number }): string =>
      `bajo hasta ${c.bajoHasta}, medio de ${c.bajoHasta + 1} a ${c.medioHasta} y alto de ${c.medioHasta + 1} a ${PUNTAJE_MAXIMO_IDARE}`;

    return {
      total,
      subpuntajes,
      resumen,
      nivelesSubescala: { estado: NIVELES[nivelEstado], rasgo: NIVELES[nivelRasgo] },
      escalas: [
        {
          nombre: 'Ansiedad como estado',
          puntaje: estado,
          minimo: 0,
          maximo: PUNTAJE_MAXIMO_IDARE,
          nivel: NIVELES[nivelEstado],
          zonas: zonasTresNiveles(0, PUNTAJE_MAXIMO_IDARE, normas.estado.bajoHasta, normas.estado.medioHasta),
        },
        {
          nombre: 'Ansiedad como rasgo',
          puntaje: rasgo,
          minimo: 0,
          maximo: PUNTAJE_MAXIMO_IDARE,
          nivel: NIVELES[nivelRasgo],
          zonas: zonasTresNiveles(0, PUNTAJE_MAXIMO_IDARE, normas.rasgo.bajoHasta, normas.rasgo.medioHasta),
        },
      ],
      interpretacion:
        `Se obtuvo un resultado de ${estado} puntos en la escala de ansiedad como estado, lo que, según las normas de ${grupoSexo}, se traduce en un estado de ansiedad ${PALABRA_ESTADO[nivelEstado]}. ` +
        `Por otro lado, en la escala de ansiedad como rasgo, se obtuvo un resultado de ${rasgo} puntos, lo que, según las mismas normas, se traduce en un rasgo de ansiedad ${PALABRA_RASGO[nivelRasgo]}. ` +
        `Rangos aplicados: estado, ${rangos(normas.estado)}; rasgo, ${rangos(normas.rasgo)}.`,
      recomendacion: AVISO_IDARE,
      completo,
    };
  },
};
