import { Injectable, inject, signal } from '@angular/core';
import { BrowserStorageService } from '../../../../../../core/service/browser-storage.service';
import { ConsultaHistorial } from '../models/consulta-historial.model';

function fechaRelativa(diasDesdeHoy: number): string {
  const f = new Date();
  f.setDate(f.getDate() + diasDesdeHoy);
  return f.toISOString().split('T')[0];
}

// Genera un set de consultas variado por paciente, suficiente para
// probar paginación real (más de 10 registros) y búsqueda por texto.
function generarMock(): Record<number, ConsultaHistorial[]> {
  const plantillas: Omit<ConsultaHistorial, 'id' | 'fechaConsulta'>[] = [
    {
      medico: 'MEZA MIRANDA NELSON AGUSTÍN', especialidad: 'GINECOLOGÍA CENTRO FEF',
      motivoConsulta: 'ANTICONCEPCIÓN',
      enfermedadSintomas: 'PACIENTE CON ANTICONCEPTIVOS INSTAURADOS, CONTROL DE RUTINA SIN NOVEDAD.',
      diagnostico: 'Control ginecológico sin hallazgos patológicos',
      tratamiento: 'Continuar anticonceptivo oral combinado',
      observaciones: 'Paciente asintomática, examen físico normal',
      recomendaciones: 'Control en 6 meses, mantener adherencia al tratamiento',
    },
    {
      medico: 'DRA. MARÍA LÓPEZ', especialidad: 'PSICOLOGÍA CLÍNICA',
      motivoConsulta: 'ANSIEDAD ACADÉMICA',
      enfermedadSintomas: 'INSOMNIO, IRRITABILIDAD, DIFICULTAD PARA CONCENTRARSE DURANTE PERIODO DE EXÁMENES.',
      diagnostico: 'Ansiedad situacional leve',
      tratamiento: 'Técnicas de respiración y manejo de estrés',
      observaciones: 'Paciente colaborador, buena disposición al tratamiento',
      recomendaciones: 'Seguimiento quincenal, ejercicios de relajación diarios',
    },
    {
      medico: 'DR. CARLOS RIVERA', especialidad: 'MEDICINA GENERAL',
      motivoConsulta: 'CONTROL DE RUTINA',
      enfermedadSintomas: 'SIN SÍNTOMAS RELEVANTES, CHEQUEO GENERAL DE SALUD.',
      diagnostico: 'Paciente sano',
      tratamiento: 'No requiere tratamiento farmacológico',
      observaciones: 'Signos vitales dentro de parámetros normales',
      recomendaciones: 'Control anual, mantener hábitos saludables',
    },
    {
      medico: 'DRA. MARÍA LÓPEZ', especialidad: 'PSICOLOGÍA CLÍNICA',
      motivoConsulta: 'SEGUIMIENTO',
      enfermedadSintomas: 'MEJORÍA PARCIAL DE SÍNTOMAS DE ANSIEDAD REPORTADOS PREVIAMENTE.',
      diagnostico: 'Ansiedad situacional en remisión parcial',
      tratamiento: 'Continuar técnicas de manejo de estrés',
      observaciones: 'Reporta mejoría en calidad de sueño',
      recomendaciones: 'Mantener plan de seguimiento, próxima cita en 2 semanas',
    },
    {
      medico: 'DR. ANDRÉS PALMA', especialidad: 'ODONTOLOGÍA',
      motivoConsulta: 'DOLOR DENTAL',
      enfermedadSintomas: 'DOLOR EN MOLAR INFERIOR DERECHO DE 3 DÍAS DE EVOLUCIÓN.',
      diagnostico: 'Caries dental profunda',
      tratamiento: 'Tratamiento de conducto programado',
      observaciones: 'Se indica analgesia mientras se agenda procedimiento',
      recomendaciones: 'Evitar alimentos fríos o calientes, higiene bucal reforzada',
    },
    {
      medico: 'DRA. MARÍA LÓPEZ', especialidad: 'PSICOLOGÍA CLÍNICA',
      motivoConsulta: 'REVISIÓN DE EVALUACIÓN',
      enfermedadSintomas: 'RESULTADOS DE PHQ-9 DENTRO DE RANGO LEVE.',
      diagnostico: 'Sin síntomas de depresión significativos',
      tratamiento: 'No requiere intervención farmacológica',
      observaciones: 'Se revisan resultados junto al paciente',
      recomendaciones: 'Seguimiento mensual preventivo',
    },
    {
      medico: 'DR. CARLOS RIVERA', especialidad: 'MEDICINA GENERAL',
      motivoConsulta: 'CEFALEA',
      enfermedadSintomas: 'DOLOR DE CABEZA RECURRENTE ASOCIADO A ESTRÉS ACADÉMICO.',
      diagnostico: 'Cefalea tensional',
      tratamiento: 'Analgésico según necesidad, manejo de estrés',
      observaciones: 'Sin signos de alarma neurológica',
      recomendaciones: 'Hidratación adecuada, descanso regular, derivación a psicología si persiste',
    },
  ];

  const resultado: Record<number, ConsultaHistorial[]> = {};
  const pacientesIds = [1, 2, 3];

  let idGlobal = 1;
  for (const pacienteId of pacientesIds) {
    const consultas: ConsultaHistorial[] = [];
    // Cada paciente recibe entre 8 y 12 consultas simuladas (repitiendo plantillas
    // con distintas fechas), suficiente para probar paginación con "Mostrar 5/10".
    const cantidad = 8 + (pacienteId % 3) * 2;

    for (let i = 0; i < cantidad; i++) {
      const plantilla = plantillas[i % plantillas.length];
      consultas.push({
        id: idGlobal++,
        fechaConsulta: fechaRelativa(-(i * 12 + pacienteId)),
        ...plantilla,
      });
    }

    resultado[pacienteId] = consultas.sort((a, b) => b.fechaConsulta.localeCompare(a.fechaConsulta));
  }

  return resultado;
}

@Injectable({ providedIn: 'root' })
export class ConsultasHistorialService {
  private readonly storage = inject(BrowserStorageService);
  private readonly storageKey = 'sgu-utm.consultas-historial';

  private readonly _porPaciente = signal<Record<number, ConsultaHistorial[]>>(
    this.storage.read<Record<number, ConsultaHistorial[]>>(this.storageKey, generarMock())
  );

  obtenerPorPaciente(pacienteId: number): ConsultaHistorial[] {
    return this._porPaciente()[pacienteId] ?? [];
  }
}