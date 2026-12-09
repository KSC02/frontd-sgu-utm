import { OpcionRespuesta, TestPsicologico } from '../../interfaces/test.interface';

// ── Opciones (iguales para los 14 ítems) ────────────────────

const OPCIONES_HAMILTON: OpcionRespuesta[] = [
  { id: 0, texto: 'Ausente', valor: 0 },
  { id: 1, texto: 'Leve', valor: 1 },
  { id: 2, texto: 'Moderado', valor: 2 },
  { id: 3, texto: 'Grave', valor: 3 },
  { id: 4, texto: 'Muy grave / Incapacitante', valor: 4 },
];

// ── Test ────────────────────────────────────────────────────

export const HAMILTON: TestPsicologico = {
  id: 'hamilton',
  nombre: 'Escala de Ansiedad de Hamilton',
  descripcion: 'Evaluación orientativa de síntomas relacionados con ansiedad.',
  instrucciones:
    'Seleccione para cada ítem la opción que mejor represente la intensidad de los síntomas experimentados. No existen respuestas correctas o incorrectas.',
  duracion: '10 - 15 minutos',
  totalPreguntas: 14,
  orientativo: true,

  // ── Subescalas con color para el reporte ──────────────────

  subescalas: [
    {
      id: 'psiquica',
      nombre: 'Ansiedad psíquica',
      color: '#2563eb',
      preguntas: [1, 2, 3, 4, 5, 6, 14],
    },
    {
      id: 'somatica',
      nombre: 'Ansiedad somática',
      color: '#ea580c',
      preguntas: [7, 8, 9, 10, 11, 12, 13],
    },
  ],

  // ── Texto de cómo se califica (se muestra en el reporte) ──

  comoSeCalifica:
    'Escala heteroadministrada por un clínico tras una entrevista. Cada ítem se puntúa de 0 a 4, valorando intensidad y frecuencia. Se obtienen dos puntuaciones: ansiedad psíquica (ítems 1, 2, 3, 4, 5, 6 y 14) y ansiedad somática (ítems 7, 8, 9, 10, 11, 12 y 13). Es aconsejable distinguir entre ambas al valorar los resultados. Una mayor puntuación indica mayor intensidad de la ansiedad. El ítem 14 (comportamiento en la entrevista) lo completa el psicólogo.',

  // ── Preguntas ─────────────────────────────────────────────

  preguntas: [
    {
      id: 1,
      tipoRespuesta: 'radio',
      texto:
        'Estado de ánimo ansioso: Preocupaciones, anticipación de lo peor, aprensión (anticipacion temerosa), irritabilidad.',
      opciones: OPCIONES_HAMILTON,
    },
    {
      id: 2,
      tipoRespuesta: 'radio',
      texto:
        'Tensión: Sensación de tensión, imposibilidad de relajarse, reacciones con sobresalto, llanto fácil, temblores, sensacion de inquietud.',
      opciones: OPCIONES_HAMILTON,
    },
    {
      id: 3,
      tipoRespuesta: 'radio',
      texto:
        'Temores: Miedo a la oscuridad, a los desconocidos, a quedarse solo, a los animales grandes, al tráfico, a las multitudes.',
      opciones: OPCIONES_HAMILTON,
    },
    {
      id: 4,
      tipoRespuesta: 'radio',
      texto: 'Insomnio: Dificultad para dormirse, sueño interrumpido, sueño insatisfactorio y cansancio al despertar.',
      opciones: OPCIONES_HAMILTON,
    },
    {
      id: 5,
      tipoRespuesta: 'radio',
      texto:
        'Intelectual (cognitivo):Dificultad para concentrarse, mala memoria.',
      opciones: OPCIONES_HAMILTON,
    },
    {
      id: 6,
      tipoRespuesta: 'radio',
      texto:
        'Estado de ánimo deprimido: Pérdida de interés, insatisfacción en las diversiones, depresión, despertar prematuro,cambios de humor durante el dia.',
      opciones: OPCIONES_HAMILTON,
    },
    {
      id: 7,
      tipoRespuesta: 'radio',
      texto:
        'Síntomas somáticos generales (musculares): Dolores y molestias musculares, rigidez muscular, contracciones musculares, sacudidas clonicas, crujir de dientes, voz temblorosa.',
      opciones: OPCIONES_HAMILTON,
    },
    {
      id: 8,
      tipoRespuesta: 'radio',
      texto:
        'Síntomas somáticos generales (sensoriales): Zumbidos de oídos, visión borrosa, sofocos y escalofríos, sensacion de debilidad, sensacion de hormigueo.',
      opciones: OPCIONES_HAMILTON,
    },
    {
      id: 9,
      tipoRespuesta: 'radio',
      texto:
        'Síntomas cardiovasculares: Taquicardia, palpitaciones, dolor en el pecho, latidos vasculares, sensación de desmayo.extrasístoles.',
      opciones: OPCIONES_HAMILTON,
    },
    {
      id: 10,
      tipoRespuesta: 'radio',
      texto:
        'Síntomas respiratorios: Opresión o constricción en el pecho, sensación de ahogo, suspiro, disnea.',
      opciones: OPCIONES_HAMILTON,
    },
    {
      id: 11,
      tipoRespuesta: 'radio',
      texto:
        'Síntomas gastrointestinales: Dificultad para tragar, gases, dispepsia: dolor antes y despues de comer, sensacion de ardor, sensacion de estomago lleno, vomitos acuoso, vomitos, sensacion de estomago vacio, digestion lenta, borborigmos (ruidos intestinales), diarrea, perdida de peso, estreñimiento.',
      opciones: OPCIONES_HAMILTON,
    },
    {
      id: 12,
      tipoRespuesta: 'radio',
      texto: 'Síntomas genitourinarios:   Miccion frecuente, miccion urgente, amenorrea, menorragia, aparicion de la frigidez, eyaculacion precoz, ausencia de erección, impotencia.',
      opciones: OPCIONES_HAMILTON,
    },
    {
      id: 13,
      tipoRespuesta: 'radio',
      texto: 'Síntomas autónomos: Boca seca, rubor, palidez, tendencia a sudar, vertigos, cefaleas de tension, piloerección (pelos de punta).',
      opciones: OPCIONES_HAMILTON,
    },
    {
      id: 14,
      tipoRespuesta: 'radio',
      responde: 'psicologo',
      texto:
        'Comportamiento en la entrevista (general y fisiológico). Tenso, no relajado, agitacion nerviosa: manos, dedos cogidos, apretados, tics, errollar un pañuelo; inquietud; paserase de un lado a otro, temblor en la mano, ceño fruncido, cara tirante, aumento del tono muscular, suspiro, palidez facial. Tragar saliva, eructar, taquicardia de reposo, frecuencia respiratoria poor encima de 20 res/min, sacudidas energicas de tendones, temblor, pupilas diltadas, exofftalmos (proyeccion anormal del globo del ojo), sudor, tics en los parpados.',
      opciones: OPCIONES_HAMILTON,
    },
  ],
};
