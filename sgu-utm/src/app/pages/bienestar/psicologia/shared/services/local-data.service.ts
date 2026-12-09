import { Injectable, inject } from '@angular/core';
import { BrowserStorageService } from '../../../../../core/service/browser-storage.service';

export interface ResultadoEvaluacion {
  id: string;
  testId: string;
  nombreTest: string;
  respuestas: Record<number, number | string | number[]>;
  total: number;
  nivel?: string;
  interpretacion: string;
  completadaEn: string;
}

@Injectable({ providedIn: 'root' })
export class LocalDataService {
  private readonly storage = inject(BrowserStorageService);
  private readonly resultadosKey = 'sgu-utm.resultados';
  private readonly estadoKey = 'sgu-utm.estado-emocional';

  guardarResultado(resultado: ResultadoEvaluacion): void {
    this.storage.write(this.resultadosKey, [resultado, ...this.obtenerResultados()]);
  }

  obtenerResultados(): ResultadoEvaluacion[] { return this.storage.read<ResultadoEvaluacion[]>(this.resultadosKey, []); }
  guardarEstadoEmocional(estado: string): void { this.storage.write(this.estadoKey, { estado, fecha: new Date().toISOString() }); }
  obtenerEstadoEmocional(): string | null { return this.storage.read<{ estado: string } | null>(this.estadoKey, null)?.estado ?? null; }
}
