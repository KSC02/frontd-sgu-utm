import { Injectable, inject, signal } from '@angular/core';
import { BrowserStorageService } from '../../../../../../core/service/browser-storage.service';
import { HistoriaClinicaDetallada } from '../models/historia-clinica-detallada.model';

@Injectable({ providedIn: 'root' })
export class HistoriaClinicaDetalladaService {
  private readonly storage = inject(BrowserStorageService);
  private readonly storageKey = 'sgu-utm.historias-detalladas';

  private readonly _registros = signal<HistoriaClinicaDetallada[]>(
    this.storage.read<HistoriaClinicaDetallada[]>(this.storageKey, [])
  );

  private guardarLista(lista: HistoriaClinicaDetallada[]): void {
    this.storage.write(this.storageKey, lista);
    this._registros.set(lista);
  }

  obtenerPorPaciente(pacienteId: number): HistoriaClinicaDetallada | undefined {
    return this._registros().find((h) => h.pacienteId === pacienteId);
  }

  // Upsert, mismo patrón que FichaPsicologicaService y AnalisisClinicoService.
  guardar(datos: Omit<HistoriaClinicaDetallada, 'actualizadoEn'>): void {
    const lista = this._registros();
    const existente = lista.findIndex((h) => h.pacienteId === datos.pacienteId);
    const actualizado: HistoriaClinicaDetallada = { ...datos, actualizadoEn: new Date().toISOString() };

    if (existente >= 0) {
      const copia = [...lista];
      copia[existente] = actualizado;
      this.guardarLista(copia);
    } else {
      this.guardarLista([...lista, actualizado]);
    }
  }
}