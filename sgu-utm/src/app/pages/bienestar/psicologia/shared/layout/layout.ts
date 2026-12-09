import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router, RouterOutlet } from '@angular/router';
import { AuthSessionService } from '../../../../../core/auth/auth-session.service';
import { CONFIG_LAYOUT } from './layout-config.token';
import { Sidebar } from './sidebar/sidebar';
import { Topbar } from './topbar/topbar';

// Misma clave que usaba el layout del psicólogo, para no perder la preferencia ya guardada.
const CLAVE_SIDEBAR_COLAPSADO = 'sgu-utm.sidebar-collapsed';
const MEDIA_QUERY_MOVIL = '(max-width: 767px)';

@Component({
  selector: 'app-layout',
  imports: [RouterOutlet, Sidebar, Topbar],
  templateUrl: './layout.html',
  styleUrl: './layout.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Layout {
  private readonly authSession = inject(AuthSessionService);
  private readonly router = inject(Router);

  readonly config = inject(CONFIG_LAYOUT);

  // En móvil el sidebar es un overlay y arranca oculto; en escritorio se restaura la última preferencia.
  readonly colapsado = signal(this.esMovil() || this.leerPreferencia());

  readonly tituloPerfil = computed(
    () => this.config.perfil.titulo ?? this.authSession.user()?.name ?? 'Mi perfil',
  );

  alternarSidebar(): void {
    this.colapsado.update((colapsado) => !colapsado);

    // Solo se persiste en escritorio: en móvil el estado es transitorio y pisaría la preferencia real.
    if (!this.esMovil()) {
      this.guardarPreferencia(this.colapsado());
    }
  }

  // El sidebar solo avisa "cerrar"; el layout decide, porque en escritorio navegar no debe colapsar el menú.
  cerrarSiEsMovil(): void {
    if (this.esMovil()) {
      this.colapsado.set(true);
    }
  }

  cerrarSesion(): void {
    this.authSession.logout();
    this.router.navigateByUrl('/login');
  }

  private esMovil(): boolean {
    return typeof window !== 'undefined' && window.matchMedia(MEDIA_QUERY_MOVIL).matches;
  }

  // Punto único de acceso a storage: si prefieres usar tu BrowserStorageService, solo cambian estos dos métodos.
  private leerPreferencia(): boolean {
    try {
      return localStorage.getItem(CLAVE_SIDEBAR_COLAPSADO) === 'true';
    } catch {
      return false; // storage no disponible (SSR o modo privado estricto)
    }
  }

  private guardarPreferencia(colapsado: boolean): void {
    try {
      localStorage.setItem(CLAVE_SIDEBAR_COLAPSADO, String(colapsado));
    } catch {
      // Sin storage no se persiste; la app sigue funcionando.
    }
  }
}