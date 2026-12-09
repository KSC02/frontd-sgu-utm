import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  output,
  signal,
  untracked,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter, map } from 'rxjs';
import { ConfigLayout, ItemMenu } from '../layout.model';

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Sidebar {
  private readonly router = inject(Router);

  readonly config = input.required<ConfigLayout>();
  readonly colapsado = input(false);
  readonly tituloPerfil = input('Mi perfil');

  // Petición de cierre (click en enlace o en la X); el layout decide si aplica según el viewport.
  readonly cerrar = output<void>();

  // La URL como signal permite derivar estado con computed(); toSignal se desuscribe solo.
  private readonly urlActual = toSignal(
    this.router.events.pipe(
      filter((evento): evento is NavigationEnd => evento instanceof NavigationEnd),
      map(() => this.router.url),
    ),
    { initialValue: this.router.url },
  );

  // Etiquetas de los submenús cuyo algún hijo coincide con la URL actual.
  private readonly submenusActivos = computed<ReadonlySet<string>>(() => {
    const url = this.urlActual();

    return new Set(
      this.config()
        .grupos.flatMap((grupo) => grupo.items)
        .filter((item) => item.hijos?.some((hijo) => url.startsWith(hijo.ruta)))
        .map((item) => item.etiqueta),
    );
  });

  private readonly submenusAbiertos = signal<ReadonlySet<string>>(new Set());

  constructor() {
    // Al entrar a una sección con submenú este se abre solo, pero el usuario puede cerrarlo a mano.
    effect(() => {
      const activos = this.submenusActivos();
      untracked(() => this.submenusAbiertos.update((abiertos) => new Set([...abiertos, ...activos])));
    });
  }

  estaActivo(item: ItemMenu): boolean {
    return this.submenusActivos().has(item.etiqueta);
  }

  estaAbierto(item: ItemMenu): boolean {
    return this.submenusAbiertos().has(item.etiqueta);
  }

  alternarSubmenu(item: ItemMenu): void {
    this.submenusAbiertos.update((abiertos) => {
      const siguiente = new Set(abiertos);
      if (!siguiente.delete(item.etiqueta)) {
        siguiente.add(item.etiqueta);
      }
      return siguiente;
    });
  }
}