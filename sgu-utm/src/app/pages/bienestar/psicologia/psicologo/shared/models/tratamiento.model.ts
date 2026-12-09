export interface Tratamiento {
  id: number;
  diagnosticoId: number;
  nombre: string;
  indicaciones: string;
  fechaInicio: string; // ISO yyyy-mm-dd
  observaciones?: string;
  registradoEn: string;
}