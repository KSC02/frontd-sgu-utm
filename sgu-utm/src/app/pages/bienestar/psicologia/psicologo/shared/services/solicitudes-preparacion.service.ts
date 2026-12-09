import { Injectable, inject, signal } from '@angular/core';
import { BrowserStorageService } from '../../../../../../core/service/browser-storage.service';
import { SolicitudPreparacion } from '../models/solicitud-preparacion.model';

function generarMock(): SolicitudPreparacion[] {
  const hoy = new Date().toISOString().split('T')[0];
  const pacientesRotativos = [1, 2, 3];
  const horas = ['08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00'];

  return horas.map((hora, i) => ({
    id: i + 1,
    pacienteId: pacientesRotativos[i % pacientesRotativos.length],
    doctorAsignado: 'Dra. María López',
    especialidad: 'Psicología Clínica',
    hora,
    clasificacion: 'Estudiante',
    fecha: hoy,
    preparado: false,
  }));
}

@Injectable({ providedIn: 'root' })
export class SolicitudesPreparacionService {
  private readonly storage = inject(BrowserStorageService);
  private readonly storageKey = 'sgu-utm.solicitudes-preparacion';

  private readonly _solicitudes = signal<SolicitudPreparacion[]>(
    this.storage.read<SolicitudPreparacion[]>(this.storageKey, generarMock())
  );

  readonly solicitudes = this._solicitudes.asReadonly();

  private guardar(lista: SolicitudPreparacion[]): void {
    this.storage.write(this.storageKey, lista);
    this._solicitudes.set(lista);
  }

  obtenerPendientes(): SolicitudPreparacion[] {
    return this._solicitudes().filter((s) => !s.preparado);
  }

  obtenerPorId(id: number): SolicitudPreparacion | undefined {
    return this._solicitudes().find((s) => s.id === id);
  }

  marcarPreparado(id: number): void {
    this.guardar(this._solicitudes().map((s) => (s.id === id ? { ...s, preparado: true } : s)));
  }
}