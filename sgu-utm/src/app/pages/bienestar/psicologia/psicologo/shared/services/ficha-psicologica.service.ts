import { Injectable, inject, signal } from '@angular/core';
import { BrowserStorageService } from '../../../../../../core/service/browser-storage.service';
import { FichaPsicologica } from '../models/ficha-psicologica.model';
import { Habito } from '../models/habito.model';

@Injectable({ providedIn: 'root' })
export class FichaPsicologicaService {
  private readonly storage = inject(BrowserStorageService);
  private readonly storageKeyFichas = 'sgu-utm.fichas-psicologicas';
  private readonly storageKeyHabitos = 'sgu-utm.habitos';

  private readonly _fichas = signal<FichaPsicologica[]>(
    this.storage.read<FichaPsicologica[]>(this.storageKeyFichas, [])
  );
  private readonly _habitos = signal<Habito[]>(
    this.storage.read<Habito[]>(this.storageKeyHabitos, [])
  );

  private guardarFichas(lista: FichaPsicologica[]): void {
    this.storage.write(this.storageKeyFichas, lista);
    this._fichas.set(lista);
  }

  private guardarHabitos(lista: Habito[]): void {
    this.storage.write(this.storageKeyHabitos, lista);
    this._habitos.set(lista);
  }

  obtenerFichaPorPaciente(pacienteId: number): FichaPsicologica | undefined {
    return this._fichas().find((f) => f.pacienteId === pacienteId);
  }

  // Upsert: si ya existe ficha para el paciente, la reemplaza; si no, la crea.
  guardarFicha(datos: Omit<FichaPsicologica, 'actualizadoEn'>): void {
    const lista = this._fichas();
    const existente = lista.findIndex((f) => f.pacienteId === datos.pacienteId);
    const actualizada: FichaPsicologica = { ...datos, actualizadoEn: new Date().toISOString() };

    if (existente >= 0) {
      const copia = [...lista];
      copia[existente] = actualizada;
      this.guardarFichas(copia);
    } else {
      this.guardarFichas([...lista, actualizada]);
    }
  }

  obtenerHabitosPorPaciente(pacienteId: number): Habito[] {
    return this._habitos()
      .filter((h) => h.pacienteId === pacienteId)
      .sort((a, b) => b.fechaRegistro.localeCompare(a.fechaRegistro));
  }

  agregarHabito(datos: Omit<Habito, 'id' | 'fechaRegistro'>): Habito {
    const lista = this._habitos();
    const nuevo: Habito = {
      ...datos,
      id: (lista.at(-1)?.id ?? 0) + 1,
      fechaRegistro: new Date().toISOString().split('T')[0],
    };
    this.guardarHabitos([...lista, nuevo]);
    return nuevo;
  }

  eliminarHabito(id: number): void {
    this.guardarHabitos(this._habitos().filter((h) => h.id !== id));
  }
}