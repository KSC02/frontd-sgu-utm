import { Injectable, inject, signal } from '@angular/core';
import { BrowserStorageService } from '../../../../../../core/service/browser-storage.service';
import { AntecedenteSocialLaboral } from '../models/antecedente-social-laboral.model';

@Injectable({ providedIn: 'root' })
export class AntecedentesSocialesService {
  private readonly storage = inject(BrowserStorageService);
  private readonly storageKey = 'sgu-utm.antecedentes-sociales';

  private readonly _registros = signal<AntecedenteSocialLaboral[]>(
    this.storage.read<AntecedenteSocialLaboral[]>(this.storageKey, [])
  );

  readonly registros = this._registros.asReadonly();

  private guardar(lista: AntecedenteSocialLaboral[]): void {
    this.storage.write(this.storageKey, lista);
    this._registros.set(lista);
  }

  obtenerPorPaciente(pacienteId: number): AntecedenteSocialLaboral[] {
    return this._registros().filter((r) => r.pacienteId === pacienteId);
  }

  agregar(datos: Omit<AntecedenteSocialLaboral, 'id' | 'registradoEn'>): AntecedenteSocialLaboral {
    const lista = this._registros();
    const nuevo: AntecedenteSocialLaboral = {
      ...datos,
      id: (lista.at(-1)?.id ?? 0) + 1,
      registradoEn: new Date().toISOString(),
    };
    this.guardar([...lista, nuevo]);
    return nuevo;
  }

  actualizar(id: number, datos: Omit<AntecedenteSocialLaboral, 'id' | 'pacienteId' | 'registradoEn'>): void {
    this.guardar(
      this._registros().map((r) => (r.id === id ? { ...r, ...datos } : r))
    );
  }

  eliminar(id: number): void {
    this.guardar(this._registros().filter((r) => r.id !== id));
  }
}