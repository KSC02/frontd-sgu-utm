export interface SignosVitales {
  id: number;
  pacienteId: number;
  solicitudId?: number;   // solo si vino del flujo de "Preparar paciente"; el historial general puede no tener uno
  temperatura: number;
  pulso: number;
  peso: number;
  presionArterial: string;
  frecuenciaRespiratoria: number;
  talla: number;
  observacion?: string;
  registradoEn: string;
}