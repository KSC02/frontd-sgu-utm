import type { CellHookData, RowInput } from 'jspdf-autotable';
import { ResultadoCalculo } from '../interfaces/resultado.interface';
import { PreguntaTest, TestPsicologico } from '../interfaces/test.interface';
import { Evaluacion } from '../services/evaluaciones.service';
import { indiceOpcionElegida, textoRespuesta } from './respuestas-vista';

// Este util es solo para los tests psicológicos, el generador de los demás reportes no se toca

export interface DatosPdfTest {
  test: TestPsicologico;
  evaluacion: Evaluacion;
  resultado: ResultadoCalculo;
  pacienteNombre: string;
  pacienteCedula: string;
}

export interface OpcionesPdfTest {
  logoUrl?: string;
  lineasEncabezado?: string[];
  colorEncabezadoTabla?: string;
}

type RGB = [number, number, number];

// Una pregunta contestada, lista para dibujarse en el PDF
interface FilaDatos {
  pregunta: PreguntaTest;
  respuesta: string;
  // Posición de la opción elegida en preguntas de opción única, -1 en las demás
  indice: number;
  color: string | null;
}

// El PDF se arma con bloques: un título de sección, una matriz de opciones o una lista de respuestas
type Bloque =
  | { tipo: 'titulo'; texto: string }
  | { tipo: 'matriz'; opciones: string[]; filas: FilaDatos[] }
  | { tipo: 'lista'; filas: FilaDatos[] };

// ── Medidas y colores ──

const MARGEN = 14;
const MARGEN_INFERIOR = 16;
const COLOR_TEXTO: RGB = [31, 41, 55];
const COLOR_SUAVE: RGB = [107, 114, 128];
const COLOR_ALERTA_FONDO: RGB = [254, 242, 242];
const COLOR_ALERTA_BORDE: RGB = [252, 165, 165];
const COLOR_ALERTA_TEXTO: RGB = [153, 27, 27];

const LINEAS_ENCABEZADO = [
  'UNIVERSIDAD TÉCNICA DE MANABÍ',
  'UNIDAD DE BIENESTAR ESTUDIANTIL',
  'RESULTADO DE EVALUACIÓN PSICOLÓGICA',
];

// Una matriz de opciones solo es legible con pocas columnas y textos cortos
const MAXIMO_OPCIONES_MATRIZ = 5;
const MAXIMO_LARGO_OPCION_MATRIZ = 28;
const MINIMO_FILAS_MATRIZ = 3;

const hexARgb = (hex: string): RGB => {
  const limpio = hex.replace('#', '');
  const entero = parseInt(limpio.length === 3 ? limpio.replace(/./g, '$&$&') : limpio, 16);
  return [(entero >> 16) & 255, (entero >> 8) & 255, entero & 255];
};

// Mezcla un color con blanco para usarlo como fondo suave
const aclarar = (rgb: RGB, factor: number): RGB =>
  rgb.map((canal) => Math.round(canal + (255 - canal) * factor)) as RGB;

// Primera letra en mayúscula para mostrar sexo y grupo de edad
const etiquetaDato = (valor: string): string => valor.charAt(0).toUpperCase() + valor.slice(1);

const formatearFecha = (iso?: string): string => {
  if (!iso) return '-';
  const [anio, mes, dia] = iso.split('T')[0].split('-');
  return `${dia}/${mes}/${anio}`;
};

// Descarga el logo y lo devuelve como imagen embebible; si falla, el PDF sale sin logo
const cargarLogo = async (url?: string): Promise<{ dataUrl: string; formato: 'PNG' | 'JPEG' } | null> => {
  if (!url) return null;

  try {
    const respuesta = await fetch(url);
    if (!respuesta.ok) return null;

    const blob = await respuesta.blob();
    const formato = blob.type === 'image/png' ? 'PNG' : blob.type === 'image/jpeg' ? 'JPEG' : null;
    if (!formato) return null;

    const dataUrl = await new Promise<string | null>((resolver) => {
      const lector = new FileReader();
      lector.onload = () => resolver(String(lector.result));
      lector.onerror = () => resolver(null);
      lector.readAsDataURL(blob);
    });

    return dataUrl ? { dataUrl, formato } : null;
  } catch {
    return null;
  }
};

// ── Armado de bloques, el formato se adapta a la estructura de cada test ──

