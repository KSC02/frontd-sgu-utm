export interface CortesIdere {
  // Hasta este puntaje (incluido) el nivel es bajo
  bajoHasta: number;
  // Hasta este puntaje (incluido) el nivel es medio, desde el siguiente es alto
  medioHasta: number;
}

// Se le suman 50 a la resta de los ítems de depresión (A) menos los antagónicos (B)
export const CONSTANTE_IDERE = 50;

// Cortes del documento: estado bajo hasta 34, medio de 35 a 42 y alto desde 43
// El documento escribe el 34 en dos niveles a la vez, se tomó el texto que lo deja como bajo
export const CORTES_IDERE_ESTADO: CortesIdere = { bajoHasta: 34, medioHasta: 42 };

// Rasgo: bajo hasta 35, medio de 36 a 46 y alto desde 47
export const CORTES_IDERE_RASGO: CortesIdere = { bajoHasta: 35, medioHasta: 46 };

// Respuesta del ítem 6 del estado ("Siento deseos de quitarme la vida") desde la cual se activa la alerta
// Esta alerta no viene en el documento, se agregó por seguridad: 2 es "un poco"; poner 5 para desactivarla
export const RESPUESTA_MINIMA_ALERTA_IDERE = 2;

// Texto de la alerta, se muestra a la psicóloga en la revisión y en el PDF
export const MENSAJE_ALERTA_IDERE =
  'respondió de forma afirmativa el ítem 6 ("Siento deseos de quitarme la vida"). Revísalo de inmediato con el estudiante.';

// Aviso que acompaña a toda interpretación
export const AVISO_IDERE = 'Resultado orientativo. La interpretación final corresponde al psicólogo.';
