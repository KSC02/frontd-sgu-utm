import { Cita, EtiquetaCita } from '../models/cita.model';

/**
 * La etiqueta visible NO es el estado persistido tal cual.
 * - 'Cancelada' y 'Atendida' se muestran directo.
 * - Si sigue 'Activa', se calcula según la hora:
 *    antes de que llegue la hora   -> 'Programada'
 *    después de la hora, sin atender -> 'Pendiente'
 */
export function obtenerEtiquetaCita(cita: Cita, ahora: Date = new Date()): EtiquetaCita {
    if (cita.estado === 'Cancelada') return 'Cancelada';
    if (cita.estado === 'Atendida') return 'Atendida';

    const citaDateTime = parseFechaHoraLocal(cita.fecha, cita.hora);
    return ahora < citaDateTime ? 'Programada' : 'Pendiente';
}

export function parseFechaHoraLocal(fecha: string, hora: string): Date {
    const [anio, mes, dia] = fecha.split('-').map(Number);
    const [h, m] = hora.split(':').map(Number);
    return new Date(anio, mes - 1, dia, h, m);
}

export function parseFechaLocal(fecha: string): Date {
    const [anio, mes, dia] = fecha.split('-').map(Number);
    return new Date(anio, mes - 1, dia);
}