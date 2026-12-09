import { Injectable, inject } from '@angular/core';
import { PacientesService } from './pacientes.service';
import { ConsultasHistorialService } from './consultas-historial.service';
import { ConsultaHistorial } from '../models/consulta-historial.model';
import { Paciente } from '../models/paciente.model';
import { calcularEdadDetallada } from '../utils/edad.util';
import {
  FilaConsultaReporte,
  SumatoriaTipoAtencion,
  FilaAtencionMedico,
  FilaDiagnosticoEdadDetalle,
  ConteoRangosEdad,
  SeccionMatrizMensual,
  ConsolidadoMensualDetallado,
  MedicoResponsable,
} from '../models/reporte-general.model';
import {
  ConsolidadoMensual,
  SeccionReporte,
  DiagnosticoReporte,
  FilaReporte,
} from '../../reportes/tabs/tab-consolidado-mensual/consolidado-mensual/models/consolidado-mensual.model'; // ajusta la ruta relativa real

const MAPA_CIE10: Record<string, string> = {
  ansiedad: 'F41.9',
  depres: 'F32.9',
  estres: 'Z73.3',
  estrés: 'Z73.3',
  sueño: 'G47.0',
  insomnio: 'G47.0',
  personalidad: 'F60.9',
  autoestima: 'Z73.1',
};

function obtenerCie10(diagnostico: string): string {
  const texto = diagnostico.toLowerCase();
  const clave = Object.keys(MAPA_CIE10).find((k) => texto.includes(k));
  return clave ? MAPA_CIE10[clave] : 'Z71.9';
}

// Tu modelo Paciente no tiene "sexo", tiene "genero" ('Masculino' | 'Femenino').
// Lo mapeamos a M/F que es lo que usa el formato oficial RDACAA.
function mapearSexo(genero: Paciente['genero']): 'M' | 'F' {
  return genero === 'Masculino' ? 'M' : 'F';
}

function claveRangoEdad(anios: number): keyof ConteoRangosEdad {
  if (anios < 1) return 'menosDe1';
  if (anios <= 4) return 'de1a4';
  if (anios <= 9) return 'de5a9';
  if (anios <= 14) return 'de10a14';
  if (anios <= 19) return 'de15a19';
  if (anios <= 39) return 'de20a39';
  if (anios <= 64) return 'de40a64';
  return 'masDe65';
}

const ETIQUETA_RANGO: Record<keyof ConteoRangosEdad, string> = {
  menosDe1: 'MENOS DE 1 AÑO',
  de1a4: 'DE 1 A 4 AÑOS',
  de5a9: 'DE 5 A 9 AÑOS',
  de10a14: 'DE 10 A 14 AÑOS',
  de15a19: 'DE 15 A 19 AÑOS',
  de20a39: 'DE 20 A 39 AÑOS',
  de40a64: 'DE 40 A 64 AÑOS',
  masDe65: 'MAS DE 65 AÑOS',
};
const MESES = [
  'ENERO',
  'FEBRERO',
  'MARZO',
  'ABRIL',
  'MAYO',
  'JUNIO',
  'JULIO',
  'AGOSTO',
  'SEPTIEMBRE',
  'OCTUBRE',
  'NOVIEMBRE',
  'DICIEMBRE',
];

function nombreMesDe(mesAnio: string): string {
  const mes = Number(mesAnio.split('-')[1]);
  return MESES[mes - 1];
}

function formatearMesAnio(mesAnio: string): string {
  const [anio, mes] = mesAnio.split('-');
  return `${MESES[Number(mes) - 1]} DEL ${anio}`;
}
function conteoRangosVacio(): ConteoRangosEdad {
  return {
    menosDe1: 0,
    de1a4: 0,
    de5a9: 0,
    de10a14: 0,
    de15a19: 0,
    de20a39: 0,
    de40a64: 0,
    masDe65: 0,
  };
}

