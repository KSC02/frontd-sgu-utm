import { Injectable, inject, signal } from '@angular/core';
import { BrowserStorageService } from '../../../../../../core/service/browser-storage.service';
import { SignosVitales } from '../models/signos-vitales.model';

@Injectable({ providedIn: 'root' })
export class SignosVitalesService {


    private readonly storage = inject(BrowserStorageService);
    private readonly storageKey = 'sgu-utm.signos-vitales';

    private readonly _registros = signal<SignosVitales[]>(
  this.storage.read<SignosVitales[]>(this.storageKey, generarMockVitales())
);

    readonly registros = this._registros.asReadonly();

    private guardar(lista: SignosVitales[]): void {
        this.storage.write(this.storageKey, lista);
        this._registros.set(lista);
    }

    obtenerPorPaciente(pacienteId: number): SignosVitales[] {
        return this._registros().filter((r) => r.pacienteId === pacienteId);
    }

    crear(datos: Omit<SignosVitales, 'id' | 'registradoEn'>): SignosVitales {
        const lista = this._registros();
        const nuevo: SignosVitales = {
            ...datos,
            id: (lista.at(-1)?.id ?? 0) + 1,
            registradoEn: new Date().toISOString(),
        };
        this.guardar([...lista, nuevo]);
        return nuevo;
    }

    






}

function fechaHoraRelativa(diasDesdeHoy: number): string {
  const f = new Date();
  f.setDate(f.getDate() + diasDesdeHoy);
  return f.toISOString();
}

function generarMockVitales(): SignosVitales[] {
  return [
    { id: 1, pacienteId: 1, temperatura: 36.5, pulso: 78, peso: 68.2, presionArterial: '118/76', frecuenciaRespiratoria: 16, talla: 172, registradoEn: fechaHoraRelativa(-30) },
    { id: 2, pacienteId: 1, temperatura: 36.7, pulso: 82, peso: 68.5, presionArterial: '120/78', frecuenciaRespiratoria: 17, talla: 172, registradoEn: fechaHoraRelativa(-16) },
    { id: 3, pacienteId: 1, temperatura: 36.4, pulso: 75, peso: 68.0, presionArterial: '116/74', frecuenciaRespiratoria: 15, talla: 172, registradoEn: fechaHoraRelativa(-2) },
    { id: 4, pacienteId: 2, temperatura: 36.6, pulso: 80, peso: 58.4, presionArterial: '110/70', frecuenciaRespiratoria: 16, talla: 160, registradoEn: fechaHoraRelativa(-20) },
    { id: 5, pacienteId: 2, temperatura: 36.5, pulso: 76, peso: 58.6, presionArterial: '112/72', frecuenciaRespiratoria: 15, talla: 160, registradoEn: fechaHoraRelativa(-5) },
    { id: 6, pacienteId: 3, temperatura: 36.8, pulso: 84, peso: 74.1, presionArterial: '122/80', frecuenciaRespiratoria: 18, talla: 178, registradoEn: fechaHoraRelativa(-10) },
  ];
}

