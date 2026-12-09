import jsPDF from 'jspdf';

export interface OpcionesPdfDocumento {
  tamanoHoja: 'a3' | 'a4';
  orientacion: 'portrait' | 'landscape';
  repetirEncabezadoTabla: boolean;
  lineasEncabezado: string[];
  logoUrl?: string;
  colorEncabezadoTabla?: string;
}

interface CeldaPdf {
  texto: string;
  colSpan: number;
  rowSpan: number;
  columna: number;
  fila: number;
  fondo: string;
  fondoOverride?: string; // color forzado a NIVEL DE CELDA (ej: celda-verde, celda-azul)
  negrita: boolean;
  clase: string;
  alineacion: 'left' | 'center' | 'right';
  rotado: boolean;
  alturaTotal?: number;
}

interface FilaPdf {
  celdas: CeldaPdf[];
  altura: number;
  tipo: 'encabezado' | 'seccion' | 'dato' | 'total';
  indiceOriginal: number;
  colorOverride?: string; // color forzado a NIVEL DE FILA COMPLETA (header-verde, header-azul)
}

const COLOR_AZUL_ENCABEZADO = '#CED7F6';
const COLOR_VERDE_SECCION = '#A9F5BB';
const COLOR_BLANCO = '#FFFFFF';
const COLOR_LINEA = '#555555';
const COLOR_GRIS_NEUTRO = '#F2F2F2';
const GROSOR_LINEA = 0.12;

// Celdas de texto largo: van a la izquierda y con una letra un poco mayor
const MARCADORES_CATEGORIA = ['celda-categoria', 'celda-diagnostico', 'th-categoria', 'celda-seccion'];

/* ================================================================
   REGISTRO DE ANCHOS POR REPORTE — un bloque por reporte, sin
   .includes() parcial (match exacto por nombre de clase) para que
   ninguna clase nueva pueda "pisar" el ancho de otra por accidente.
   ================================================================ */

const ANCHOS_COLUMNA: Record<string, number> = {
  // ---------- RDACAA: tabla médico responsable ----------
  'col-medico-etiqueta': 35,
  'col-medico-valor': 95,

  // ---------- RDACAA: tabla consultas ----------
  'col-numero': 18,
  'col-nombres': 78,
  'col-identificacion': 60,
  'col-usuario': 48,
  'col-sexo': 35,
  'col-edad': 28,
  'col-diagnostico-rdacaa': 105,
  'col-codigo': 42,
  'col-atencion': 62,
  'col-condicion': 52,
  'col-procedimiento': 65,

  // ---------- RDACAA: condición del diagnóstico (fila única) ----------
  'col-condicion-codigo': 14,
  'col-condicion-etiqueta': 116,

  // ---------- Diagnóstico por edad ----------
  'col-diagnostico': 180,
  'col-total': 35,
  'col-edad-rango': 25,

  // ---------- Consolidado mensual ----------
  'col-categoria': 180,
  'col-dia': 25,

  // ---------- Atenciones por médico ----------
  'col-atmedico-medico': 90,
  'col-atmedico-servicio': 70,
  'col-atmedico-numero': 40,

    // ---------- Resultado de test psicológico ----------
  'col-pregunta': 140,
  'col-respuesta': 90,
  'col-valor': 25,
  
};

const ANCHO_POR_DEFECTO = 25;

function obtenerAnchoPorClase(clase: string): number {
  const clases = clase.split(/\s+/).filter(Boolean);
  for (const nombreClase of clases) {
    if (nombreClase in ANCHOS_COLUMNA) return ANCHOS_COLUMNA[nombreClase];
  }
  return ANCHO_POR_DEFECTO;
}

// Un elemento se marca con clases (formato antiguo) o con data-pdf-role (formato nuevo); ambos cuentan igual
function obtenerMarcadores(elemento: Element): Set<string> {
  const clases = elemento.getAttribute('class') ?? '';
  const rol = elemento.getAttribute('data-pdf-role') ?? '';
  return new Set(`${clases} ${rol}`.split(/\s+/).filter(Boolean));
}

/* ================================================================
   CACHE DE LOGO — se carga una sola vez por sesión del navegador.
   ================================================================ */

const cacheLogos = new Map<string, Promise<{ dataUrl: string; formato: 'PNG' | 'JPEG' }>>();

function obtenerLogoCacheado(url: string): Promise<{ dataUrl: string; formato: 'PNG' | 'JPEG' }> {
  if (!cacheLogos.has(url)) {
    cacheLogos.set(url, cargarImagenConReintento(url));
  }
  return cacheLogos.get(url)!;
}

