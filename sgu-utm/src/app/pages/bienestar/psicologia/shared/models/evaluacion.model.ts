export type EstadoEvaluacion = 'Asignada' | 'Completada' | 'Vencida';

export interface Evaluacion {
    id: number;
    pacienteId: number;
    seguimientoId?: number;
    testId: string;    // referencia al catálogo real: 'gad-7', 'phq-9', etc.
    estado: EstadoEvaluacion;
    fechaAsignacion: string;
    fechaCompletado?: string;
    puntajeTotal?: number;
    interpretacion?: string;
    respuestas?: Record<string, number>;
}