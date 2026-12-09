export type EstadoPaciente = 'Activo' | 'En seguimiento' | 'Inactivo' | 'Alta';

export interface Paciente {
  id: number;
  cedula: string;
  numeroHistoriaClinica: string;
  nombre: string;
  fechaNacimiento: string;
  correo: string;
  telefono: string;
  carrera: string;
  facultad: string;
  escuela: string;
  nivel: string;
  semestre: number;
  fechaIngreso: string;
  estado: EstadoPaciente;
  observacionesGenerales?: string;

  // Datos administrativos ampliados (informativos, solo lectura en consulta)
  grupoSanguineo: string;
  direccion: string;
  estadoCivil: string;
  genero: string;
  numHijos: number;
  tipoDiscapacidad?: string;
  porcentajeDiscapacidad?: number;
  numeroCarnetConadis?: string;
}