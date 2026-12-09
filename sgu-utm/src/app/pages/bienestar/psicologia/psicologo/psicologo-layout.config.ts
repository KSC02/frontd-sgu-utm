import { ConfigLayout } from '../shared/layout/layout.model';

export const CONFIG_LAYOUT_PSICOLOGO: ConfigLayout = {
  marca: { titulo: 'Departamento de Psicología', subtitulo: 'UTM · Bienestar Universitario' },
  cabecera: { eyebrow: 'UTM · Bienestar', titulo: 'Panel Profesional de Psicología' },
  grupos: [
    {
      items: [
        { icono: 'pi pi-home', etiqueta: 'Dashboard', ruta: '/psicologia/dashboard' },
        {
          icono: 'pi pi-users',
          etiqueta: 'Pacientes',
          hijos: [
            { icono: 'pi pi-heart', etiqueta: 'Preparar paciente', ruta: '/psicologia/pacientes/preparar' },
            { icono: 'pi pi-user-plus', etiqueta: 'Preparados', ruta: '/psicologia/pacientes/preparados' },
            { icono: 'pi pi-calendar', etiqueta: 'Agendados', ruta: '/psicologia/pacientes/agendados' },
          ],
        },
        { icono: 'pi pi-calendar-plus', etiqueta: 'Agendar cita', ruta: '/psicologia/agendar' },
        { icono: 'pi pi-folder-open', etiqueta: 'Historial clínico', ruta: '/psicologia/historial-clinico' },
        { icono: 'pi pi-file', etiqueta: 'Reportes', ruta: '/psicologia/reportes' },
      ],
    },
  ],
  // Sin título: el layout muestra el nombre de la psicóloga autenticada.
  perfil: { ruta: '/psicologia/perfil', subtitulo: 'Psicóloga clínica' },
};