// Este módulo es de Psicología: filtramos para que los reportes solo
// cuenten consultas de esa especialidad, aunque el historial mock
// tenga también ginecología, odontología, etc.
function esConsultaDePsicologia(c: ConsultaHistorial): boolean {
  return c.especialidad.toUpperCase().includes('PSICOLOG');
}

@Injectable({ providedIn: 'root' })
export class ReportesGeneralesService {
  private pacientesService = inject(PacientesService);
  private consultasService = inject(ConsultasHistorialService);

  /**
   * Tu ConsultaHistorial no registra "Primera/Subsecuente" ni "Prevención/Morbilidad".
   * Regla simulada y determinista (no cambia entre renders):
   *  - Primera: es la consulta más antigua de ese paciente para ESE diagnóstico.
   *  - Subsecuente: si el mismo paciente repite el mismo diagnóstico después.
   *  - Prevención: motivo de consulta de control/rutina o diagnóstico sin hallazgos.
   *  - Morbilidad: cualquier otro caso (hay un síntoma o problema real de por medio).
   * Ajusta esta función el día que tengas esos campos reales en tu modelo.
   */
  private clasificarAtencion(
    consultasOrdenadasAsc: ConsultaHistorial[],
    consultaActual: ConsultaHistorial,
  ): { esPrimera: boolean; esPrevencion: boolean } {
    const primeraVezConEsteDiagnostico = consultasOrdenadasAsc.find(
      (c) => c.diagnostico === consultaActual.diagnostico,
    );
    const esPrimera = primeraVezConEsteDiagnostico?.id === consultaActual.id;

    const texto = `${consultaActual.motivoConsulta} ${consultaActual.diagnostico}`.toLowerCase();
    const esPrevencion =
      texto.includes('control') ||
      texto.includes('rutina') ||
      texto.includes('sano') ||
      texto.includes('sin hallazgos') ||
      texto.includes('sin síntomas');

    return { esPrimera, esPrevencion };
  }

obtenerMedicoResponsable(): MedicoResponsable {
  // El nombre y área institucionales del documento se mantienen fijos
  // en formato legal completo (mayúsculas), aunque la sesión muestre
  // un nombre corto — es el formato exigido para el RDACAA oficial.
  return {
    cedula: '1311208621',
    nombres: 'MENDOZA CEDEÑO KAREN INES',
    area: 'PSICOLOGIA CLINICA',
  };
}

  // ---------- RDACAA ----------
  obtenerConsultasEnRango(fechaInicio: string, fechaFin: string): FilaConsultaReporte[] {
    const filas: FilaConsultaReporte[] = [];
    let numero = 1;

    for (const paciente of this.pacientesService.obtenerTodos()) {
      const edad = calcularEdadDetallada(paciente.fechaNacimiento).anios;

      const todasOrdenadasAsc = [...this.consultasService.obtenerPorPaciente(paciente.id)]
        .filter(esConsultaDePsicologia)
        .sort((a, b) => a.fechaConsulta.localeCompare(b.fechaConsulta));

      const enRango = todasOrdenadasAsc.filter(
        (c) => c.fechaConsulta >= fechaInicio && c.fechaConsulta <= fechaFin,
      );

      for (const c of enRango) {
        const { esPrimera, esPrevencion } = this.clasificarAtencion(todasOrdenadasAsc, c);

        filas.push({
          numero: numero++,
          nombres: paciente.nombre.toUpperCase(),
          identificacion: paciente.cedula,
          tipoUsuario: 'ESTUDIANTE',
          sexo: mapearSexo(paciente.genero),
          edad,
          diagnostico: c.diagnostico,
          cie10: obtenerCie10(c.diagnostico),
          prevencionPrimera: esPrevencion && esPrimera ? 1 : null,
          prevencionSubsecuente: esPrevencion && !esPrimera ? 1 : null,
          morbilidadPrimera: !esPrevencion && esPrimera ? 1 : null,
          morbilidadSubsecuente: !esPrevencion && !esPrimera ? 1 : null,
          condicionDiagnostico: esPrimera ? 1 : 2, // 1 Presuntivo / 2 Definitivo inicial (simulado)
          procedimientos: '',
          fecha: c.fechaConsulta,
        });
      }
    }

    return filas.sort((a, b) => a.fecha.localeCompare(b.fecha));
  }

