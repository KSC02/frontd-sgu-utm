import { Injectable, inject, signal } from '@angular/core';
import { BrowserStorageService } from '../../../../../core/service/browser-storage.service';
import { Cita, NuevaCita, ResultadoCita, EstadoCita, Modalidad } from '../models/cita.model';

const HORARIOS_BASE = [
  '08:00', '08:30', '09:00', '09:30', '10:00', '10:30',
  '11:00', '11:30', '12:00', '14:00', '14:30', '15:00',
  '15:30', '16:00', '16:30',
];

function formatoIso(fecha: Date): string {
  const y = fecha.getFullYear();
  const m = String(fecha.getMonth() + 1).padStart(2, '0');
  const d = String(fecha.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function fechaRelativa(diasDesdeHoy: number): string {
  const f = new Date();
  f.setDate(f.getDate() + diasDesdeHoy);
  return formatoIso(f);
}

// Genera citas de prueba distribuidas en varios días (pasados, hoy, futuros)
// para poder probar bien la paginación, el buscador y el calendario.
function generarMockCitas(): Cita[] {
  const pacientesRotativos = [1, 2, 3];
  const motivos = [
    'Ansiedad académica',
    'Seguimiento psicológico',
    'Revisión de evaluación',
    'Control mensual',
    'Consulta inicial',
    'Estrés por exámenes',
    'Orientación vocacional',
    'Seguimiento de tratamiento',
  ];
  const modalidades: Modalidad[] = ['Presencial', 'Virtual'];

  // Rango de -5 (pasado) a +10 (futuro) días respecto a hoy.
  const rangoDias = Array.from({ length: 16 }, (_, i) => i - 5);

  const citas: Cita[] = [];
  let id = 1;

  for (const dia of rangoDias) {
    // No todos los días tienen citas — simula huecos reales en la agenda.
    const citasEsteDia = (Math.abs(dia) % 3 === 0) ? 3 : (dia % 2 === 0 ? 2 : 1);

    for (let i = 0; i < citasEsteDia; i++) {
      const indexHora = (id + i) % HORARIOS_BASE.length;
      const pacienteId = pacientesRotativos[id % pacientesRotativos.length];
      const estado: EstadoCita = dia < 0 ? 'Atendida' : 'Activa';

      citas.push({
        id,
        pacienteId,
        fecha: fechaRelativa(dia),
        hora: HORARIOS_BASE[indexHora],
        motivo: motivos[id % motivos.length],
        modalidad: modalidades[id % modalidades.length],
        estado,
        creadaEn: new Date().toISOString(),
      });

      id++;
    }
  }

  return citas;
}

function esCitaValida(valor: unknown): valor is Cita {
  if (typeof valor !== 'object' || valor === null) return false;

  const cita = valor as Record<string, unknown>;
  return (
    typeof cita['id'] === 'number' &&
    typeof cita['pacienteId'] === 'number' &&
    typeof cita['fecha'] === 'string' &&
    typeof cita['hora'] === 'string' &&
    typeof cita['motivo'] === 'string' &&
    (cita['modalidad'] === 'Presencial' || cita['modalidad'] === 'Virtual') &&
    (cita['estado'] === 'Activa' || cita['estado'] === 'Atendida' || cita['estado'] === 'Cancelada') &&
    typeof cita['creadaEn'] === 'string'
  );
}

@Injectable({ providedIn: 'root' })
export class CitasService {
  private readonly storage = inject(BrowserStorageService);
  private readonly storageKey = 'sgu-utm.citas';

  readonly horariosBase = HORARIOS_BASE;

  private readonly _citas = signal<Cita[]>(this.cargarCitas());

  readonly citas = this._citas.asReadonly();

  private cargarCitas(): Cita[] {
    const almacenadas = this.storage.read<unknown>(this.storageKey, null);

    if (Array.isArray(almacenadas) && almacenadas.every(esCitaValida)) {
      return almacenadas;
    }

    // La versión anterior guardaba otro modelo bajo esta misma clave.
    // Reiniciamos solo mocks incompatibles para no propagar datos corruptos.
    const iniciales = generarMockCitas();
    this.storage.write(this.storageKey, iniciales);
    return iniciales;
  }

  private guardar(lista: Cita[]): void {
    this.storage.write(this.storageKey, lista);
    this._citas.set(lista);
  }

  obtenerTodas(): Cita[] {
    return this._citas();
  }

  obtenerPorPaciente(pacienteId: number): Cita[] {
    return this._citas().filter((c) => c.pacienteId === pacienteId);
  }

  obtenerPorFecha(fecha: string): Cita[] {
    return this._citas().filter((c) => c.fecha === fecha);
  }

  horariosDisponibles(fecha: string, excluirId?: number): string[] {
    const ocupados = new Set(
      this._citas()
        .filter((c) => c.fecha === fecha && c.estado !== 'Cancelada' && c.id !== excluirId)
        .map((c) => c.hora)
    );
    return HORARIOS_BASE.filter((h) => !ocupados.has(h));
  }

  agregarCita(datos: NuevaCita): ResultadoCita {
    const lista = this._citas();
    const ocupado = lista.some(
      (c) => c.fecha === datos.fecha && c.hora === datos.hora && c.estado !== 'Cancelada'
    );

    if (ocupado) {
      return { ok: false, error: 'Ese horario ya fue tomado. Elige otra hora disponible.' };
    }

    const nueva: Cita = {
      ...datos,
      id: (lista.at(-1)?.id ?? 0) + 1,
      estado: 'Activa',
      creadaEn: new Date().toISOString(),
    };

    this.guardar([...lista, nueva]);
    return { ok: true, cita: nueva };
  }

  reprogramarCita(id: number, nuevaFecha: string, nuevaHora: string): ResultadoCita {
    const lista = this._citas();
    const cita = lista.find((c) => c.id === id);
    if (!cita) return { ok: false, error: 'No se encontró la cita.' };

    const ocupado = lista.some(
      (c) => c.id !== id && c.fecha === nuevaFecha && c.hora === nuevaHora && c.estado !== 'Cancelada'
    );
    if (ocupado) return { ok: false, error: 'Ese horario ya está ocupado.' };

    const actualizada: Cita = { ...cita, fecha: nuevaFecha, hora: nuevaHora, estado: 'Activa' };
    this.guardar(lista.map((c) => (c.id === id ? actualizada : c)));
    return { ok: true, cita: actualizada };
  }

  // El estudiante cancela desde su propio módulo, indicando el motivo.
  cancelarCita(id: number, motivo?: string): void {
    this.guardar(
      this._citas().map((c) =>
        c.id === id ? { ...c, estado: 'Cancelada' as EstadoCita, motivoCancelacion: motivo } : c
      )
    );
  }

  // Se marcará automáticamente al cerrar la consulta desde Seguimiento (Sprint 4).
  marcarAtendida(id: number, seguimientoId?: number): void {
    this.guardar(
      this._citas().map((c) =>
        c.id === id ? { ...c, estado: 'Atendida' as EstadoCita, seguimientoId } : c
      )
    );
  }
}
