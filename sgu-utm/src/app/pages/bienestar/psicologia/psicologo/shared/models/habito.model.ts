export interface Habito {
  id: number;
  pacienteId: number;
  fechaRegistro: string; // ISO yyyy-mm-dd
  tipoHabito: string;
  habito: string;
  tiempoConsumo: string;
  frecuenciaConsumo: string;
}