  obtenerSumatoriaTipoAtencion(filas: FilaConsultaReporte[]): SumatoriaTipoAtencion {
    const prevencionPrimera = filas.filter((f) => f.prevencionPrimera).length;
    const prevencionSubsecuente = filas.filter((f) => f.prevencionSubsecuente).length;
    const morbilidadPrimera = filas.filter((f) => f.morbilidadPrimera).length;
    const morbilidadSubsecuente = filas.filter((f) => f.morbilidadSubsecuente).length;
    return {
      prevencionPrimera,
      prevencionSubsecuente,
      prevencionTotal: prevencionPrimera + prevencionSubsecuente,
      morbilidadPrimera,
      morbilidadSubsecuente,
      morbilidadTotal: morbilidadPrimera + morbilidadSubsecuente,
    };
  }

  // ---------- Atenciones por médico ----------
  // Aquí sí usamos los campos reales `medico` y `especialidad` de ConsultaHistorial.
  obtenerAtencionesPorMedico(fechaInicio: string, fechaFin: string): FilaAtencionMedico[] {
    const mapa = new Map<string, FilaAtencionMedico>();

    for (const paciente of this.pacientesService.obtenerTodos()) {
      const consultas = this.consultasService
        .obtenerPorPaciente(paciente.id)
        .filter(esConsultaDePsicologia)
        .filter((c) => c.fechaConsulta >= fechaInicio && c.fechaConsulta <= fechaFin);

      for (const c of consultas) {
        const clave = `${c.medico}|${c.especialidad}`;
        if (!mapa.has(clave)) {
          mapa.set(clave, { medico: c.medico, servicio: c.especialidad, pacientesAtendidos: 0 });
        }
        mapa.get(clave)!.pacientesAtendidos++;
      }
    }

    return [...mapa.values()].sort((a, b) => b.pacientesAtendidos - a.pacientesAtendidos);
  }

  // ---------- Diagnóstico por edad ----------
  obtenerDiagnosticosPorEdad(fechaInicio: string, fechaFin: string): FilaDiagnosticoEdadDetalle[] {
    const mapa = new Map<string, FilaDiagnosticoEdadDetalle>();

    for (const paciente of this.pacientesService.obtenerTodos()) {
      const edad = calcularEdadDetallada(paciente.fechaNacimiento).anios;
      const clave = claveRangoEdad(edad);

      const consultas = this.consultasService
        .obtenerPorPaciente(paciente.id)
        .filter(esConsultaDePsicologia)
        .filter((c) => c.fechaConsulta >= fechaInicio && c.fechaConsulta <= fechaFin);

      for (const c of consultas) {
        if (!mapa.has(c.diagnostico)) {
          mapa.set(c.diagnostico, {
            diagnostico: c.diagnostico,
            hombres: conteoRangosVacio(),
            mujeres: conteoRangosVacio(),
            totalHombres: 0,
            totalMujeres: 0,
            total: 0,
          });
        }
        const fila = mapa.get(c.diagnostico)!;
        const sexo = mapearSexo(paciente.genero);
        const bucket = sexo === 'M' ? fila.hombres : fila.mujeres;
        bucket[clave]++;
        if (sexo === 'M') fila.totalHombres++;
        else fila.totalMujeres++;
        fila.total++;
      }
    }

    return [...mapa.values()].sort((a, b) => a.diagnostico.localeCompare(b.diagnostico));
  }

  // ... dentro de la clase ReportesGeneralesService:

