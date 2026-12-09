import { Modalidad } from '../../../shared/models/cita.model';

export type EstadoPreparacion = 'Preparado' | 'Emergencia';

export interface PacientePreparado {
  id: number;
  pacienteId: number;
  observacion: string;
  modalidad: Modalidad; // 'Presencial' | 'Virtual'
  hora: string;       // 'HH:mm'
  fecha: string;        // ISO yyyy-mm-dd
  estado: EstadoPreparacion;
  atendido: boolean;    // pasa a true al completar la consulta, sale de la cola
}