async function cargarImagenConReintento(url: string, intentos = 2): Promise<{ dataUrl: string; formato: 'PNG' | 'JPEG' }> {
  let ultimoError: unknown;
  for (let i = 0; i < intentos; i++) {
    try {
      return await cargarImagen(url);
    } catch (error) {
      ultimoError = error;
      console.warn(`Intento ${i + 1}/${intentos} fallido al cargar el logo:`, error);
      if (i < intentos - 1) await new Promise((r) => setTimeout(r, 300));
    }
  }
  throw ultimoError;
}

async function cargarImagen(url: string): Promise<{ dataUrl: string; formato: 'PNG' | 'JPEG' }> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`No fue posible cargar la imagen (HTTP ${response.status}): ${url}`);

  const blob = await response.blob();
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('No fue posible leer la imagen descargada.'));
    reader.readAsDataURL(blob);
  });

  const formato = dataUrl.includes('image/jpeg') || dataUrl.includes('image/jpg') ? 'JPEG' : 'PNG';
  return { dataUrl, formato };
}

/* ================================================================
   FUNCIÓN PRINCIPAL
   ================================================================ */

export async function generarPdfDocumento(elemento: HTMLElement, opciones: OpcionesPdfDocumento): Promise<Blob> {
  // Acepta el formato nuevo (data-pdf-table) y el antiguo (clase tabla-reporte)
  const tablas = Array.from(elemento.querySelectorAll('table[data-pdf-table], table.tabla-reporte')) as HTMLTableElement[];
  if (tablas.length === 0) throw new Error('No se encontró ninguna tabla del reporte (table[data-pdf-table] o table.tabla-reporte) dentro del contenedor.');

  const pdf = new jsPDF({ orientation: opciones.orientacion, unit: 'mm', format: opciones.tamanoHoja, compress: true });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margenIzquierdo = 8;
  const margenDerecho = 8;
  const margenSuperior = 8;
  const margenInferior = 7;
  const anchoDisponible = pageWidth - margenIzquierdo - margenDerecho;

  pdf.setFont('helvetica', 'normal');
  pdf.setTextColor(0, 0, 0);

  let logoData: string | null = null;
  let logoFormato: 'PNG' | 'JPEG' = 'PNG';

  if (opciones.logoUrl) {
    try {
      const resultado = await obtenerLogoCacheado(opciones.logoUrl);
      logoData = resultado.dataUrl;
      logoFormato = resultado.formato;
    } catch (error) {
      console.warn('No se pudo cargar el logo institucional:', error);
      logoData = null;
    }
  }

  const colorEncabezado = opciones.colorEncabezadoTabla ?? COLOR_GRIS_NEUTRO;

  let cursorY = dibujarEncabezadoInstitucional(pdf, opciones.lineasEncabezado, logoData, logoFormato, pageWidth, margenIzquierdo, margenSuperior);
  const limiteY = pageHeight - margenInferior;

  for (let indiceTabla = 0; indiceTabla < tablas.length; indiceTabla++) {
    const tabla = tablas[indiceTabla];

    const columnas = Array.from(tabla.querySelectorAll('colgroup col'));
    let pesosColumnas: number[] = [];

    if (columnas.length > 0) {
      // El ancho sale de la clase (formato antiguo) o de data-pdf-column (formato nuevo)
      pesosColumnas = columnas.map((col) =>
        obtenerAnchoPorClase(`${col.getAttribute('class') ?? ''} ${col.getAttribute('data-pdf-column') ?? ''}`),
      );
    } else {
      const numeroColumnas = obtenerNumeroColumnas(tabla);
      pesosColumnas = Array.from({ length: numeroColumnas }, (_, i) => (i === 0 ? 180 : 25));
    }

    const cantidadColumnasNecesarias = obtenerNumeroColumnas(tabla);
    while (pesosColumnas.length < cantidadColumnasNecesarias) pesosColumnas.push(25);
    pesosColumnas = pesosColumnas.slice(0, cantidadColumnasNecesarias);

    const sumaPesos = pesosColumnas.reduce((a, b) => a + b, 0);
    const anchosColumnas = pesosColumnas.map((peso) => (peso / sumaPesos) * anchoDisponible);

    const filas = extraerFilas(tabla);
    if (filas.length === 0) continue;

    calcularAlturasDeCeldasConRowspan(filas);

    const filasEncabezado = filas.filter((fila) => fila.tipo === 'encabezado');
    let indiceFila = 0;
    let debeRepetirEncabezado = true;

    while (indiceFila < filas.length) {
      if (debeRepetirEncabezado && opciones.repetirEncabezadoTabla && filasEncabezado.length > 0) {
        for (const filaEncabezado of filasEncabezado) {
          const alturaGrupo = filaEncabezado.celdas.reduce((max, celda) => Math.max(max, celda.alturaTotal ?? 0), filaEncabezado.altura);

          if (cursorY + alturaGrupo > limiteY) {
            pdf.addPage();
            cursorY = dibujarEncabezadoInstitucional(pdf, opciones.lineasEncabezado, logoData, logoFormato, pageWidth, margenIzquierdo, margenSuperior);
          }

          dibujarFila(pdf, filaEncabezado, cursorY, margenIzquierdo, anchosColumnas, filaEncabezado.colorOverride ?? colorEncabezado, COLOR_LINEA);
          cursorY += filaEncabezado.altura;
        }
        debeRepetirEncabezado = false;
      }

      let saltoDePagina = false;

      while (indiceFila < filas.length) {
        const fila = filas[indiceFila];
        if (fila.tipo === 'encabezado') {
          indiceFila++;
          continue;
        }

        const alturaGrupo = fila.celdas.reduce((max, celda) => Math.max(max, celda.alturaTotal ?? 0), fila.altura);
        if (cursorY + alturaGrupo > limiteY) {
          saltoDePagina = true;
          break;
        }

        let colorFondo = COLOR_BLANCO;
        if (fila.tipo === 'seccion' || fila.tipo === 'total') colorFondo = COLOR_VERDE_SECCION;
        if (fila.colorOverride) colorFondo = fila.colorOverride;

        dibujarFila(pdf, fila, cursorY, margenIzquierdo, anchosColumnas, colorFondo, COLOR_LINEA);
        cursorY += fila.altura;
        indiceFila++;
      }

      if (indiceFila < filas.length && saltoDePagina) {
        pdf.addPage();
        cursorY = dibujarEncabezadoInstitucional(pdf, opciones.lineasEncabezado, logoData, logoFormato, pageWidth, margenIzquierdo, margenSuperior);
        debeRepetirEncabezado = true;
      }
    }

    cursorY += 3;

    if (indiceTabla < tablas.length - 1 && cursorY + 12 > limiteY) {
      pdf.addPage();
      cursorY = dibujarEncabezadoInstitucional(pdf, opciones.lineasEncabezado, logoData, logoFormato, pageWidth, margenIzquierdo, margenSuperior);
    }
  }

  return pdf.output('blob');
}