const colorDe = (test: TestPsicologico, preguntaId: number): string | null =>
  test.subescalas?.find((s) => s.preguntas.includes(preguntaId))?.color ?? null;

// Preguntas que comparten opciones se agrupan: así Hamilton sale como una matriz y Beck como una lista
const firmaDe = (pregunta: PreguntaTest): string =>
  pregunta.tipoRespuesta === 'radio'
    ? `radio|${(pregunta.opciones ?? []).map((o) => o.texto).join('|')}`
    : `unica|${pregunta.id}`;

const esMatriz = (grupo: FilaDatos[]): boolean => {
  const opciones = grupo[0].pregunta.opciones ?? [];
  const largo = Math.max(0, ...opciones.map((o) => o.texto.length));

  return (
    grupo[0].pregunta.tipoRespuesta === 'radio' &&
    grupo.length >= MINIMO_FILAS_MATRIZ &&
    opciones.length >= 2 &&
    opciones.length <= MAXIMO_OPCIONES_MATRIZ &&
    largo <= MAXIMO_LARGO_OPCION_MATRIZ
  );
};

const armarBloques = (test: TestPsicologico, evaluacion: Evaluacion): Bloque[] => {
  // Solo las preguntas que tienen respuesta, en el orden del test (lo omitido por un cierre no aparece)
  const filas: FilaDatos[] = test.preguntas.flatMap((pregunta) => {
    const respuesta = textoRespuesta(evaluacion, pregunta);
    if (respuesta === null) return [];

    const indice = pregunta.tipoRespuesta === 'radio' ? indiceOpcionElegida(evaluacion, pregunta) : -1;
    return [{ pregunta, respuesta, indice, color: colorDe(test, pregunta.id) }];
  });

  const bloques: Bloque[] = [];
  let grupo: FilaDatos[] = [];
  let firma = '';
  let titulo: string | undefined;

  // Cierra el grupo actual: una matriz si es legible y, si no, se suma a la lista anterior
  const cerrarGrupo = (): void => {
    if (grupo.length === 0) return;

    if (esMatriz(grupo)) {
      bloques.push({ tipo: 'matriz', opciones: (grupo[0].pregunta.opciones ?? []).map((o) => o.texto), filas: grupo });
    } else {
      const ultimo = bloques[bloques.length - 1];
      if (ultimo?.tipo === 'lista') ultimo.filas.push(...grupo);
      else bloques.push({ tipo: 'lista', filas: [...grupo] });
    }

    grupo = [];
  };

  for (const fila of filas) {
    // Si el test tiene secciones, cada una abre con su título
    const seccion = test.secciones?.find((s) => fila.pregunta.id >= s.desde && fila.pregunta.id <= s.hasta);
    if (seccion && seccion.titulo !== titulo) {
      cerrarGrupo();
      bloques.push({ tipo: 'titulo', texto: seccion.titulo });
      titulo = seccion.titulo;
    }

    const firmaFila = firmaDe(fila.pregunta);
    if (firmaFila !== firma) {
      cerrarGrupo();
      firma = firmaFila;
    }
    grupo.push(fila);
  }
  cerrarGrupo();

  return bloques;
};

// Ítems que contesta el psicólogo se marcan en el texto para distinguirlos
const textoItem = (fila: FilaDatos): string =>
  fila.pregunta.responde === 'psicologo' ? `${fila.pregunta.texto} (ítem del psicólogo)` : fila.pregunta.texto;

// ── Generador ──

