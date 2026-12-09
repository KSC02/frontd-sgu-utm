export interface HistoriaClinicaDetallada {
  pacienteId: number;
  historiaProblemaActual: string;
  incluirHistoriaPersonal: boolean;
  historiaPersonal: string;
  historiaFamiliar: string;
  actualizadoEn: string;
}