function calcularAlturasDeCeldasConRowspan(filas: FilaPdf[]): void {
  for (let i = 0; i < filas.length; i++) {
    for (const celda of filas[i].celdas) {
      if (celda.rowSpan > 1) {
        let suma = 0;
        for (let j = 0; j < celda.rowSpan && i + j < filas.length; j++) suma += filas[i + j].altura;
        celda.alturaTotal = suma;
      }
    }
  }
}

function extraerFilas(tabla: HTMLTableElement): FilaPdf[] {
  const filasHtml = Array.from(tabla.querySelectorAll('thead tr, tbody tr')) as HTMLTableRowElement[];
  const ocupadas: number[][] = [];
  const resultado: FilaPdf[] = [];

  filasHtml.forEach((filaHtml, indiceFila) => {
    const clases = obtenerMarcadores(filaHtml);
    let tipo: 'encabezado' | 'seccion' | 'dato' | 'total';

    if (filaHtml.parentElement?.tagName.toLowerCase() === 'thead') tipo = 'encabezado';
    else if (clases.has('fila-seccion')) tipo = 'seccion';
    else if (clases.has('fila-totales')) tipo = 'total';
    else tipo = 'dato';

    let colorOverride: string | undefined;
    if (clases.has('header-verde')) colorOverride = COLOR_VERDE_SECCION;
    else if (clases.has('header-azul')) colorOverride = COLOR_AZUL_ENCABEZADO;

    const celdasHtml = Array.from(filaHtml.children).filter(
      (el) => el.tagName.toLowerCase() === 'td' || el.tagName.toLowerCase() === 'th',
    ) as HTMLElement[];

    const celdas: CeldaPdf[] = [];
    let columnaActual = 0;

    for (const celdaHtml of celdasHtml) {
      while (estaColumnaOcupada(ocupadas, indiceFila, columnaActual)) columnaActual++;

      const colSpan = Math.max(1, Number(celdaHtml.getAttribute('colspan') ?? '1'));
      const rowSpan = Math.max(1, Number(celdaHtml.getAttribute('rowspan') ?? '1'));

      for (let fila = indiceFila; fila < indiceFila + rowSpan; fila++) {
        if (!ocupadas[fila]) ocupadas[fila] = [];
        for (let columna = columnaActual; columna < columnaActual + colSpan; columna++) ocupadas[fila][columna] = 1;
      }

      const marcadoresCelda = obtenerMarcadores(celdaHtml);

      const texto = obtenerTextoCelda(celdaHtml);
      const negrita = tipo === 'encabezado' || tipo === 'seccion' || tipo === 'total' || marcadoresCelda.has('celda-total');
      const alineacion = obtenerAlineacion(celdaHtml, marcadoresCelda);
      const rotado = marcadoresCelda.has('texto-vertical');

      let fondo = COLOR_BLANCO;
      if (tipo === 'encabezado') fondo = COLOR_AZUL_ENCABEZADO;
      if (tipo === 'seccion' || tipo === 'total') fondo = COLOR_VERDE_SECCION;
      if (marcadoresCelda.has('fondo-azul')) fondo = COLOR_AZUL_ENCABEZADO;
      if (marcadoresCelda.has('fondo-verde')) fondo = COLOR_VERDE_SECCION;

      // Override a nivel de CELDA (para filas con mezcla de colores,
      // ej. DIAGNÓSTICO/SEXO/TOTAL celeste + rangos etarios verde en la misma fila).
      let fondoOverride: string | undefined;
      if (marcadoresCelda.has('celda-verde')) fondoOverride = COLOR_VERDE_SECCION;
      else if (marcadoresCelda.has('celda-azul')) fondoOverride = COLOR_AZUL_ENCABEZADO;

      celdas.push({
        texto, colSpan, rowSpan, columna: columnaActual, fila: indiceFila,
        fondo, fondoOverride, negrita, clase: Array.from(marcadoresCelda).join(' '), alineacion, rotado,
      });

      columnaActual += colSpan;
    }

    let altura = 4;
    if (tipo === 'encabezado') altura = indiceFila === 0 ? 6 : 5;
    else if (tipo === 'seccion') altura = 5;
    else if (tipo === 'total') altura = 4.5;
    else altura = 4;

    resultado.push({ celdas, altura, tipo, indiceOriginal: indiceFila, colorOverride });
  });

  return resultado;
}

