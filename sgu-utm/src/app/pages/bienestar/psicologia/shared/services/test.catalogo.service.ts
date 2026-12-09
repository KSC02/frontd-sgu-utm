import { Injectable } from '@angular/core';
import { TestPsicologico } from '../interfaces/test.interface';
import {
  BECK_IDEACION,
  COOPERSMITH,
  DASS21,
  EGEP,
  GAD7,
  HAMILTON,
  IDARE,
  IDERE,
  PSS,
  ROSENBERG,
  SALAMANCA,
  SISCO,
} from '../psychological-test';

// Catálogo central: solo registra los instrumentos disponibles
const CATALOGO_TESTS: TestPsicologico[] = [
  HAMILTON,
  ROSENBERG,
  COOPERSMITH,
  DASS21,
  PSS,
  BECK_IDEACION,
  EGEP,
  SISCO,
  GAD7,
  SALAMANCA,
  IDARE,
  IDERE,
];

// Servicio: solo localiza tests, no calcula ni conoce reglas clínicas
@Injectable({
  providedIn: 'root',
})
export class TestCatalogService {
  // Mapa: id del test -> configuración completa
  private readonly tests = new Map<string, TestPsicologico>(
    CATALOGO_TESTS.map((test) => [test.id, test]),
  );

  // Busca un test por su identificador
  getById(id: string): TestPsicologico | null {
    return this.tests.get(id) ?? null;
  }

  // Devuelve todos los tests disponibles
  getAll(): TestPsicologico[] {
    return Array.from(this.tests.values());
  }

  // Verifica si existe un test
  exists(id: string): boolean {
    return this.tests.has(id);
  }
}
