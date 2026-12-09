import { Component, Input, OnChanges, OnInit, computed, inject, signal } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { InputTextModule } from 'primeng/inputtext';
import { PaginatorModule, PaginatorState } from 'primeng/paginator';
import { ConsultasHistorialService } from '../../../../shared/services/consultas-historial.service';
import { DrawerDetalleConsultaComponent } from './drawer-detalle-consulta/drawer-detalle-consulta';
import { ConsultaHistorial } from '../../../../shared/models/consulta-historial.model';

const OPCIONES_POR_PAGINA = [5, 10, 25, 50];

// Campos donde se busca; agregar uno nuevo es sumarlo aquí y no tocar el filtro
const CAMPOS_BUSQUEDA = [
  'fechaConsulta',
  'medico',
  'especialidad',
  'motivoConsulta',
  'enfermedadSintomas',
] as const;

@Component({
  selector: 'app-tab-historial-consultas',
  standalone: true,
  imports: [
    ButtonModule,
    IconFieldModule,
    InputIconModule,
    InputTextModule,
    PaginatorModule,
    DrawerDetalleConsultaComponent,
  ],
  templateUrl: './tab-historial-consultas.html',
})
export class TabHistorialConsultasComponent implements OnInit, OnChanges {
  private service = inject(ConsultasHistorialService);

  // Paciente cuyo historial se muestra; si cambia, ngOnChanges recarga la lista
  @Input({ required: true }) pacienteId!: number;

  readonly opcionesPorPagina = OPCIONES_POR_PAGINA;

  // Copia local de las consultas del paciente
  consultas = signal<ConsultaHistorial[]>([]);

  // Consulta abierta en el drawer; null significa que el drawer está cerrado
  consultaSeleccionada = signal<ConsultaHistorial | null>(null);

  // Texto del buscador
  terminoBusqueda = signal('');

  // El paginador de PrimeNG trabaja con el índice del primer registro visible, no con el número de página
  primero = signal(0);
  filasPorPagina = signal(OPCIONES_POR_PAGINA[0]);

  // Consultas que coinciden con la búsqueda, en el orden que entrega el servicio
  filtradas = computed(() => {
    const termino = this.terminoBusqueda().trim().toLowerCase();
    if (!termino) return this.consultas();

    return this.consultas().filter((consulta) =>
      CAMPOS_BUSQUEDA.some((campo) => consulta[campo].toLowerCase().includes(termino)),
    );
  });

  // Solo las tarjetas de la página actual
  paginaVisible = computed(() =>
    this.filtradas().slice(this.primero(), this.primero() + this.filasPorPagina()),
  );

  ngOnInit(): void {
    this.cargar();
  }

  ngOnChanges(): void {
    this.cargar();
  }

  private cargar(): void {
    if (!this.pacienteId) return;
    this.consultas.set(this.service.obtenerPorPaciente(this.pacienteId));
    this.terminoBusqueda.set('');
    this.primero.set(0);
  }

  // Al cambiar la búsqueda se vuelve a la primera página; si no, se podría quedar en una página que ya no existe
  alBuscar(valor: string): void {
    this.terminoBusqueda.set(valor);
    this.primero.set(0);
  }

  cambiarPagina(evento: PaginatorState): void {
    this.primero.set(evento.first ?? 0);
    this.filasPorPagina.set(evento.rows ?? this.filasPorPagina());
  }

  verDetalle(consulta: ConsultaHistorial): void {
    this.consultaSeleccionada.set(consulta);
  }

  cerrarDetalle(): void {
    this.consultaSeleccionada.set(null);
  }
}