function estaColumnaOcupada(ocupadas: number[][], fila: number, columna: number): boolean {
  return ocupadas[fila]?.[columna] === 1;
}

function obtenerTextoCelda(celda: HTMLElement): string {
  const texto = celda.innerText ?? celda.textContent ?? '';
  return texto.replace(/\s+/g, ' ').trim();
}

// Si el CSS fija izquierda o derecha se respeta; sin CSS, las celdas de texto largo van a la izquierda
function obtenerAlineacion(celda: HTMLElement, marcadores: Set<string>): 'left' | 'center' | 'right' {
  const alineacion = window.getComputedStyle(celda).textAlign;
  if (alineacion === 'left' || alineacion === 'right') return alineacion;
  return MARCADORES_CATEGORIA.some((marcador) => marcadores.has(marcador)) ? 'left' : 'center';
}

function dibujarFila(
  pdf: jsPDF, fila: FilaPdf, y: number, xInicial: number, anchosColumnas: number[],
  colorFondo: string, colorLinea: string,
): void {
  fila.celdas.forEach((celda) => {
    const columnaInicial = celda.columna;
    const span = Math.max(1, celda.colSpan);

    let anchoCelda = 0;
    for (let i = 0; i < span; i++) anchoCelda += anchosColumnas[columnaInicial + i] ?? 0;

    const x = xInicial + anchosColumnas.slice(0, columnaInicial).reduce((a, b) => a + b, 0);
    const alturaCelda = celda.alturaTotal ?? fila.altura;

    const fondo = celda.fondoOverride ?? colorFondo ?? celda.fondo ?? COLOR_BLANCO;
    const rgbFondo = hexToRgb(fondo);
    pdf.setFillColor(rgbFondo.r, rgbFondo.g, rgbFondo.b);
    pdf.rect(x, y, anchoCelda, alturaCelda, 'F');

    const rgbLinea = hexToRgb(colorLinea);
    pdf.setDrawColor(rgbLinea.r, rgbLinea.g, rgbLinea.b);
    pdf.setLineWidth(GROSOR_LINEA);
    pdf.rect(x, y, anchoCelda, alturaCelda, 'S');

    const texto = celda.texto;
    if (!texto) return;

    const esCategoria = MARCADORES_CATEGORIA.some((marcador) => celda.clase.includes(marcador));

    let fontSize = 6.1;
    if (fila.tipo === 'encabezado') fontSize = celda.rotado ? 5.6 : 6;
    else if (esCategoria) fontSize = 6.4;
    else fontSize = 6.1;

    if (celda.clase.includes('fila-titulo')) fontSize = 7;

    pdf.setFont('helvetica', celda.negrita ? 'bold' : 'normal');
    pdf.setFontSize(fontSize);
    pdf.setTextColor(0, 0, 0);

    if (celda.rotado) {
      const paddingVertical = 1;
      const alturaParaTexto = Math.max(1, alturaCelda - paddingVertical * 2);
      const lineas = pdf.splitTextToSize(texto, alturaParaTexto);
      const grosorLinea = fontSize * 0.3528 * 1.15;
      const anchoBloque = lineas.length * grosorLinea;

      let cursorX = x + anchoCelda / 2 + anchoBloque / 2 - grosorLinea / 2;
      const anclaY = y + alturaCelda - paddingVertical;

      lineas.forEach((linea: string) => {
        pdf.text(linea, cursorX, anclaY, { angle: 90, align: 'left' });
        cursorX -= grosorLinea;
      });
      return;
    }

    const paddingX = esCategoria ? 1.2 : 0.8;
    const anchoTexto = Math.max(1, anchoCelda - paddingX * 2);
    const lineas = pdf.splitTextToSize(texto, anchoTexto);
    const lineHeight = fontSize * 0.3528 * 0.9;
    const altoTexto = lineas.length * lineHeight;

    let textoY = y + (alturaCelda - altoTexto) / 2 + lineHeight * 0.78;
    let textoX = x + anchoCelda / 2;
    let align: 'left' | 'center' | 'right' = 'center';

    if (celda.alineacion === 'left') { align = 'left'; textoX = x + paddingX; }
    if (celda.alineacion === 'right') { align = 'right'; textoX = x + anchoCelda - paddingX; }

    lineas.forEach((linea: string) => {
      pdf.text(linea, textoX, textoY, { align });
      textoY += lineHeight;
    });
  });
}

