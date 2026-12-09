import { Injectable, inject, signal } from '@angular/core';
import { BrowserStorageService } from '../../../../../../core/service/browser-storage.service';
import { PacientePreparado, EstadoPreparacion } from '../models/preparacion.model';
import { Modalidad } from '../../../shared/models/cita.model'; // ajusta la ruta según dónde esté realmente

// Simula lo que en el sistema real llega desde Enfermería.
// No implementamos ese módulo — solo consumimos su resultado ya "preparado".
function generarMock(): PacientePreparado[] {
  const hoy = new Date().toISOString().split('T')[0];
  const pacientesRotativos = [1, 2, 3];
  const observaciones = [
    'Presión arterial normal, refiere ansiedad leve.',
    'Signos vitales estables, sin observaciones adicionales.',
    'Estudiante refiere crisis de ansiedad, requiere atención prioritaria.',
    'Control de rutina, sin síntomas físicos relevantes.',
    'Refiere insomnio y cansancio persistente.',
  ];
  const horas = [
    '08:15',
    '08:40',
    '09:05',
    '09:30',
    '10:00',
    '10:20',
    '10:45',
    '11:10',
    '11:35',
    '12:00',
    '14:10',
    '14:35',
    '15:00',
    '15:25',
  ];

  return horas.map((hora, i) => ({
    id: i + 1,
    pacienteId: pacientesRotativos[i % pacientesRotativos.length],
    observacion: observaciones[i % observaciones.length],
    modalidad: (i % 3 === 0 ? 'Virtual' : 'Presencial') as Modalidad, // 1 de cada 3 es Virtual, resto Presencial
    hora,
    fecha: hoy,
    estado: (i === 2 || i === 9 ? 'Emergencia' : 'Preparado') as EstadoPreparacion,
    atendido: false,
  }));
}

@Injectable({ providedIn: 'root' })
export class PreparadosService {
  private readonly storage = inject(BrowserStorageService);
  private readonly storageKey = 'sgu-utm.preparados';

  private readonly _preparados = signal<PacientePreparado[]>(
    this.storage.read<PacientePreparado[]>(this.storageKey, generarMock()),
  );

  readonly preparados = this._preparados.asReadonly();

  private guardar(lista: PacientePreparado[]): void {
    this.storage.write(this.storageKey, lista);
    this._preparados.set(lista);
  }

  // Solo los que siguen en la cola (aún no atendidos).
  obtenerActivos(): PacientePreparado[] {
    return this._preparados().filter((p) => !p.atendido);
  }

  obtenerPorId(id: number): PacientePreparado | undefined {
    return this._preparados().find((p) => p.id === id);
  }

  obtenerActivoPorPaciente(pacienteId: number): PacientePreparado | undefined {
    return this._preparados().find((p) => p.pacienteId === pacienteId && !p.atendido);
  }

  marcarAtendido(id: number): void {
    this.guardar(this._preparados().map((p) => (p.id === id ? { ...p, atendido: true } : p)));
  }

  agregar(datos: Omit<PacientePreparado, 'id' | 'atendido'>): PacientePreparado {
    const lista = this._preparados();
    const nuevo: PacientePreparado = {
      ...datos,
      id: (lista.at(-1)?.id ?? 0) + 1,
      atendido: false,
    };
    this.guardar([...lista, nuevo]);
    return nuevo;
  }
}
