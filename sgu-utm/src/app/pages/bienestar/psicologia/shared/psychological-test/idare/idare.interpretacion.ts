import { DatosEvaluacion } from '../../interfaces/test.interface';

export interface CortesIdare {
  // Hasta este puntaje (incluido) el nivel es bajo
  bajoHasta: number;
  // Hasta este puntaje (incluido) el nivel es medio, desde el siguiente es alto
  medioHasta: number;
}

type NormasIdare = Record<
  DatosEvaluacion['grupo'],
  Record<DatosEvaluacion['genero'], { estado: CortesIdare; rasgo: CortesIdare }>
>;

// Normas de la hoja RESULTADOS del Excel, por grupo de edad y sexo
// La hoja RANGOS dice "Alto 26 - 40" en universitarios varones rasgo, pero el máximo es 60 y la fórmula llega hasta ahí
export const NORMAS_IDARE: NormasIdare = {
  adolescente: {
    masculino: { estado: { bajoHasta: 11, medioHasta: 27 }, rasgo: { bajoHasta: 15, medioHasta: 28 } },
    femenino: { estado: { bajoHasta: 12, medioHasta: 28 }, rasgo: { bajoHasta: 19, medioHasta: 32 } },
  },
  universitario: {
    masculino: { estado: { bajoHasta: 9, medioHasta: 26 }, rasgo: { bajoHasta: 11, medioHasta: 25 } },
    femenino: { estado: { bajoHasta: 10, medioHasta: 28 }, rasgo: { bajoHasta: 13, medioHasta: 30 } },
  },
  adulto: {
    masculino: { estado: { bajoHasta: 8, medioHasta: 22 }, rasgo: { bajoHasta: 11, medioHasta: 25 } },
    femenino: { estado: { bajoHasta: 10, medioHasta: 26 }, rasgo: { bajoHasta: 15, medioHasta: 30 } },
  },
};

// Puntaje máximo de cada escala: 20 ítems de 0 a 3
export const PUNTAJE_MAXIMO_IDARE = 60;

// Cómo se nombran el grupo y el sexo en los textos
export const NOMBRE_GRUPO_IDARE: Record<DatosEvaluacion['grupo'], string> = {
  adolescente: 'adolescentes',
  universitario: 'universitarios',
  adulto: 'adultos',
};

export const NOMBRE_GENERO_IDARE: Record<DatosEvaluacion['genero'], string> = {
  masculino: 'varones',
  femenino: 'mujeres',
};

// Aviso que acompaña a toda interpretación
export const AVISO_IDARE = 'Resultado orientativo. La interpretación final corresponde al psicólogo.';

// Texto cuando falta el sexo o el grupo de edad y no se puede elegir la norma
export const TEXTO_SIN_DATOS_IDARE =
  'Falta el sexo y el grupo de edad del estudiante para clasificar el puntaje con las normas.';
