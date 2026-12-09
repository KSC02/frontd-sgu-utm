// Enlace simple del menú; también se usa para los hijos de un submenú.
export interface EnlaceMenu {
  icono: string;
  etiqueta: string;
  ruta: string;
}

// Un item es un enlace (ruta) o un submenú (hijos); nunca ambos.
export interface ItemMenu {
  icono: string;
  etiqueta: string;
  ruta?: string;
  hijos?: EnlaceMenu[];
}

// La etiqueta es opcional: si no hay, el grupo se pinta sin título.
export interface GrupoMenu {
  etiqueta?: string;
  items: ItemMenu[];
}

export interface MarcaLayout {
  titulo: string;
  subtitulo: string;
}

export interface CabeceraLayout {
  eyebrow: string;
  titulo: string;
}

// Si no hay título, el layout muestra el nombre del usuario autenticado.
export interface PerfilLayout {
  ruta: string;
  subtitulo: string;
  titulo?: string;
}

export interface ConfigLayout {
  marca: MarcaLayout;
  cabecera: CabeceraLayout;
  grupos: GrupoMenu[];
  perfil: PerfilLayout;
}