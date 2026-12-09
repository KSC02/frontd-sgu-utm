export type TipoAntecedente = 'Personal' | 'Familiar';

export interface Antecedente {
  id: number;
  pacienteId: number;
  tipo: TipoAntecedente;
  antecedente: string;
  descripcionAdicional?: string;
  parentesco?: string; // aplica principalmente cuando tipo === 'Familiar'
}