export async function generarPdfTest(datos: DatosPdfTest, opciones: OpcionesPdfTest = {}): Promise<Blob> {
  const { test, evaluacion, resultado } = datos;

  // Las librerías se cargan al generar, así no pesan en el resto de la aplicación
  const [{ jsPDF }, { default: autoTable }, logo] = await Promise.all([
    import('jspdf'),
    import('jspdf-autotable'),
    cargarLogo(opciones.logoUrl),
  ]);

  const doc = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
  const anchoPagina = doc.internal.pageSize.getWidth();
  const altoPagina = doc.internal.pageSize.getHeight();
  const anchoUtil = anchoPagina - MARGEN * 2;
  const colorEncabezado = hexARgb(opciones.colorEncabezadoTabla ?? '#CED7F6');

  // Posición vertical actual en la página
  let y = MARGEN;

  // Pasa a una página nueva si lo que sigue no cabe
  const asegurarEspacio = (alto: number): void => {
    if (y + alto > altoPagina - MARGEN_INFERIOR) {
      doc.addPage();
      y = MARGEN;
    }
  };

  // Dibuja una tabla y deja y justo debajo de ella
  const tabla = (config: Parameters<typeof autoTable>[1]): void => {
    autoTable(doc, {
      margin: { top: MARGEN, left: MARGEN, right: MARGEN, bottom: MARGEN_INFERIOR },
      startY: y,
      styles: { font: 'helvetica', fontSize: 8, cellPadding: 1.6, textColor: COLOR_TEXTO, lineColor: [209, 213, 219], lineWidth: 0.1 },
      headStyles: { fillColor: colorEncabezado, textColor: COLOR_TEXTO, fontStyle: 'bold', halign: 'center' },
      showHead: 'everyPage',
      ...config,
    });

    const final = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? y;
    y = final + 6;
  };

  // Párrafo con saltos de línea y de página automáticos
  const parrafo = (texto: string, tamano = 9, estilo: 'normal' | 'bold' | 'italic' = 'normal', color: RGB = COLOR_TEXTO): void => {
    doc.setFont('helvetica', estilo);
    doc.setFontSize(tamano);
    doc.setTextColor(...color);

    const alto = tamano * 0.42;
    for (const linea of doc.splitTextToSize(texto, anchoUtil) as string[]) {
      asegurarEspacio(alto);
      doc.text(linea, MARGEN, y + alto * 0.8);
      y += alto;
    }
    y += 2;
  };

  // Título de sección con una barra de color a la izquierda
  const tituloSeccion = (texto: string): void => {
    asegurarEspacio(18);
    doc.setFillColor(...colorEncabezado);
    doc.rect(MARGEN, y, 1.6, 5, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(...COLOR_TEXTO);
    doc.text(texto, MARGEN + 4, y + 3.8);
    y += 8;
  };

  // ── Encabezado institucional ──

  let xTexto = anchoPagina / 2;
  if (logo) {
    const propiedades = doc.getImageProperties(logo.dataUrl);
    const alto = 18;
    const ancho = (alto * propiedades.width) / propiedades.height;
    doc.addImage(logo.dataUrl, logo.formato, MARGEN, y, ancho, alto);
    xTexto = MARGEN + ancho + (anchoPagina - MARGEN * 2 - ancho) / 2;
  }

  doc.setTextColor(...COLOR_TEXTO);
  const lineas = opciones.lineasEncabezado ?? LINEAS_ENCABEZADO;
  lineas.forEach((linea, i) => {
    doc.setFont('helvetica', i === lineas.length - 1 ? 'bold' : 'normal');
    doc.setFontSize(i === lineas.length - 1 ? 12 : 9);
    doc.text(linea, xTexto, y + 5 + i * 5.5, { align: 'center' });
  });

  y += 22;
  doc.setDrawColor(...colorEncabezado);
  doc.setLineWidth(0.6);
  doc.line(MARGEN, y, anchoPagina - MARGEN, y);
  y += 5;

  // ── Datos de la evaluación ──

  tabla({
    theme: 'plain',
    body: [
      ['Estudiante', datos.pacienteNombre, 'Cédula', datos.pacienteCedula],
      ['Test', test.nombre, 'Fecha de aplicación', formatearFecha(evaluacion.fechaEntrega)],
      ['Revisado por', evaluacion.revisadoPor ?? '-', 'Fecha de revisión', formatearFecha(evaluacion.fechaCompletado)],
      // Los tests con normas muestran con qué sexo y grupo de edad se interpretaron
      ...(evaluacion.datos
        ? [['Sexo', etiquetaDato(evaluacion.datos.genero), 'Grupo de edad', etiquetaDato(evaluacion.datos.grupo)]]
        : []),
    ],
    styles: { fontSize: 8.5, cellPadding: 1.2, textColor: COLOR_TEXTO },
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 26 },
      1: { cellWidth: 'auto' },
      2: { fontStyle: 'bold', cellWidth: 34 },
      3: { cellWidth: 36 },
    },
  });

  // ── Alerta de riesgo, solo si el test la define y el resultado la activa ──

  if (resultado.alertaRiesgo) {
    const mensaje = `ALERTA: ${resultado.mensajeAlerta ?? 'la puntuación indica riesgo según el protocolo de la escala. Revisar de inmediato con el estudiante.'}`;
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9);
    const textoAlerta = doc.splitTextToSize(mensaje, anchoUtil - 8) as string[];
    const alto = textoAlerta.length * 4 + 6;

    asegurarEspacio(alto + 4);
    doc.setFillColor(...COLOR_ALERTA_FONDO);
    doc.setDrawColor(...COLOR_ALERTA_BORDE);
    doc.setLineWidth(0.4);
    doc.roundedRect(MARGEN, y, anchoUtil, alto, 1.5, 1.5, 'FD');
    doc.setTextColor(...COLOR_ALERTA_TEXTO);
    doc.text(textoAlerta, MARGEN + 4, y + 5.5);
    y += alto + 5;
  }

  // ── Resultado ──

  tituloSeccion('Resultado');

  const subescalas = (test.subescalas ?? []).map((s) => ({
    nombre: s.nombre,
    color: s.color,
    puntos: resultado.subpuntajes?.[s.id] ?? 0,
    nivel: resultado.nivelesSubescala?.[s.id] ?? '',
  }));
  const hayNiveles = !!resultado.nivel || subescalas.some((s) => s.nivel !== '');

  // Una fila por subescala y al final la del total, que va en negrita
  const negrita = { fontStyle: 'bold' } as const;
  const filasResultado: RowInput[] = [
    ...subescalas.map((s): RowInput => [s.nombre, String(s.puntos), ...(hayNiveles ? [s.nivel] : [])]),
    [
      { content: 'Puntuación total', styles: negrita },
      { content: String(resultado.total), styles: negrita },
      ...(hayNiveles ? [{ content: resultado.nivel ?? '', styles: negrita }] : []),
    ],
  ];

  tabla({
    head: [[subescalas.length > 0 ? 'Subescala' : 'Resultado', 'Puntaje', ...(hayNiveles ? ['Nivel'] : [])]],
    body: filasResultado,
    columnStyles: { 1: { halign: 'center', cellWidth: 22 } },
    // La celda del nombre de cada subescala lleva el color que se usa en los ítems
    didParseCell: (data: CellHookData) => {
      if (data.section === 'body' && data.column.index === 0 && data.row.index < subescalas.length) {
        data.cell.styles.fillColor = hexARgb(subescalas[data.row.index].color);
        data.cell.styles.textColor = [255, 255, 255];
        data.cell.styles.fontStyle = 'bold';
      }
    },
  });

  // Criterios uno por uno, solo en tests que los definen (ej. EGEP)
  if (resultado.criterios?.length) {
    tabla({
      head: [['Criterio', 'Resultado', 'Detalle']],
      body: resultado.criterios.map((c) => [
        c.nombre,
        c.cumple === null ? 'Sin información' : c.cumple ? 'Sí' : 'No',
        c.detalle ?? '',
      ]),
      columnStyles: { 1: { halign: 'center', cellWidth: 26 } },
    });
  }

  if (resultado.especificaciones?.length) {
    parrafo(`Especificaciones: ${resultado.especificaciones.join(' · ')}`, 9, 'bold');
  }
  if (resultado.interpretacion) parrafo(resultado.interpretacion, 9);
  if (resultado.recomendacion) parrafo(resultado.recomendacion, 8, 'italic', COLOR_SUAVE);

  // ── Respuestas, cada bloque sale como matriz o como lista según la estructura del test ──

  tituloSeccion('Respuestas');

  // Leyenda de colores de las subescalas
  if (subescalas.length > 0) {
    asegurarEspacio(8);
    let x = MARGEN;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    for (const s of subescalas) {
      const ancho = 4 + doc.getTextWidth(s.nombre) + 6;

      // Si el siguiente nombre no cabe en la línea, se baja a la siguiente
      if (x + ancho > anchoPagina - MARGEN && x > MARGEN) {
        x = MARGEN;
        y += 5;
      }

      doc.setFillColor(...hexARgb(s.color));
      doc.circle(x + 1.2, y + 1.2, 1.2, 'F');
      doc.setTextColor(...COLOR_SUAVE);
      doc.text(s.nombre, x + 4, y + 2);
      x += ancho;
    }
    y += 7;
  }

  for (const bloque of armarBloques(test, evaluacion)) {
    if (bloque.tipo === 'titulo') {
      asegurarEspacio(16);
      parrafo(bloque.texto, 9.5, 'bold');
      continue;
    }

    if (bloque.tipo === 'matriz') {
      const n = bloque.opciones.length;

      // Cada columna de opción mide lo que necesita su palabra más larga, para que el encabezado no corte palabras
      let anchosOpcion = bloque.opciones.map((texto) => {
        const palabraLarga = Math.max(...texto.split(/[\s/]+/).map((palabra) => palabra.length));
        return Math.min(22, Math.max(13, Math.round(palabraLarga * 1.35 + 3.5)));
      });

      // Si las columnas dejan muy poco espacio al ítem, se reducen en proporción
      const espacioMaximo = anchoUtil - 10 - 14 - 62;
      const suma = anchosOpcion.reduce((a, b) => a + b, 0);
      if (suma > espacioMaximo) anchosOpcion = anchosOpcion.map((a) => (a * espacioMaximo) / suma);

      tabla({
        head: [['N°', 'Ítem', ...bloque.opciones, 'Valor']],
        body: bloque.filas.map((f) => [
          String(f.pregunta.id),
          textoItem(f),
          ...bloque.opciones.map((_, i) => (i === f.indice ? 'X' : '')),
          String(evaluacion.respuestas[f.pregunta.id] ?? ''),
        ]),
        styles: { fontSize: 8, cellPadding: 1.4, textColor: COLOR_TEXTO, lineColor: [209, 213, 219], lineWidth: 0.1 },
        headStyles: { fillColor: colorEncabezado, textColor: COLOR_TEXTO, fontStyle: 'bold', halign: 'center', fontSize: 6.5 },
        columnStyles: {
          0: { halign: 'center', cellWidth: 10 },
          ...Object.fromEntries(bloque.opciones.map((_, i) => [i + 2, { halign: 'center', cellWidth: anchosOpcion[i] }])),
          [n + 2]: { halign: 'center', cellWidth: 14 },
        },
        didParseCell: (data: CellHookData) => {
          if (data.section !== 'body') return;
          const fila = bloque.filas[data.row.index];

          // El número del ítem lleva un tono de su subescala
          if (data.column.index === 0 && fila.color) {
            data.cell.styles.fillColor = aclarar(hexARgb(fila.color), 0.78);
            data.cell.styles.fontStyle = 'bold';
          }
          // La opción elegida se marca con fondo y X
          if (data.column.index >= 2 && data.column.index < n + 2 && data.cell.raw === 'X') {
            data.cell.styles.fillColor = aclarar(colorEncabezado, 0.4);
            data.cell.styles.fontStyle = 'bold';
          }
        },
      });
      continue;
    }

    // Lista: el ítem y lo que contestó, para preguntas con opciones distintas, casillas o texto
    tabla({
      head: [['N°', 'Ítem', 'Respuesta']],
      body: bloque.filas.map((f) => [String(f.pregunta.id), textoItem(f), f.respuesta]),
      columnStyles: {
        0: { halign: 'center', cellWidth: 10 },
        2: { cellWidth: 62, fontStyle: 'bold' },
      },
      didParseCell: (data: CellHookData) => {
        if (data.section !== 'body') return;
        const fila = bloque.filas[data.row.index];
        if (data.column.index === 0 && fila.color) {
          data.cell.styles.fillColor = aclarar(hexARgb(fila.color), 0.78);
          data.cell.styles.fontStyle = 'bold';
        }
      },
    });
  }

  // ── Cómo se califica ──

  if (test.comoSeCalifica) {
    tituloSeccion('Cómo se califica');
    parrafo(test.comoSeCalifica, 8, 'normal', COLOR_SUAVE);
  }

  // ── Pie de cada página ──

  const paginas = doc.getNumberOfPages();
  for (let i = 1; i <= paginas; i++) {
    doc.setPage(i);
    doc.setDrawColor(209, 213, 219);
    doc.setLineWidth(0.2);
    doc.line(MARGEN, altoPagina - 11, anchoPagina - MARGEN, altoPagina - 11);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.setTextColor(...COLOR_SUAVE);
    doc.text(`${test.nombre} · Resultado orientativo, la interpretación final corresponde al psicólogo`, MARGEN, altoPagina - 7);
    doc.text(`Página ${i} de ${paginas}`, anchoPagina - MARGEN, altoPagina - 7, { align: 'right' });
  }

  return doc.output('blob');
}
