// ── Tipos base ──────────────────────────────────────────────

/** Tipo de interacción de la pregunta */
export type TipoRespuesta = 'radio' | 'checkbox' | 'texto' | 'escala';

/** Quién responde la pregunta */
export type QuienResponde = 'estudiante' | 'psicologo';

/** Estado del test aplicado */
export type EstadoTest = 'en_curso' | 'pendiente_revision' | 'completado';

/** Valor que puede tener una respuesta */
export type ValorRespuesta = number | string | number[];

// ── Opciones de respuesta ───────────────────────────────────

export interface OpcionRespuesta {
  id: number;
  texto: string;
  valor: number;
}

// ── Pregunta universal (PHQ-9, GAD-7, SISCO, Hamilton, EGEP) ─

export interface PreguntaTest {
  id: number;

  /** Texto que verá quien responde */
  texto: string;

  tipoRespuesta: TipoRespuesta;

  /** Opciones disponibles */
  opciones?: OpcionRespuesta[];

  /** Quién la responde (por defecto: estudiante) */
  responde?: QuienResponde;

  /** Agrupación temática opcional (ej. SISCO: Estresores, Síntomas) */
  categoria?: string;

  /** Obliga a responder antes de continuar */
  requerida?: boolean;

  /** Ayuda adicional bajo la pregunta */
  descripcion?: string;

  /** Cómo se acomodan las opciones en pantalla (por defecto una debajo de otra) */
  disposicion?: 'vertical' | 'horizontal';

  /** Etiqueta de un campo de texto libre asociado a la pregunta (ej. describa brevemente) */
  textoAdicional?: string;
}

// ── Subescalas (grupos de ítems con color en el reporte) ────

export interface SubescalaTest {
  /** Identificador interno (ej. 'psiquica') */
  id: string;

  /** Nombre visible (ej. 'Ansiedad psíquica') */
  nombre: string;

  /** Color en formato hexadecimal (ej. '#2563eb') */
  color: string;

  /** Ids de las preguntas que la componen */
  preguntas: number[];
}

// ── Secciones visuales del formulario ───────────────────────

export interface SeccionTest {
  titulo: string;
  descripcion?: string;
  desde: number;
  hasta: number;
}

// ── Flujo condicional ───────────────────────────────────────

export interface FlujoTest {
  /** Pregunta que controla el flujo */
  preguntaFiltro?: number;

  /** Respuestas que finalizan la evaluación (ej. SISCO: pregunta 1 = No) */
  respuestasFinales?: number[];

  /** Cierra la evaluación si todas estas preguntas tienen este valor; el resto se omite y cuenta 0 */
  cierreAnticipado?: { preguntas: number[]; valor: number; mensaje?: string };
}

// ── Test psicológico ────────────────────────────────────────

export interface TestPsicologico {
  id: string;
  nombre: string;
  descripcion: string;
  instrucciones?: string;
  duracion?: string;

  /** Total de preguntas, incluidas las del psicólogo */
  totalPreguntas?: number;

  preguntas: PreguntaTest[];

  /** Grupos de ítems con color para el reporte */
  subescalas?: SubescalaTest[];

  /** Texto que explica cómo se califica, se muestra en el reporte */
  comoSeCalifica?: string;

  /** Indica que el resultado es una guía y no un diagnóstico */
  orientativo?: boolean;

  /** Indica que el test se interpreta con normas por sexo y grupo de edad, que ingresa la psicóloga al asignarlo */
  requiereDatos?: boolean;

  /** Secciones visuales */
  secciones?: SeccionTest[];

  /** Reglas especiales del test */
  flujo?: FlujoTest;
}

// ── Respuestas ──────────────────────────────────────────────

export interface RespuestaTest {
  preguntaId: number;
  valor: ValorRespuesta;
}

// ── Sesión local del test ───────────────────────────────────

export interface SesionTest {
  testId: string;
  respuestas: Record<number, ValorRespuesta>;
  preguntaActual: number;
  finalizado: boolean;
  actualizadoEn: string;
}

// ── Datos de la persona evaluada ────────────────────────────

export interface DatosEvaluacion {
  genero: 'masculino' | 'femenino';
  grupo: 'adolescente' | 'universitario' | 'adulto';
}
