import { InjectionToken } from '@angular/core';
import { ConfigLayout } from './layout.model';

// Cada módulo (estudiante, psicólogo) provee su configuración en su ruta raíz.
export const CONFIG_LAYOUT = new InjectionToken<ConfigLayout>('CONFIG_LAYOUT');