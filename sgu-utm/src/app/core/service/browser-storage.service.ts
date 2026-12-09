import { Injectable } from '@angular/core';

// Área de guardado: 'local' se comparte entre pestañas, 'session' es propia de cada pestaña
export type StorageArea = 'local' | 'session';

@Injectable({ providedIn: 'root' })
export class BrowserStorageService {
  // Devuelve el almacenamiento del navegador según el área
  private store(area: StorageArea): Storage {
    return area === 'session' ? sessionStorage : localStorage;
  }

  read<T>(key: string, fallback: T, area: StorageArea = 'local'): T {
    try {
      const value = this.store(area).getItem(key);
      return value ? (JSON.parse(value) as T) : fallback;
    } catch {
      return fallback;
    }
  }

  write(key: string, value: unknown, area: StorageArea = 'local'): void {
    this.store(area).setItem(key, JSON.stringify(value));
  }

  remove(key: string, area: StorageArea = 'local'): void {
    this.store(area).removeItem(key);
  }
}