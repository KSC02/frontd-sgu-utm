import { Injectable, inject, signal } from '@angular/core';
import { BrowserStorageService } from '../../../../../../core/service/browser-storage.service';
import { RegistroClinico } from '../models/registro-clinico.model';

function fechaRelativa(diasDesdeHoy: number): string {
  const f = new Date();
  f.setDate(f.getDate() + diasDesdeHoy);
  return f.toISOString().split('T')[0];
}

function generarMock(): RegistroClinico[] {
  return [
    {
      id: 1,
      pacienteId: 1,
      fechaConsulta: fechaRelativa(-30),
      medico: 'Dra. María López',
      especialidad: 'Psicología Clínica',
      motivoConsulta: 'Ansiedad académica',
      enfermedadSintomas: 'Insomnio, irritabilidad, dificultad para concentrarse',
      detalle:
        'Estudiante presentó síntomas de ansiedad relacionados con carga académica. Se recomendó seguimiento quincenal y técnicas de manejo de estrés. Sin antecedentes de tratamiento previo.',
    },
    {
      id: 2,
      pacienteId: 1,
      fechaConsulta: fechaRelativa(-16),
      medico: 'Dra. María López',
      especialidad: 'Psicología Clínica',
      motivoConsulta: 'Seguimiento',
      enfermedadSintomas: 'Mejoría parcial de síntomas de ansiedad',
      detalle:
        'Segunda sesión de seguimiento. El estudiante reporta mejoría en calidad de sueño tras aplicar técnicas de respiración. Se mantiene plan de seguimiento.',
    },
    {
      id: 3,
      pacienteId: 1,
      fechaConsulta: fechaRelativa(-2),
      medico: 'Dr. Carlos Rivera',
      especialidad: 'Medicina General',
      motivoConsulta: 'Control de rutina',
      enfermedadSintomas: 'Sin síntomas relevantes',
      detalle:
        'Consulta de control general, signos vitales dentro de parámetros normales. No se identificaron hallazgos que requieran derivación adicional.',
    },
    {
      id: 4,
      pacienteId: 2,
      fechaConsulta: fechaRelativa(-20),
      medico: 'Dra. María López',
      especialidad: 'Psicología Clínica',
      motivoConsulta: 'Consulta inicial',
      enfermedadSintomas: 'Estrés situacional',
      detalle:
        'Primera consulta. Estudiante refiere estrés por adaptación a nueva carga académica. Se inicia proceso de evaluación con PHQ-9.',
    },
    {
      id: 5,
      pacienteId: 2,
      fechaConsulta: fechaRelativa(-5),
      medico: 'Dra. María López',
      especialidad: 'Psicología Clínica',
      motivoConsulta: 'Revisión de evaluación',
      enfermedadSintomas: 'Sin síntomas de depresión significativos',
      detalle:
        'Se revisan resultados del PHQ-9, puntaje dentro de rango leve. Se recomienda seguimiento mensual preventivo.',
    },
    {
      id: 6,
      pacienteId: 3,
      fechaConsulta: fechaRelativa(-10),
      medico: 'Dra. María López',
      especialidad: 'Psicología Clínica',
      motivoConsulta: 'Revisión de evaluación',
      enfermedadSintomas: 'Insomnio recurrente',
      detalle:
        'Consulta enfocada en problemas de sueño reportados por el estudiante. Se sugiere evaluación complementaria y ajuste de hábitos de estudio.',
    },
  ];
}

@Injectable({ providedIn: 'root' })
export class RegistrosClinicosService {
  private readonly storage = inject(BrowserStorageService);
  private readonly storageKey = 'sgu-utm.registros-clinicos';

  private readonly _registros = signal<RegistroClinico[]>(
    this.storage.read<RegistroClinico[]>(this.storageKey, generarMock()),
  );

  readonly registros = this._registros.asReadonly();

  obtenerPorPaciente(pacienteId: number): RegistroClinico[] {
    return this._registros()
      .filter((r) => r.pacienteId === pacienteId)
      .sort((a, b) => b.fechaConsulta.localeCompare(a.fechaConsulta));
  }
}
