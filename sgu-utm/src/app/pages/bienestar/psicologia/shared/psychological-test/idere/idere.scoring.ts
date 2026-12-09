import { EstrategiaEvaluacion, MapaRespuestas, ResultadoCalculo } from '../../interfaces/resultado.interface';
import { nivelDeTres, zonasTresNiveles } from '../../utils/zonas-escala';
import { CLAVE_IDERE, IDERE, ITEM_SUICIDIO_IDERE } from './idere.definicion';
import {
  AVISO_IDERE,
  CONSTANTE_IDERE,
  CORTES_IDERE_ESTADO,
  CORTES_IDERE_RASGO,
  MENSAJE_ALERTA_IDERE,
  RESPUESTA_MINIMA_ALERTA_IDERE,
} from './idere.interpretacion';

// Lectura segura de una respuesta numérica
const valorDe = (respuestas: MapaRespuestas, id: number): number | undefined => {
  const valor = respuestas[id];
  return typeof valor === 'number' ? valor : undefined;
};

// La gráfica va de 15 a 85 para las dos escalas: el estado llega de 20 a 80 y el rasgo de 17 a 83
const MINIMO_GRAFICA = 15;
const MAXIMO_GRAFICA = 85;

// Cómo se nombra cada nivel: el estado es masculino ("estado depresivo alto") y el rasgo femenino ("rasgo de depresión alta")
const NIVELES = ['Nivel bajo', 'Nivel medio', 'Nivel alto'];
const PALABRA_ESTADO = ['bajo', 'medio', 'alto'];
const PALABRA_RASGO = ['baja', 'media', 'alta'];

export const estrategiaIdere: EstrategiaEvaluacion = {
  calcular(respuestas: MapaRespuestas): ResultadoCalculo {
    const pendientes = IDERE.preguntas.filter((p) => valorDe(respuestas, p.id) === undefined).map((p) => p.id);
    const completo = pendientes.length === 0;

    const sumar = (ids: number[]): number => ids.reduce((acc, id) => acc + (valorDe(respuestas, id) ?? 0), 0);

    // Cada escala es (ítems de depresión - ítems antagónicos) + 50
    const calcularEscala = (clave: { depresivos: number[]; antagonicos: number[] }) => {
      const depresivos = sumar(clave.depresivos);
      const antagonicos = sumar(clave.antagonicos);
      return { depresivos, antagonicos, puntaje: depresivos - antagonicos + CONSTANTE_IDERE };
    };
    const estado = calcularEscala(CLAVE_IDERE.estado);
    const rasgo = calcularEscala(CLAVE_IDERE.rasgo);
    const subpuntajes = { estado: estado.puntaje, rasgo: rasgo.puntaje };

    // El estado y el rasgo no se suman: el total existe solo para ordenar y el resumen muestra cada escala
    const total = estado.puntaje + rasgo.puntaje;
    const resumen = `Estado ${estado.puntaje} · Rasgo ${rasgo.puntaje}`;

    // Sin todos los ítems no se clasifica ni se interpreta
    if (!completo) return { total, subpuntajes, resumen, interpretacion: '', completo, pendientes };

    const nivelEstado = nivelDeTres(estado.puntaje, CORTES_IDERE_ESTADO.bajoHasta, CORTES_IDERE_ESTADO.medioHasta);
    const nivelRasgo = nivelDeTres(rasgo.puntaje, CORTES_IDERE_RASGO.bajoHasta, CORTES_IDERE_RASGO.medioHasta);

    const resultado: ResultadoCalculo = {
      total,
      subpuntajes,
      resumen,
      nivelesSubescala: { estado: NIVELES[nivelEstado], rasgo: NIVELES[nivelRasgo] },
      escalas: [
        {
          nombre: 'Depresión como estado',
          puntaje: estado.puntaje,
          minimo: MINIMO_GRAFICA,
          maximo: MAXIMO_GRAFICA,
          nivel: NIVELES[nivelEstado],
          zonas: zonasTresNiveles(MINIMO_GRAFICA, MAXIMO_GRAFICA, CORTES_IDERE_ESTADO.bajoHasta, CORTES_IDERE_ESTADO.medioHasta),
        },
        {
          nombre: 'Depresión como rasgo',
          puntaje: rasgo.puntaje,
          minimo: MINIMO_GRAFICA,
          maximo: MAXIMO_GRAFICA,
          nivel: NIVELES[nivelRasgo],
          zonas: zonasTresNiveles(MINIMO_GRAFICA, MAXIMO_GRAFICA, CORTES_IDERE_RASGO.bajoHasta, CORTES_IDERE_RASGO.medioHasta),
        },
      ],
      interpretacion:
        `Se obtuvo un resultado de ${estado.puntaje} puntos en la escala de depresión como estado, lo que se traduce en un estado depresivo ${PALABRA_ESTADO[nivelEstado]}. ` +
        `Por otro lado, en la escala de depresión como rasgo, se obtuvo un resultado de ${rasgo.puntaje} puntos, lo que, acorde a lo propuesto por el inventario, se traduce en un rasgo de depresión ${PALABRA_RASGO[nivelRasgo]}. ` +
        `Cálculo: estado = (A ${estado.depresivos} - B ${estado.antagonicos}) + ${CONSTANTE_IDERE}; rasgo = (A ${rasgo.depresivos} - B ${rasgo.antagonicos}) + ${CONSTANTE_IDERE}. ` +
        `Rangos del inventario: estado, bajo hasta ${CORTES_IDERE_ESTADO.bajoHasta}, medio de ${CORTES_IDERE_ESTADO.bajoHasta + 1} a ${CORTES_IDERE_ESTADO.medioHasta} y alto desde ${CORTES_IDERE_ESTADO.medioHasta + 1}; ` +
        `rasgo, bajo hasta ${CORTES_IDERE_RASGO.bajoHasta}, medio de ${CORTES_IDERE_RASGO.bajoHasta + 1} a ${CORTES_IDERE_RASGO.medioHasta} y alto desde ${CORTES_IDERE_RASGO.medioHasta + 1}.`,
      recomendacion: AVISO_IDERE,
      completo,
    };

    // El ítem 6 pregunta por quitarse la vida: cualquier respuesta afirmativa activa la alerta para la psicóloga
    const item6 = valorDe(respuestas, ITEM_SUICIDIO_IDERE);
    return item6 !== undefined && item6 >= RESPUESTA_MINIMA_ALERTA_IDERE
      ? { ...resultado, alertaRiesgo: true, mensajeAlerta: MENSAJE_ALERTA_IDERE }
      : { ...resultado, alertaRiesgo: false };
  },
};
