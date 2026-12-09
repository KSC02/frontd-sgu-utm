import { OpcionRespuesta, PreguntaTest, SubescalaTest, TestPsicologico } from '../../interfaces/test.interface';

// Cada ítem se contesta en una sola pregunta: Falso vale 0 y Verdadero vale 1, 2 o 3 según la intensidad
const OPCIONES_SALAMANCA: OpcionRespuesta[] = [
  { id: 0, texto: 'Falso', valor: 0 },
  { id: 1, texto: 'Verdadero, a veces', valor: 1 },
  { id: 2, texto: 'Verdadero, con frecuencia', valor: 2 },
  { id: 3, texto: 'Verdadero, siempre', valor: 3 },
];

// Textos de los 22 ítems, en el orden del cuestionario
const TEXTOS_ITEMS = [
  'Más vale no confiar en los demás',
  'Me gustaría dar a la gente su merecido',
  'Prefiero realizar actividades que pueda hacer yo solo',
  'Prefiero estar conmigo mismo',
  '¿Piensa la gente que es usted raro, excéntrico...?',
  '¿Cree que está más en contacto con lo paranormal que la mayoría de la gente?',
  'Soy demasiado emocional',
  'Cuido mucho mi apariencia',
  'Hago cosas que están fuera de la ley',
  'Tengo poco respeto por los derechos de los demás',
  'Creo que soy especial y merezco que me lo reconozcan',
  '¿Cree que la gente le envidia por su valía?',
  '¿Sus emociones son como una montaña rusa?',
  '¿Es usted impulsivo?',
  '¿Se pregunta con frecuencia cuál es su papel en la vida?',
  '¿Se siente aburrido y vacío con facilidad?',
  '¿Le considera la gente demasiado perfeccionista, obstinado, rígido...?',
  'Soy detallista, minucioso y demasiado trabajador',
  'Necesito sentirme cuidado y protegido por los demás',
  'Me cuesta tomar decisiones por mí mismo',
  'Soy nervioso',
  'Tengo mucho miedo a hacer el ridículo',
];

// Las 11 subescalas del cuestionario, dos ítems cada una; la letra es el grupo (A, B o C) del DSM-IV TR
// Los colores se agrupan por tono: azules para el grupo A, naranjas para el B y verdes para el C
const SUBESCALAS: SubescalaTest[] = [
  { id: 'par', nombre: 'A · Paranoide (PAR)', color: '#1d4ed8', preguntas: [1, 2] },
  { id: 'esq', nombre: 'A · Esquizoide (ESQ)', color: '#2563eb', preguntas: [3, 4] },
  { id: 'eqt', nombre: 'A · Esquizotípico (EQT)', color: '#3b82f6', preguntas: [5, 6] },
  { id: 'hist', nombre: 'B · Histriónico (HIST)', color: '#9a3412', preguntas: [7, 8] },
  { id: 'ant', nombre: 'B · Antisocial (ANT)', color: '#c2410c', preguntas: [9, 10] },
  { id: 'nar', nombre: 'B · Narcisista (NAR)', color: '#ea580c', preguntas: [11, 12] },
  { id: 'ieimp', nombre: 'B · Inestabilidad emocional, impulsivo (IE IMP)', color: '#b45309', preguntas: [13, 14] },
  { id: 'ielim', nombre: 'B · Inestabilidad emocional, límite (IE LIM)', color: '#d97706', preguntas: [15, 16] },
  { id: 'anan', nombre: 'C · Anancástico (ANAN)', color: '#166534', preguntas: [17, 18] },
  { id: 'dep', nombre: 'C · Dependiente (DEP)', color: '#15803d', preguntas: [19, 20] },
  { id: 'ans', nombre: 'C · Ansioso (ANS)', color: '#0f766e', preguntas: [21, 22] },
];

const preguntas: PreguntaTest[] = TEXTOS_ITEMS.map((texto, i) => ({
  id: i + 1,
  tipoRespuesta: 'radio',
  texto,
  opciones: OPCIONES_SALAMANCA,
  disposicion: 'horizontal',
}));

export const SALAMANCA: TestPsicologico = {
  id: 'salamanca',
  nombre: 'Cuestionario Salamanca de Trastornos de la Personalidad',
  descripcion:
    'Cribado orientativo de rasgos de personalidad en 11 áreas (Pérez Urdániz, Rubio Larrosa y Gómez Gazol). No es un diagnóstico.',
  instrucciones:
    'Conteste según su manera de ser habitual y no según cómo se encuentre en un momento dado. En cada frase elija Falso o Verdadero y, si es verdadero, indique con qué frecuencia: a veces, con frecuencia o siempre.',
  // El documento no indica la duración, es un estimado por ser un cuestionario de 22 ítems
  duracion: '5 - 10 minutos',
  totalPreguntas: 22,
  orientativo: true,

  subescalas: SUBESCALAS,

  // Texto de cómo se califica (se muestra en el reporte)
  comoSeCalifica:
    'Son 22 ítems. Falso vale 0 y Verdadero vale 1 (a veces), 2 (con frecuencia) o 3 (siempre). Cada subescala suma los puntos de sus dos ítems y va de 0 a 6. Las subescalas siguen el DSM-IV TR (grupo A: paranoide, esquizoide, esquizotípico; grupo B: histriónico, antisocial, narcisista y, según la CIE-10, inestabilidad emocional subtipo impulsivo y subtipo límite; grupo C: anancástico, dependiente y ansioso). Se considera que una subescala está en o sobre el punto de corte cuando alcanza 2 puntos. Es un cribado: el puntaje total cuenta cuántas de las 11 subescalas llegan al punto de corte y no equivale a un diagnóstico.',

  preguntas,
};