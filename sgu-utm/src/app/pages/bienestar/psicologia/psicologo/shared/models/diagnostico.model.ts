export type TipoAtencion = 'Morbilidad' | 'Prevención' | 'Promoción' | 'Rehabilitación';
export type TipoControl = 'Primera' | 'Subsecuente' | 'Seguimiento';
export type CondicionDiagnostica = 'Presuntivo' | 'Definitivo' | 'Descartado';

export interface Diagnostico {
  id: number;
  pacienteId: number;
  fecha: string; // ISO yyyy-mm-dd, generada automáticamente
  diagnostico: string;
  tipoAtencion: TipoAtencion;
  tipoControl: TipoControl;
  condicionDiagnostica: CondicionDiagnostica;
}