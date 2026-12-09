import { Component, EventEmitter, Input, Output } from '@angular/core';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-modal-confirmar-eliminar',
  standalone: true,
  imports: [ButtonModule],
  templateUrl: './modal-confirmar-eliminar.html',
  })
export class ModalConfirmarEliminarComponent {
  @Input() titulo = '¿Eliminar registro?';
  @Input() mensaje = 'Esta acción no se puede deshacer.';
  @Output() confirmar = new EventEmitter<void>();
  @Output() cancelar = new EventEmitter<void>();
}
