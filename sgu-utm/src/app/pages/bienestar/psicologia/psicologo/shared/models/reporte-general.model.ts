export type TipoReporte = 'RDACAA' | 'ATENCIONES_MEDICO' | 'DIAGNOSTICO_EDAD' | 'CONSOLIDADO_MENSUAL';
export type TamanoHoja = 'A4' | 'A3';

export interface MedicoResponsable {
  cedula: string;
  nombres: string;
  area: string;
}

// ---------- RDACAA ----------
export interface FilaConsultaReporte {
  numero: number;
  nombres: string;
  identificacion: string;
  tipoUsuario: string;
  sexo: 'M' | 'F';
  edad: number;
  diagnostico: string;
  cie10: string;
  prevencionPrimera: number | null;
  prevencionSubsecuente: number | null;
  morbilidadPrimera: number | null;
  morbilidadSubsecuente: number | null;
  condicionDiagnostico: 1 | 2 | 3 | 4;
  procedimientos: string;
  fecha: string;
}

export interface SumatoriaTipoAtencion {
  prevencionTotal: number;
  prevencionPrimera: number;
  prevencionSubsecuente: number;
  morbilidadTotal: number;
  morbilidadPrimera: number;
  morbilidadSubsecuente: number;
}

// ---------- Atenciones por médico ----------
export interface FilaAtencionMedico {
  medico: string;
  servicio: string;
  pacientesAtendidos: number;
}

// ---------- Diagnóstico por edad ----------
export interface ConteoRangosEdad {
  menosDe1: number;
  de1a4: number;
  de5a9: number;
  de10a14: number;
  de15a19: number;
  de20a39: number;
  de40a64: number;
  masDe65: number;
}

export interface FilaDiagnosticoEdadDetalle {
  diagnostico: string;
  hombres: ConteoRangosEdad;
  mujeres: ConteoRangosEdad;
  totalHombres: number;
  totalMujeres: number;
  total: number;
}

// ---------- Consolidado mensual ----------
export interface FilaConteo {
  etiqueta: string;
  cantidad: number;
}

export interface FilaMatrizDia {
  etiqueta: string;
  porDia: number[]; // índice 0 = día 1
  total: number;
}

export interface SeccionMatrizMensual {
  titulo: string;
  filas: FilaMatrizDia[];
  totales: FilaMatrizDia;
}

export interface ConsolidadoMensualDetallado {
  mesAnio: string;
  mesFormateado: string;   // "AGOSTO DEL 2026" — NUEVO
  nombreMes: string;       // "AGOSTO" — NUEVO
  diasEnMes: number;
  medico: MedicoResponsable;
  genero: SeccionMatrizMensual;
  tipoUsuario: SeccionMatrizMensual;
  gruposEdad: SeccionMatrizMensual;
  tipoDiscapacidad: SeccionMatrizMensual;
  diagnosticos: SeccionMatrizMensual;
  procedimientos: SeccionMatrizMensual;   // NUEVO
  totalGeneral: number;
}