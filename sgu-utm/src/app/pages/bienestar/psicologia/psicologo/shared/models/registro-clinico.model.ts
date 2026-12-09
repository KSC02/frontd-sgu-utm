export interface RegistroClinico {
  id: number;
  pacienteId: number;
  fechaConsulta: string;      // ISO yyyy-mm-dd
  medico: string;
  especialidad: string;
  motivoConsulta: string;
  enfermedadSintomas: string;
  detalle: string;             // texto completo, se muestra en "Ver registro detallado"
}

export interface RevisionSistema {
  sistema: string;
  estado: string;
  observaciones?: string;
}

export interface DiagnosticoClinico {
  codigoCie10: string;
  diagnostico: string;
  tipo: string; // ej: 'Presuntivo', 'Definitivo'
  observaciones?: string;
  tratamientoIndicado?: string;
}

export interface TratamientoClinico {
  medicamentoIntervencion: string;
  dosis?: string;
  frecuencia?: string;
  duracion?: string;
  indicaciones?: string;
  observaciones?: string;
}

export interface MedicamentoReceta {
  medicamento: string;
  presentacion?: string;
  dosis?: string;
  frecuencia?: string;
  duracion?: string;
  viaAdministracion?: string;
  indicaciones?: string;
}

// Agrega estos campos opcionales a tu interfaz RegistroClinico existente:
export interface RegistroClinico {
  // ...tus campos actuales (fechaConsulta, medico, especialidad, motivoConsulta, enfermedadSintomas, detalle, etc.)

  horaConsulta?: string;
  revisionSistemas?: RevisionSistema[];
  diagnosticos?: DiagnosticoClinico[];
  tratamientos?: TratamientoClinico[];
  receta?: MedicamentoReceta[];
}