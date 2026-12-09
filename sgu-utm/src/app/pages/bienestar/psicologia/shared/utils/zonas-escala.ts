import { ZonaEscala } from '../interfaces/resultado.interface';

// Colores de las zonas bajo, medio y alto: verde, ámbar y rojo suaves
export const COLORES_ZONAS = ['#bbf7d0', '#fde68a', '#fecaca'];

// Nivel de un puntaje: 0 es bajo, 1 es medio y 2 es alto
export const nivelDeTres = (puntaje: number, bajoHasta: number, medioHasta: number): 0 | 1 | 2 =>
  puntaje <= bajoHasta ? 0 : puntaje <= medioHasta ? 1 : 2;

// Zonas bajo, medio y alto de una escala que va de minimo a maximo, para dibujarla en la gráfica
export const zonasTresNiveles = (
  minimo: number,
  maximo: number,
  bajoHasta: number,
  medioHasta: number,
): ZonaEscala[] => [
  { desde: minimo, hasta: bajoHasta, etiqueta: 'Bajo', color: COLORES_ZONAS[0] },
  { desde: bajoHasta + 1, hasta: medioHasta, etiqueta: 'Medio', color: COLORES_ZONAS[1] },
  { desde: medioHasta + 1, hasta: maximo, etiqueta: 'Alto', color: COLORES_ZONAS[2] },
];
