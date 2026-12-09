export type Conciencia = 'Lúcida' | 'Alteración';
export type Pensamiento = 'Normal' | 'Alteración';
export type Sensopercepciones = 'Sin alteración' | 'Alteración';
export type Memoria = 'Normal' | 'Afectada';
export type Atencion = 'Adecuada' | 'Alteración';
export type Afectividad = 'Eutimia' | 'Distimia' | 'Disforia';
export type Lenguaje = 'Coherente' | 'Afectado';

export interface AnalisisClinico {
  pacienteId: number;
  conciencia: Conciencia | '';
  pensamiento: Pensamiento | '';
  sensopercepciones: Sensopercepciones | '';
  memoria: Memoria | '';
  atencion: Atencion | '';
  afectividad: Afectividad | '';
  lenguaje: Lenguaje | '';
  exploracionEstadoMental: string;
  recomendaciones: string;
  actualizadoEn: string;
}