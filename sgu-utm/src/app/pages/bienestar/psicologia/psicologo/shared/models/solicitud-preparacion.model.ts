export interface SolicitudPreparacion {
  id: number;
  pacienteId: number;
  doctorAsignado: string;
  especialidad: string;
  hora: string;
  clasificacion: string;   // 'Estudiante' — tipo de paciente, no severidad
  fecha: string;
  preparado: boolean;      // true una vez tomados y guardados los signos vitales
}