function dibujarEncabezadoInstitucional(
  pdf: jsPDF, lineas: string[], logoData: string | null, logoFormato: 'PNG' | 'JPEG',
  pageWidth: number, margenIzquierdo: number, margenSuperior: number,
): number {
  const alto = 25;

  if (logoData) {
    try {
      pdf.addImage(logoData, logoFormato, margenIzquierdo, margenSuperior + 1, 15, 15);
    } catch (error) {
      console.warn('No se pudo dibujar el logo en el PDF:', error);
    }
  }

  const centro = pageWidth / 2;
  let y = margenSuperior + 4;

  lineas.forEach((linea, index) => {
    if (!linea) return;
    pdf.setTextColor(0, 0, 0);
    pdf.setFont('helvetica', 'bold');

    if (index === 0) pdf.setFontSize(12);
    else if (index === 1) pdf.setFontSize(8.5);
    else if (index === 2) pdf.setFontSize(7.5);
    else pdf.setFontSize(7.2);

    pdf.text(linea.toUpperCase(), centro, y, { align: 'center' });
    y += index === 0 ? 5 : index === 1 ? 4 : 3.5;
  });

  pdf.setDrawColor(0, 0, 0);
  pdf.setLineWidth(GROSOR_LINEA);
  pdf.line(margenIzquierdo, margenSuperior + alto, pageWidth - margenIzquierdo, margenSuperior + alto);

  return margenSuperior + alto + 1.5;
}

function obtenerNumeroColumnas(tabla: HTMLTableElement): number {
  const filas = Array.from(tabla.querySelectorAll('thead tr, tbody tr')) as HTMLTableRowElement[];
  let maxColumnas = 0;

  for (const fila of filas) {
    let cantidad = 0;
    const celdas = Array.from(fila.children).filter((el) => el.tagName.toLowerCase() === 'td' || el.tagName.toLowerCase() === 'th');
    for (const celda of celdas) cantidad += Math.max(1, Number(celda.getAttribute('colspan') ?? '1'));
    maxColumnas = Math.max(maxColumnas, cantidad);
  }

  return Math.max(1, maxColumnas);
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const limpio = hex.replace('#', '').trim();
  const valor = parseInt(limpio, 16);
  return { r: (valor >> 16) & 255, g: (valor >> 8) & 255, b: valor & 255 };
}