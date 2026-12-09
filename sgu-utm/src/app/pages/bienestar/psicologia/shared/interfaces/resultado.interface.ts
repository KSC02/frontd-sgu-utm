import { DatosEvaluacion } from './test.interface';

// ── Rangos de interpretación ────────────────────────────────

export interface RangoInterpretacion {
  min: number;
  max: number;
  nivel: string;
  descripcion: string;
}

// ── Una escala para la gráfica del PDF: su puntaje, su rango y las zonas de nivel ──

export interface ZonaEscala {
  desde: number;
  hasta: number;
  etiqueta: string;
  color: string;
}

export interface EscalaGrafica {
  nombre: string;
  puntaje: number;
  minimo: number;
  maximo: number;
  nivel: string;
  zonas: ZonaEscala[];
}

// ── Criterio evaluado por tests que concluyen con criterios cumplidos o no (ej. EGEP) ──

export interface CriterioResultado {
  id: string;
  nombre: string;
  /** Verdadero si se cumple, falso si no y nulo si no hay información */
  cumple: boolean | null;
  detalle?: string;
}

// ── Resultado de cualquier estrategia de calificación ───────

export interface ResultadoCalculo {
  /** Puntaje total obtenido */
  total: number;

  /** Interpretación visible para el estudiante */
  interpretacion: string;

  /** Subpuntajes por subescala (ej. Hamilton: psiquica, somatica) */
  subpuntajes?: Record<string, number>;

  /** Nivel propio del instrumento (ej. Leve, Moderado, Severa) */
  nivel?: string;

  /** Nivel de cada subescala por separado (ej. DASS-21: depresión, ansiedad, estrés) */
  nivelesSubescala?: Record<string, string>;

  /** Texto corto del puntaje cuando el test no tiene un total único (ej. "Estado 52 · Rasgo 29") */
  resumen?: string;

  /** Escalas que se dibujan en la gráfica del PDF, cada una con sus zonas de nivel y el puntaje obtenido */
  escalas?: EscalaGrafica[];

  /** Criterios evaluados uno por uno (ej. A a F del EGEP) */
  criterios?: CriterioResultado[];

  /** Datos que solo aplican si se cumple el resultado principal (ej. curso e inicio del TEPT) */
  especificaciones?: string[];

  /** Recomendación general */
  recomendacion?: string;

  /** Alertas de seguridad */
  alertaRiesgo?: boolean;

  /** Explica por qué se activó la alerta cuando el test tiene su propia razón, si no se usa el texto general */
  mensajeAlerta?: string;

  /** Falso mientras falten ítems por responder (ej. ítem 14 del psicólogo) */
  completo: boolean;

  /** Ids de las preguntas que faltan por responder */
  pendientes?: number[];
}

// ── Estrategia de evaluación ────────────────────────────────

export type MapaRespuestas = Record<number, number | string | number[]>;

export interface EstrategiaEvaluacion {
  // Los datos (sexo y grupo de edad) solo los usan los tests que se interpretan con normas
  calcular(respuestas: MapaRespuestas, datos?: DatosEvaluacion): ResultadoCalculo;
}