  obtenerConsolidadoMensualDetallado(mesAnio: string): ConsolidadoMensualDetallado {
    const [anioStr, mesStr] = mesAnio.split('-');
    const diasEnMes = new Date(Number(anioStr), Number(mesStr), 0).getDate();

    const crearSeccion = (titulo: string, etiquetas: string[]): SeccionMatrizMensual => ({
      titulo,
      filas: etiquetas.map((etiqueta) => ({
        etiqueta,
        porDia: new Array(diasEnMes).fill(0),
        total: 0,
      })),
      totales: { etiqueta: 'TOTALES', porDia: new Array(diasEnMes).fill(0), total: 0 },
    });

    const genero = crearSeccion('GENERO', ['HOMBRES', 'MUJERES']);
    const tipoUsuario = crearSeccion('TIPO DE USUARIO', [
      'ESTUDIANTE',
      'OBRERO',
      'DOCENTE',
      'JUBILADO',
      'EMPLEADO',
      'OTROS',
    ]);
    const gruposEdad = crearSeccion('GRUPOS DE EDAD', Object.values(ETIQUETA_RANGO));

    // "NINGUNA" no existe como categoría propia en el formato oficial:
    // los pacientes sin discapacidad caen en "NO DEFINIDO".
    const tipoDiscapacidad = crearSeccion('TIPO DE DISCAPACIDAD', [
      'AUDITIVA',
      'LENGUAJE',
      'MENTAL',
      'FÍSICA',
      'NO DEFINIDO',
      'VISUAL',
      'PSICOLOGICA',
      'INTELECTUAL',
    ]);

    const diagnosticosMapa = new Map<
      string,
      { etiqueta: string; porDia: number[]; total: number }
    >();
    let totalGeneral = 0;

    const sumar = (seccion: SeccionMatrizMensual, etiqueta: string, dia: number) => {
      const fila = seccion.filas.find((f) => f.etiqueta === etiqueta);
      if (!fila) return;
      fila.porDia[dia - 1]++;
      fila.total++;
      seccion.totales.porDia[dia - 1]++;
      seccion.totales.total++;
    };

    for (const paciente of this.pacientesService.obtenerTodos()) {
      const consultas = this.consultasService
        .obtenerPorPaciente(paciente.id)
        .filter(esConsultaDePsicologia)
        .filter((c) => c.fechaConsulta.startsWith(mesAnio));
      if (consultas.length === 0) continue;

      const edad = calcularEdadDetallada(paciente.fechaNacimiento).anios;
      const claveRango = claveRangoEdad(edad);
      const sexo = mapearSexo(paciente.genero);

      const discapacidadRaw = (paciente.tipoDiscapacidad ?? '').trim().toUpperCase();
      const discapacidad =
        discapacidadRaw === '' || discapacidadRaw === 'NINGUNA' ? 'NO DEFINIDO' : discapacidadRaw;

      for (const c of consultas) {
        const dia = Number(c.fechaConsulta.split('-')[2]);
        totalGeneral++;

        sumar(genero, sexo === 'M' ? 'HOMBRES' : 'MUJERES', dia);
        sumar(tipoUsuario, 'ESTUDIANTE', dia);
        sumar(gruposEdad, ETIQUETA_RANGO[claveRango], dia);
        sumar(tipoDiscapacidad, discapacidad, dia);

        // El formato oficial antepone el código CIE-10 entre paréntesis, ej: "(F341) DISTIMIA".
        const codigo = obtenerCie10(c.diagnostico);
        const etiquetaDx = `(${codigo}) ${c.diagnostico.toUpperCase()}`;

        if (!diagnosticosMapa.has(etiquetaDx)) {
          diagnosticosMapa.set(etiquetaDx, {
            etiqueta: etiquetaDx,
            porDia: new Array(diasEnMes).fill(0),
            total: 0,
          });
        }
        const filaDx = diagnosticosMapa.get(etiquetaDx)!;
        filaDx.porDia[dia - 1]++;
        filaDx.total++;
      }
    }

    const diagnosticos: SeccionMatrizMensual = {
      titulo: '(CIE10) DIAGNOSTICOS',
      filas: [...diagnosticosMapa.values()].sort((a, b) => a.etiqueta.localeCompare(b.etiqueta)),
      totales: { etiqueta: 'TOTALES', porDia: [...genero.totales.porDia], total: totalGeneral },
    };

    // Sección "PROCEDIMIENTOS": en el formato real no desglosa nada por día,
    // solo aparece con la fila TOTALES mostrando el total general. Se replica tal cual.
    const procedimientos: SeccionMatrizMensual = {
      titulo: 'PROCEDIMIENTOS',
      filas: [],
      totales: { etiqueta: 'TOTALES', porDia: new Array(diasEnMes).fill(0), total: totalGeneral },
    };

    return {
      mesAnio,
      mesFormateado: formatearMesAnio(mesAnio),
      nombreMes: nombreMesDe(mesAnio),
      diasEnMes,
      medico: this.obtenerMedicoResponsable(),
      genero,
      tipoUsuario,
      gruposEdad,
      tipoDiscapacidad,
      diagnosticos,
      procedimientos,
      totalGeneral,
    };
  }

