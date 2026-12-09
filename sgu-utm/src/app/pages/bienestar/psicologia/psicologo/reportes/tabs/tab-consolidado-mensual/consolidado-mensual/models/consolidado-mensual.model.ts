/**
 * Tipo para determinar cómo se formatean los ceros en el reporte
 * - 'guion': muestra "-" para valores 0
 * - 'cero': muestra "0" para valores 0
 * - 'vacio': deja en blanco para valores 0
 */
export type FormatoCero = 'guion' | 'cero' | 'vacio';

/**
 * Fila de reporte con valores por día y total
 */
export interface FilaReporte {
  nombre: string;
  valores: number[];
  total: number;
}

/**
 * Fila de diagnóstico con código y descripción
 */
export interface DiagnosticoReporte {
  nombre: string;
  codigo: string;
  descripcion: string;
  valores: number[];
  total: number;
}

/**
 * Sección del reporte consolidado
 */
export interface SeccionReporte {
  titulo: string;
  filas: (FilaReporte | DiagnosticoReporte)[];
  totales: FilaReporte;
  formatoCero: FormatoCero;
}

/**
 * Consolidado Mensual completo para PDF
 */
export interface ConsolidadoMensual {
  institucion: string;
  unidad: string;
  mes: number;
  anio: number;
  nombreMes: string;
  profesional: string;
  especialidad: string;
  diasEnMes: number;
  secciones: SeccionReporte[];
}
