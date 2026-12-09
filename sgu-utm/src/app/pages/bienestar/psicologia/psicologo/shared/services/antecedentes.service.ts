import { Injectable, inject, signal } from '@angular/core';
import { BrowserStorageService } from '../../../../../../core/service/browser-storage.service';
import { Antecedente } from '../models/antecedente.model';

function generarMock(): Antecedente[] {
  return [
    {
      id: 1,
      pacienteId: 1,
      tipo: 'Personal',
      antecedente: 'Ansiedad diagnosticada',
      descripcionAdicional: 'Tratamiento intermitente desde 2024',
    },
    {
      id: 2,
      pacienteId: 1,
      tipo: 'Familiar',
      antecedente: 'Depresión',
      descripcionAdicional: 'Diagnóstico confirmado',
      parentesco: 'Madre',
    },
    {
      id: 3,
      pacienteId: 1,
      tipo: 'Familiar',
      antecedente: 'Hipertensión',
      descripcionAdicional: 'Controlada con medicación',
      parentesco: 'Padre',
    },
    {
      id: 4,
      pacienteId: 2,
      tipo: 'Personal',
      antecedente: 'Sin antecedentes relevantes',
      descripcionAdicional: 'Primera consulta',
    },
    {
      id: 5,
      pacienteId: 2,
      tipo: 'Familiar',
      antecedente: 'Ansiedad generalizada',
      descripcionAdicional: 'En tratamiento',
      parentesco: 'Hermana',
    },
    {
      id: 6,
      pacienteId: 2,
      tipo: 'Familiar',
      antecedente: 'Diabetes tipo 2',
      descripcionAdicional: 'Diagnóstico reciente',
      parentesco: 'Abuelo materno',
    },
    {
      id: 7,
      pacienteId: 3,
      tipo: 'Personal',
      antecedente: 'Insomnio recurrente',
      descripcionAdicional: 'Últimos 6 meses',
    },
    {
      id: 8,
      pacienteId: 3,
      tipo: 'Familiar',
      antecedente: 'Trastorno de ansiedad',
      descripcionAdicional: 'Sin tratamiento actual',
      parentesco: 'Madre',
    },
    {
      id: 9,
      pacienteId: 3,
      tipo: 'Familiar',
      antecedente: 'Migraña crónica',
      descripcionAdicional: 'Diagnóstico confirmado',
      parentesco: 'Padre',
    },
  ];
}

@Injectable({ providedIn: 'root' })
export class AntecedentesService {
  private readonly storage = inject(BrowserStorageService);
  private readonly storageKey = 'sgu-utm.antecedentes';

  private readonly _antecedentes = signal<Antecedente[]>(
    this.storage.read<Antecedente[]>(this.storageKey, generarMock()),
  );

  readonly antecedentes = this._antecedentes.asReadonly();

  obtenerPorPaciente(pacienteId: number): Antecedente[] {
    return this._antecedentes().filter((a) => a.pacienteId === pacienteId);
  }

  agregar(datos: Omit<Antecedente, 'id'>): Antecedente {
    const lista = this._antecedentes();
    const nuevo: Antecedente = { ...datos, id: (lista.at(-1)?.id ?? 0) + 1 };
    this.storage.write(this.storageKey, [...lista, nuevo]);
    this._antecedentes.set([...lista, nuevo]);
    return nuevo;
  }
}