  private aFilaReporte(nombre: string, valores: number[], total: number): FilaReporte {
  return { nombre, valores, total };
}

/**
 * Adapta la salida de obtenerConsolidadoMensualDetallado() (que ya cuenta
 * todo correctamente) al formato de interfaces que usa el nuevo módulo
 * de PDF (FilaReporte / SeccionReporte / DiagnosticoReporte).
 * No recalcula nada: reutiliza la misma fuente de verdad.
 */
obtenerConsolidadoMensualParaPdf(mesAnio: string): ConsolidadoMensual {
  const base = this.obtenerConsolidadoMensualDetallado(mesAnio);

  const seccion = (
    s: { titulo: string; filas: { etiqueta: string; porDia: number[]; total: number }[]; totales: { etiqueta: string; porDia: number[]; total: number } },
    formatoCero: 'guion' | 'cero' | 'vacio' = 'guion',
  ): SeccionReporte => ({
    titulo: s.titulo,
    filas: s.filas.map((f) => this.aFilaReporte(f.etiqueta, f.porDia, f.total)),
    totales: this.aFilaReporte(s.totales.etiqueta, s.totales.porDia, s.totales.total),
    formatoCero,
  });

  // Los diagnósticos vienen como "(F341) DISTIMIA" en una sola etiqueta;
  // aquí los separamos en código + descripción para respetar la interfaz pedida.
  const diagnosticos: SeccionReporte = {
    titulo: base.diagnosticos.titulo,
    filas: base.diagnosticos.filas.map((f) => {
      const match = f.etiqueta.match(/^\(([^)]+)\)\s*(.*)$/);
      return {
        nombre: f.etiqueta,
        codigo: match?.[1] ?? '',
        descripcion: match?.[2] ?? f.etiqueta,
        valores: f.porDia,
        total: f.total,
      } as DiagnosticoReporte;
    }),
    totales: this.aFilaReporte(
      base.diagnosticos.totales.etiqueta,
      base.diagnosticos.totales.porDia,
      base.diagnosticos.totales.total,
    ),
    formatoCero: 'vacio', // en el PDF real las celdas en 0 de diagnósticos van en blanco, no con "-"
  };

  return {
    institucion: 'UNIVERSIDAD TÉCNICA DE MANABÍ',
    unidad: 'UNIDAD DE BIENESTAR ESTUDIANTIL',
    mes: Number(mesAnio.split('-')[1]),
    anio: Number(mesAnio.split('-')[0]),
    nombreMes: base.nombreMes,
    profesional: base.medico.nombres,
    especialidad: base.medico.area,
    diasEnMes: base.diasEnMes,
    secciones: [
      seccion(base.genero, 'guion'),
      seccion(base.tipoUsuario, 'guion'),
      seccion(base.gruposEdad, 'guion'),
      seccion(base.tipoDiscapacidad, 'guion'),
      diagnosticos,
      seccion(base.procedimientos, 'vacio'),
    ],
  };
}
}
