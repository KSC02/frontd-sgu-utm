import { ConfigLayout } from '../shared/layout/layout.model';

export const CONFIG_LAYOUT_ESTUDIANTE: ConfigLayout = {
  marca: { titulo: 'Bienestar', subtitulo: 'Psicología UTM' },
  cabecera: { eyebrow: 'UTM · Bienestar', titulo: 'Sistema de Bienestar Estudiantil' },
  grupos: [
    {
      etiqueta: 'MI BIENESTAR',
      items: [
        { icono: 'pi pi-home', etiqueta: 'Inicio', ruta: '/estudiante/dashboard' },
        { icono: 'pi pi-calendar-plus', etiqueta: 'Solicitar cita', ruta: '/estudiante/solicitar-cita' },
        { icono: 'pi pi-calendar', etiqueta: 'Mis citas', ruta: '/estudiante/citas' },
      ],
    },
    {
      etiqueta: 'EVALUACIÓN',
      items: [
        { icono: 'pi pi-file-edit', etiqueta: 'Evaluaciones', ruta: '/estudiante/evaluaciones' },
      ],
    },
  ],
  perfil: { ruta: '/estudiante/perfil', titulo: 'Mi perfil', subtitulo: 'Ver información personal' },
};