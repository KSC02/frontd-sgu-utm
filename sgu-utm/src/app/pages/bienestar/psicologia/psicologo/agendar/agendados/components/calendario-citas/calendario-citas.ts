import { Component, EventEmitter, Output, computed, inject, signal } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { CitasService } from '../../../../../shared/services/citas.service';

interface DiaCalendario {
  fechaIso: string;
  numero: number;
  esDelMesActual: boolean;
  esHoy: boolean;
  tienePendientes: boolean;
}

const DIAS_SEMANA = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
const MESES = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
];

const CLASES_DIA = {
  normal:
    'w-full min-w-0 h-10 p-0 flex items-center justify-center border border-transparent rounded-lg bg-gray-50 text-xs font-bold text-gray-800 hover:border-emerald-500 hover:bg-emerald-50',
  fueraDeMes:
    'w-full min-w-0 h-10 p-0 flex items-center justify-center border border-transparent rounded-lg bg-transparent text-xs font-bold text-gray-300 hover:bg-gray-50 hover:text-gray-400',
  hoy: 'w-full min-w-0 h-10 p-0 flex items-center justify-center border border-emerald-600 rounded-lg bg-emerald-50 text-xs font-extrabold text-emerald-700',
  activo:
    'w-full min-w-0 h-10 p-0 flex items-center justify-center border border-emerald-700 rounded-lg bg-emerald-600 text-xs font-extrabold text-white shadow-md hover:border-emerald-700 hover:bg-emerald-700',
} as const;

@Component({
  selector: 'app-calendario-citas',
  standalone: true,
  imports: [ButtonModule],
  templateUrl: './calendario-citas.html',
})
export class CalendarioCitasComponent {
  private citasService = inject(CitasService);

  @Output() diaSeleccionado = new EventEmitter<string | null>();

  readonly diasSemana = DIAS_SEMANA;

  private mesVisible = signal(this.iniciarMesActual());
  private diaActivo = signal<string | null>(null);

  etiquetaMes = computed(() => {
    const fecha = this.mesVisible();
    return `${MESES[fecha.getMonth()]} ${fecha.getFullYear()}`;
  });

  diasDelMes = computed<DiaCalendario[]>(() => {
    const base = this.mesVisible();
    const anio = base.getFullYear();
    const mes = base.getMonth();

    const primerDia = new Date(anio, mes, 1);
    const ultimoDia = new Date(anio, mes + 1, 0);

    // Lunes = 0 ... Domingo = 6
    const offset = (primerDia.getDay() + 6) % 7;

    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    const dias: DiaCalendario[] = [];

    for (let i = 0; i < offset; i++) {
      const fecha = new Date(anio, mes, 1 - (offset - i));
      dias.push(this.construirDia(fecha, false, hoy));
    }

    for (let d = 1; d <= ultimoDia.getDate(); d++) {
      dias.push(this.construirDia(new Date(anio, mes, d), true, hoy));
    }

    while (dias.length % 7 !== 0) {
      const ultima = dias[dias.length - 1];
      const [anioU, mesU, diaU] = ultima.fechaIso.split('-').map(Number);
      dias.push(this.construirDia(new Date(anioU, mesU - 1, diaU + 1), false, hoy));
    }

    return dias;
  });

  private construirDia(fecha: Date, esDelMesActual: boolean, hoy: Date): DiaCalendario {
    const fechaIso = this.aIso(fecha);
    const esHoy = fecha.getTime() === hoy.getTime();

    // El punto solo se muestra hoy o en el futuro. Al pasar el día, desaparece.
    const noHaPasado = fecha.getTime() >= hoy.getTime();
    const tienePendientes =
      noHaPasado && this.citasService.obtenerPorFecha(fechaIso).some((c) => c.estado === 'Activa');

    return { fechaIso, numero: fecha.getDate(), esDelMesActual, esHoy, tienePendientes };
  }

  private aIso(fecha: Date): string {
    const y = fecha.getFullYear();
    const m = String(fecha.getMonth() + 1).padStart(2, '0');
    const d = String(fecha.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  private iniciarMesActual(): Date {
    const hoy = new Date();
    return new Date(hoy.getFullYear(), hoy.getMonth(), 1);
  }

  mesAnterior(): void {
    const actual = this.mesVisible();
    this.mesVisible.set(new Date(actual.getFullYear(), actual.getMonth() - 1, 1));
  }

  mesSiguiente(): void {
    const actual = this.mesVisible();
    this.mesVisible.set(new Date(actual.getFullYear(), actual.getMonth() + 1, 1));
  }

  seleccionarDia(dia: DiaCalendario): void {
    const nuevo = this.diaActivo() === dia.fechaIso ? null : dia.fechaIso;
    this.diaActivo.set(nuevo);
    this.diaSeleccionado.emit(nuevo);
  }

  esDiaActivo(fechaIso: string): boolean {
    return this.diaActivo() === fechaIso;
  }

  clasesDia(dia: DiaCalendario): string {
    if (this.esDiaActivo(dia.fechaIso)) return CLASES_DIA.activo;
    if (dia.esHoy) return CLASES_DIA.hoy;
    return dia.esDelMesActual ? CLASES_DIA.normal : CLASES_DIA.fueraDeMes;
  }
}
