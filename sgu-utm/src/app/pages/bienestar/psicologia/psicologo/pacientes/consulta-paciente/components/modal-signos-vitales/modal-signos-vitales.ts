import { Component, OnInit, computed, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { SelectModule } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { SignosVitales } from '../../../../shared/models/signos-vitales.model';
import { Paciente } from '../../../../shared/models/paciente.model';
import { calcularImc, clasificarImc, CATEGORIAS_IMC } from '../../../../shared/utils/imc.util';

// Dato listo para pintar; la unidad va aparte para poder darle un estilo más discreto
interface DatoVital {
  etiqueta: string;
  valor: string | number;
  unidad: string;
  icono: string;
}

// Grupo con título para que la plantilla recorra los datos sin conocer cada campo
interface GrupoDatos {
  titulo: string;
  datos: DatoVital[];
}

@Component({
  selector: 'app-modal-signos-vitales',
  standalone: true,
  imports: [FormsModule, ButtonModule, SelectModule, TableModule],
  templateUrl: './modal-signos-vitales.html',
})
export class ModalSignosVitalesComponent implements OnInit {
  // Los inputs son signals porque los computed de abajo solo reaccionan a signals
  paciente = input.required<Paciente>();
  registroActual = input<SignosVitales | null>(null);
  historial = input<SignosVitales[]>([]);

  // El padre decide cuándo desmontar el modal, aquí solo se avisa que se quiere cerrar
  cerrar = output<void>();

  // Sin uso en la plantilla, candidato a eliminar
  readonly categoriasImc = CATEGORIAS_IMC;

  // El select necesita pares label/value aunque ambos sean el mismo texto
  readonly opcionesCategoriasImc = CATEGORIAS_IMC.map((categoria) => ({ label: categoria, value: categoria }));

  // Controla si el panel del historial está desplegado
  mostrarHistorial = signal(false);

  // Se recalcula sola si el padre entrega otro registro
  imc = computed(() => {
    const r = this.registroActual();
    return r ? calcularImc(r.peso, r.talla) : null;
  });

  // Diagnóstico mostrado en el select; arranca con la clasificación del IMC y el usuario puede cambiarlo
  diagnostico = signal<string>('');

  // Datos armados aquí para que la plantilla solo los recorra, igual que en la pantalla de consulta
  gruposRegistro = computed<GrupoDatos[]>(() => {
    const r = this.registroActual();
    if (!r) return [];

    return [
      {
        titulo: 'Signos vitales',
        datos: [
          { etiqueta: 'Presión arterial', valor: r.presionArterial, unidad: 'mmHg', icono: 'pi pi-chart-line' },
          { etiqueta: 'Temperatura', valor: r.temperatura, unidad: '°C', icono: 'pi pi-sun' },
          { etiqueta: 'Frec. respiratoria', valor: r.frecuenciaRespiratoria, unidad: 'rpm', icono: 'pi pi-refresh' },
          { etiqueta: 'Pulso', valor: r.pulso, unidad: 'lpm', icono: 'pi pi-bolt' },
        ],
      },
      {
        titulo: 'Antropometría',
        datos: [
          { etiqueta: 'Talla', valor: r.talla, unidad: 'cm', icono: 'pi pi-arrows-v' },
          { etiqueta: 'Peso', valor: r.peso, unidad: 'kg', icono: 'pi pi-box' },
        ],
      },
    ];
  });

  // Los inputs ya están asignados cuando corre ngOnInit, por eso aquí se siembra el diagnóstico
  ngOnInit(): void {
    const imcActual = this.imc();
    this.diagnostico.set(imcActual ? clasificarImc(imcActual) : '');
  }

  toggleHistorial(): void {
    this.mostrarHistorial.set(!this.mostrarHistorial());
  }

  // Convierte "2026-11-11T..." a "11/11/2026" sin pasar por Date para evitar desfases de zona horaria
  formatearFecha(iso: string): string {
    const [anio, mes, dia] = iso.split('T')[0].split('-');
    return `${dia}/${mes}/${anio}`;
  }
}