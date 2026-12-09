// shared/services/pacientes.service.ts
import { Injectable, inject, signal } from '@angular/core';
import { BrowserStorageService } from '../../../../../../core/service/browser-storage.service';
import { Paciente } from '../models/paciente.model';

const MOCK_PACIENTES: Paciente[] = [
  {
    id: 1,
    cedula: '1312345678',
    numeroHistoriaClinica: 'HC-2026-001',
    nombre: 'Kevin Soledispa',
    fechaNacimiento: '1999-11-06',
    correo: 'kevin.soledispa@utm.edu.ec',
    telefono: '0991234567',
    carrera: 'Ingeniería de Software',
    facultad: 'Facultad de Ciencias Informáticas',
    escuela: 'Escuela de Ingeniería en Software',
    nivel: 'Pregrado',
    semestre: 9,
    fechaIngreso: '2026-03-10',
    estado: 'En seguimiento',
    grupoSanguineo: 'O+',
    direccion: 'Portoviejo, Manabí',
    estadoCivil: 'Soltero/a',
    genero: 'Masculino',
    numHijos: 0,
    tipoDiscapacidad: 'Ninguna',
  },
  {
    id: 2,
    cedula: '1323456789',
    numeroHistoriaClinica: 'HC-2026-002',
    nombre: 'Ana Zambrano',
    fechaNacimiento: '2002-04-22',
    correo: 'ana.zambrano@utm.edu.ec',
    telefono: '0987654321',
    carrera: 'Psicología',
    facultad: 'Facultad de Ciencias de la Salud',
    escuela: 'Escuela de Psicología',
    nivel: 'Pregrado',
    semestre: 5,
    fechaIngreso: '2026-02-15',
    estado: 'Activo',
    grupoSanguineo: 'A+',
    direccion: 'Manta, Manabí',
    estadoCivil: 'Soltero/a',
    genero: 'Femenino',
    numHijos: 0,
    tipoDiscapacidad: 'Ninguna',
  },
  {
    id: 3,
    cedula: '1334567890',
    numeroHistoriaClinica: 'HC-2026-003',
    nombre: 'Luis Mendoza',
    fechaNacimiento: '2003-08-15',
    correo: 'luis.mendoza@utm.edu.ec',
    telefono: '0976543210',
    carrera: 'Ingeniería Civil',
    facultad: 'Facultad de Ciencias Matemáticas',
    escuela: 'Escuela de Ingeniería Civil',
    nivel: 'Pregrado',
    semestre: 3,
    fechaIngreso: '2026-04-01',
    estado: 'Activo',
    grupoSanguineo: 'B+',
    direccion: 'Portoviejo, Manabí',
    estadoCivil: 'Soltero/a',
    genero: 'Masculino',
    numHijos: 0,
    tipoDiscapacidad: 'Ninguna',
  },
];

@Injectable({ providedIn: 'root' })
export class PacientesService {
  private readonly storage = inject(BrowserStorageService);
  private readonly storageKey = 'sgu-utm.pacientes';

  private readonly _pacientes = signal<Paciente[]>(
    this.storage.read<Paciente[]>(this.storageKey, MOCK_PACIENTES),
  );

  readonly pacientes = this._pacientes.asReadonly();

  private guardar(lista: Paciente[]): void {
    this.storage.write(this.storageKey, lista);
    this._pacientes.set(lista);
  }

  obtenerTodos(): Paciente[] {
    return this._pacientes();
  }

  obtenerPorId(id: number): Paciente | undefined {
    return this._pacientes().find((p) => p.id === id);
  }

  obtenerPorCedula(cedula: string): Paciente | undefined {
    return this._pacientes().find((p) => p.cedula === cedula.trim());
  }

  buscar(termino: string): Paciente[] {
    const t = termino.trim().toLowerCase();
    if (!t) {
      return [];
    }
    return this._pacientes().filter((p) => {
      const nombre = p.nombre.toLowerCase();
      const cedula = p.cedula.toLowerCase();
      const historia = p.numeroHistoriaClinica.toLowerCase();
      return nombre.includes(t) || cedula.includes(t) || historia.includes(t);
    });
  }

  buscarPorCedulaONombre(termino: string): Paciente | undefined {
    const t = termino.trim().toLowerCase();
    return this._pacientes().find(
      (p) => p.cedula === termino.trim() || p.nombre.toLowerCase() === t,
    );
  }

  actualizarEstado(id: number, estado: Paciente['estado']): void {
    this.guardar(this._pacientes().map((p) => (p.id === id ? { ...p, estado } : p)));
  }
}

