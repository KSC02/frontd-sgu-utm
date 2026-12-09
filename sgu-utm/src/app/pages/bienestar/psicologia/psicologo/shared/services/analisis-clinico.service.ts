import { Injectable, inject, signal } from '@angular/core';
import { BrowserStorageService } from '../../../../../../core/service/browser-storage.service';
import { AnalisisClinico } from '../models/analisis-clinico.model';

@Injectable({ providedIn: 'root' })
export class AnalisisClinicoService {
  private readonly storage = inject(BrowserStorageService);
  private readonly storageKey = 'sgu-utm.analisis-clinico';

  private readonly _registros = signal<AnalisisClinico[]>(
    this.storage.read<AnalisisClinico[]>(this.storageKey, [])
  );

  private guardar(lista: AnalisisClinico[]): void {
    this.storage.write(this.storageKey, lista);
    this._registros.set(lista);
  }

  obtenerPorPaciente(pacienteId: number): AnalisisClinico | undefined {
    return this._registros().find((a) => a.pacienteId === pacienteId);
  }

  // Upsert: mismo patrón que usamos en FichaPsicologicaService.
  guardar_(datos: Omit<AnalisisClinico, 'actualizadoEn'>): void {
    const lista = this._registros();
    const existente = lista.findIndex((a) => a.pacienteId === datos.pacienteId);
    const actualizado: AnalisisClinico = { ...datos, actualizadoEn: new Date().toISOString() };

    if (existente >= 0) {
      const copia = [...lista];
      copia[existente] = actualizado;
      this.guardar(copia);
    } else {
      this.guardar([...lista, actualizado]);
    }
  }
}