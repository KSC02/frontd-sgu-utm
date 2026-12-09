import { Injectable, inject, signal } from '@angular/core';
import { BrowserStorageService } from '../../../../../../core/service/browser-storage.service';
import { Diagnostico } from '../models/diagnostico.model';
import { Tratamiento } from '../models/tratamiento.model';

@Injectable({ providedIn: 'root' })
export class DiagnosticosService {
  private readonly storage = inject(BrowserStorageService);
  private readonly storageKeyDiag = 'sgu-utm.diagnosticos';
  private readonly storageKeyTrat = 'sgu-utm.tratamientos';

  private readonly _diagnosticos = signal<Diagnostico[]>(
    this.storage.read<Diagnostico[]>(this.storageKeyDiag, [])
  );
  private readonly _tratamientos = signal<Tratamiento[]>(
    this.storage.read<Tratamiento[]>(this.storageKeyTrat, [])
  );

  private guardarDiagnosticos(lista: Diagnostico[]): void {
    this.storage.write(this.storageKeyDiag, lista);
    this._diagnosticos.set(lista);
  }

  private guardarTratamientos(lista: Tratamiento[]): void {
    this.storage.write(this.storageKeyTrat, lista);
    this._tratamientos.set(lista);
  }

  obtenerPorPaciente(pacienteId: number): Diagnostico[] {
    return this._diagnosticos()
      .filter((d) => d.pacienteId === pacienteId)
      .sort((a, b) => b.fecha.localeCompare(a.fecha));
  }

  agregar(datos: Omit<Diagnostico, 'id' | 'fecha'>): Diagnostico {
    const lista = this._diagnosticos();
    const nuevo: Diagnostico = {
      ...datos,
      id: (lista.at(-1)?.id ?? 0) + 1,
      fecha: new Date().toISOString().split('T')[0],
    };
    this.guardarDiagnosticos([...lista, nuevo]);
    return nuevo;
  }

  eliminar(id: number): void {
    this.guardarDiagnosticos(this._diagnosticos().filter((d) => d.id !== id));
    // Los tratamientos huérfanos de un diagnóstico eliminado se eliminan en cascada.
    this.guardarTratamientos(this._tratamientos().filter((t) => t.diagnosticoId !== id));
  }

  obtenerTratamientosPorDiagnostico(diagnosticoId: number): Tratamiento[] {
    return this._tratamientos().filter((t) => t.diagnosticoId === diagnosticoId);
  }

  agregarTratamiento(datos: Omit<Tratamiento, 'id' | 'registradoEn'>): Tratamiento {
    const lista = this._tratamientos();
    const nuevo: Tratamiento = {
      ...datos,
      id: (lista.at(-1)?.id ?? 0) + 1,
      registradoEn: new Date().toISOString(),
    };
    this.guardarTratamientos([...lista, nuevo]);
    return nuevo;
  }
}