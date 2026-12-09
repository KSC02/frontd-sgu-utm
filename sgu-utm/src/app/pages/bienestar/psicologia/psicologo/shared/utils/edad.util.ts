export interface EdadDetallada {
  anios: number;
  meses: number;
  dias: number;
}

function parseFechaLocal(fecha: string): Date {
  const [anio, mes, dia] = fecha.split('-').map(Number);
  return new Date(anio, mes - 1, dia);
}

// Calcula la edad exacta en años, meses y días — se recalcula sola
// cada vez que cambia el día, sin depender de librerías externas.
export function calcularEdadDetallada(fechaNacimientoIso: string, ahora: Date = new Date()): EdadDetallada {
  const nacimiento = parseFechaLocal(fechaNacimientoIso);

  let anios = ahora.getFullYear() - nacimiento.getFullYear();
  let meses = ahora.getMonth() - nacimiento.getMonth();
  let dias = ahora.getDate() - nacimiento.getDate();

  if (dias < 0) {
    meses -= 1;
    const ultimoDiaMesAnterior = new Date(ahora.getFullYear(), ahora.getMonth(), 0).getDate();
    dias += ultimoDiaMesAnterior;
  }

  if (meses < 0) {
    anios -= 1;
    meses += 12;
  }

  return { anios, meses, dias };
}