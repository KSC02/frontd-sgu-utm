export type TipoAntecedenteSocial = 'Social' | 'Laboral';

export interface AntecedenteSocialLaboral {
  id: number;
  pacienteId: number;
  antecedente: string;
  descripcion: string;
  tipo: TipoAntecedenteSocial;
  registradoEn: string;
}