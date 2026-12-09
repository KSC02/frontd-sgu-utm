export type EstadoCita = 'Activa' | 'Atendida' | 'Cancelada';
export type EtiquetaCita = 'Programada' | 'Pendiente' | 'Atendida' | 'Cancelada';
export type Modalidad = 'Presencial' | 'Virtual';

export interface Cita {
  id: number;
  pacienteId: number;
  fecha: string;
  hora: string;
  motivo: string;
  modalidad: Modalidad;
  medico?: string;
  especialidad?: string;
  estado: EstadoCita;
  creadaEn: string;
  motivoCancelacion?: string;
  seguimientoId?: number;
}

export type NuevaCita = Pick<
  Cita,
  'pacienteId' | 'fecha' | 'hora' | 'motivo' | 'modalidad' | 'medico' | 'especialidad'
>;

export type ResultadoCita = { ok: true; cita: Cita } | { ok: false; error: string };
