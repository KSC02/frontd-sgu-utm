export type RolMensaje = 'usuario' | 'asistente';

export interface MensajeAsistente {
  rol: RolMensaje;
  texto: string;
}

export interface RespuestaAsistente {
  respuesta: string;
}