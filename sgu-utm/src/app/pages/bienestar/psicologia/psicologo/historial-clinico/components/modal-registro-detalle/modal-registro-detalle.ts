import { NgTemplateOutlet } from '@angular/common';
import { Component, EventEmitter, HostListener, Input, Output, signal } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { TabsModule } from 'primeng/tabs';
import { TagModule } from 'primeng/tag';
import { RegistroClinico } from '../../../shared/models/registro-clinico.model';

// Ids válidos de pestaña; el tipo evita errores de tipeo en la plantilla
type Pestana = 'datos' | 'revision' | 'diagnosticos' | 'receta';

@Component({
  selector: 'app-modal-registro-detalle',
  standalone: true,
  imports: [NgTemplateOutlet, ButtonModule, TabsModule, TagModule],
  templateUrl: './modal-registro-detalle.html',
})
export class ModalRegistroDetalleComponent {
  // Registro a mostrar; el padre solo monta este componente cuando hay uno seleccionado
  @Input({ required: true }) registro!: RegistroClinico;

  // El padre decide cuándo desmontar el modal, este componente solo avisa que se quiere cerrar
  @Output() cerrar = new EventEmitter<void>();

  // Solo una pestaña visible a la vez; la plantilla renderiza únicamente la activa
  pestanaActiva = signal<Pestana>('datos');

  // Fuente única de las pestañas: la plantilla las pinta con @for
  readonly pestanas: { id: Pestana; label: string; icono: string }[] = [
    { id: 'datos', label: 'Datos de consulta', icono: 'pi pi-file-edit' },
    { id: 'revision', label: 'Revisión de órganos y sistemas', icono: 'pi pi-heart' },
    { id: 'diagnosticos', label: 'Diagnósticos y tratamientos', icono: 'pi pi-list-check' },
    { id: 'receta', label: 'Receta', icono: 'pi pi-shopping-bag' },
  ];

  // p-tabs emite string | number | undefined, por eso se acota antes de guardar
  cambiarPestana(id: string | number | undefined): void {
    if (id === 'datos' || id === 'revision' || id === 'diagnosticos' || id === 'receta') {
      this.pestanaActiva.set(id);
    }
  }

  // Escape se escucha en todo el documento porque el modal no tiene un elemento enfocado propio
  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.cerrar.emit();
  }
}