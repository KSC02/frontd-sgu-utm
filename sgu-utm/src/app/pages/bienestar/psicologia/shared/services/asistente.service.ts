import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { map, Observable } from 'rxjs';

import { MensajeAsistente, RespuestaAsistente } from '../models/asistente.model';

@Injectable({ providedIn: 'root' })
export class AsistenteService {
  private readonly http = inject(HttpClient);

  // TODO antes de desplegar: mover a environment (ng generate environments)
  // para que cambie entre desarrollo y producción sin tocar el código.
  private readonly urlApi = 'http://localhost:3000/api/asistente';

  // El servidor rechaza más de 10 mensajes; además, enviar menos historial cuesta menos.
  private readonly maxMensajesEnviados = 10;

  preguntar(historial: MensajeAsistente[]): Observable<string> {
    return this.http
      .post<RespuestaAsistente>(this.urlApi, { mensajes: this.tomarVentanaReciente(historial) })
      .pipe(map((respuesta) => respuesta.respuesta));
  }

  // Toma los últimos mensajes, pero la API exige que la conversación empiece con el usuario:
  // si el recorte cae en un mensaje del asistente, se descarta hasta el primero del usuario.
  private tomarVentanaReciente(historial: MensajeAsistente[]): MensajeAsistente[] {
    const ventana = historial.slice(-this.maxMensajesEnviados);
    const indicePrimerUsuario = ventana.findIndex((mensaje) => mensaje.rol === 'usuario');
    return indicePrimerUsuario > 0 ? ventana.slice(indicePrimerUsuario) : ventana;
  }
}