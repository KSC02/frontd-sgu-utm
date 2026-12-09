import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { TestPsicologico } from '../../../../../../shared/interfaces/test.interface';

@Component({
  selector: 'app-modal-interpretacion',
  standalone: true,
  imports: [ButtonModule],
  templateUrl: './modal-interpretacion.html',
})
export class ModalInterpretacionComponent {
  // Test evaluado; la plantilla solo usa su nombre como contexto
  @Input({ required: true }) test!: TestPsicologico;

  // Puntuación total ya calculada por el motor del test
  @Input({ required: true }) puntaje!: number;

  // Texto clínico ya armado por el padre
  @Input({ required: true }) interpretacion!: string;

  // Fecha ISO en que se completó el test; el padre la manda vacía si no existe
  @Input({ required: true }) fechaAplicacion!: string;

  // El padre decide cuándo desmontar el modal, aquí solo se avisa que se quiere cerrar
  @Output() cerrar = new EventEmitter<void>();

  // Convierte "2026-11-11T..." a "11/11/2026" sin pasar por Date para evitar desfases de zona horaria
  formatearFecha(iso?: string): string {
    if (!iso) return '—';
    const [anio, mes, dia] = iso.split('T')[0].split('-');
    return `${dia}/${mes}/${anio}`;
  }
}