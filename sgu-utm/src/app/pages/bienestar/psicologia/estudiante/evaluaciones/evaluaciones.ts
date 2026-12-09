import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { AuthSessionService } from '../../../../../core/auth/auth-session.service';
import { EstadoEvaluacion, EvaluacionesService } from '../../shared/services/evaluaciones.service';
import { TestCatalogService } from '../../shared/services/test.catalogo.service';
import { TestPsicologico } from '../../shared/interfaces/test.interface';

// Evaluación ya lista para pintar: une la asignación con los datos del test
interface EvaluacionVista {
  evaluacionId: number;
  test: TestPsicologico | undefined;
  estado: EstadoEvaluacion;
  fechaAsignacion: string;
  fechaCompletado?: string;
  // Preguntas que contesta el estudiante (sin las del psicólogo)
  preguntasEstudiante: number;
}

// Un grupo por estado; iconoCaja es una cadena completa porque Tailwind no genera las clases que se arman por pedazos
interface GrupoEvaluaciones {
  id: EstadoEvaluacion;
  titulo: string;
  etiqueta: string;
  icono: string;
  severidad: 'success' | 'info' | 'warn';
  iconoCaja: string;
  evaluaciones: EvaluacionVista[];
}

// Debe coincidir con el path real de estudiante.routes.ts y con RUTA_EVALUACIONES de test-runner.ts
const RUTA_EVALUACIONES = '/estudiante/evaluaciones';

// El orden de este arreglo es el orden en que se muestran los grupos
const GRUPOS_EVALUACION = [
  {
    id: 'Asignada' as const,
    titulo: 'Evaluaciones pendientes',
    etiqueta: 'Pendiente',
    icono: 'pi pi-file-edit',
    severidad: 'warn' as const,
    iconoCaja: 'bg-amber-50 text-amber-700',
  },
  {
    id: 'En revisión' as const,
    titulo: 'En revisión con tu psicóloga',
    etiqueta: 'En revisión',
    icono: 'pi pi-hourglass',
    severidad: 'info' as const,
    iconoCaja: 'bg-blue-50 text-blue-700',
  },
  {
    id: 'Completada' as const,
    titulo: 'Evaluaciones completadas',
    etiqueta: 'Completada',
    icono: 'pi pi-check-circle',
    severidad: 'success' as const,
    iconoCaja: 'bg-emerald-50 text-emerald-700',
  },
];

@Component({
  selector: 'app-evaluaciones',
  standalone: true,
  imports: [RouterLink, ButtonModule, TagModule],
  templateUrl: './evaluaciones.html',
})
export class Evaluaciones {
  private readonly authSession = inject(AuthSessionService);
  private readonly evaluacionesService = inject(EvaluacionesService);
  private readonly catalogo = inject(TestCatalogService);

  // La plantilla arma el enlace de "Resolver ahora" con esta ruta
  readonly rutaEvaluaciones = RUTA_EVALUACIONES;

  // Paciente de la sesión; null si quien entró no tiene un paciente asociado
  private readonly pacienteId = computed(() => this.authSession.user()?.pacienteId ?? null);

  // Verdadero cuando la sesión no trae paciente; sirve para no culpar a la psicóloga de una lista vacía
  readonly sinPerfil = computed(() => this.pacienteId() === null);

  // Solo lo que la psicóloga asignó; el estudiante no ve puntaje ni interpretación, la más reciente primero
  readonly evaluaciones = computed<EvaluacionVista[]>(() => {
    const id = this.pacienteId();
    if (id === null) return [];

    return [...this.evaluacionesService.obtenerPorPaciente(id)]
      .sort((a, b) => b.fechaAsignacion.localeCompare(a.fechaAsignacion))
      .map((evaluacion) => {
        const test = this.catalogo.getById(evaluacion.testId) ?? undefined;

        return {
          evaluacionId: evaluacion.id,
          test,
          estado: evaluacion.estado,
          fechaAsignacion: this.formatearFecha(evaluacion.fechaAsignacion),
          fechaCompletado: evaluacion.fechaCompletado ? this.formatearFecha(evaluacion.fechaCompletado) : undefined,
          preguntasEstudiante: this.contarPreguntasEstudiante(test),
        };
      });
  });

  // Reparte las evaluaciones en un grupo por estado; la plantilla oculta los grupos vacíos
  readonly grupos = computed<GrupoEvaluaciones[]>(() => {
    const evaluaciones = this.evaluaciones();
    return GRUPOS_EVALUACION.map((grupo) => ({
      ...grupo,
      evaluaciones: evaluaciones.filter((evaluacion) => evaluacion.estado === grupo.id),
    }));
  });

  // Cuenta solo las preguntas que responde el estudiante
  private contarPreguntasEstudiante(test: TestPsicologico | undefined): number {
    return test?.preguntas.filter((pregunta) => (pregunta.responde ?? 'estudiante') === 'estudiante').length ?? 0;
  }

  // Convierte "2026-11-11T..." a "11/11/2026" sin pasar por Date para evitar desfases de zona horaria
  private formatearFecha(fechaIso: string): string {
    const [fecha] = fechaIso.split('T');
    const [anio, mes, dia] = fecha.split('-');
    return `${dia}/${mes}/${anio}`;
  }
}