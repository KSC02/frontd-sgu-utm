import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { CabeceraLayout } from '../layout.model';

@Component({
  selector: 'app-topbar',
  templateUrl: './topbar.html',
  styleUrl: './topbar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Topbar {
  readonly cabecera = input.required<CabeceraLayout>();
  readonly sidebarAbierto = input(true);
  readonly notificacionesPendientes = input(0);

  readonly alternarSidebar = output<void>();
  readonly cerrarSesion = output<void>();
}