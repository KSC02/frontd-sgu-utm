import { Injectable, computed, signal, inject } from '@angular/core';
import { BrowserStorageService } from '../service/browser-storage.service';

export type UserRole = 'student' | 'psychologist';

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  roleLabel: string;
  // Vincula la sesión del estudiante con su registro en PacientesService.
  // Solo aplica a role === 'student'; en psychologist queda undefined.
  pacienteId?: number;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

type MockAccount = SessionUser & { password: string };

const MOCK_ACCOUNTS: readonly MockAccount[] = [
  {
    id: 'student-kevin',
    name: 'Kevin Soledispa',
    email: 'kevin.soledispa@utm.edu.ec',
    password: 'estudiante123',
    role: 'student',
    roleLabel: 'Estudiante',
    pacienteId: 1, // coincide con PacientesService: Kevin Soledispa
  },
  {
    id: 'student-ana',
    name: 'Ana Zambrano',
    email: 'ana.zambrano@utm.edu.ec',
    password: 'estudiante123',
    role: 'student',
    roleLabel: 'Estudiante',
    pacienteId: 2, // coincide con PacientesService: Ana Zambrano
  },
  {
    id: 'student-luis',
    name: 'Luis Mendoza',
    email: 'luis.mendoza@utm.edu.ec',
    password: 'estudiante123',
    role: 'student',
    roleLabel: 'Estudiante',
    pacienteId: 3, // coincide con PacientesService: Luis Mendoza
  },
  {
    id: 'psychologist-demo',
    name: 'Dra. Karen Mendoza',
    email: 'psicologia@utm.edu.ec',
    password: 'psicologia123',
    role: 'psychologist',
    roleLabel: 'Psicóloga Clínica',
  },
];

@Injectable({
  providedIn: 'root',
})
export class AuthSessionService {
  private readonly storage = inject(BrowserStorageService);
  private readonly storageKey = 'sgu-utm.session';

  // El login se guarda por pestaña para poder abrir dos roles a la vez
  private readonly storageArea = 'session' as const;

  private readonly userState = signal<SessionUser | null>(
    this.storage.read<SessionUser | null>(this.storageKey, null, this.storageArea)
  );

  readonly user = this.userState.asReadonly();
  readonly isAuthenticated = computed(() => this.userState() !== null);

  login({ email, password }: LoginCredentials): boolean {
    const account = MOCK_ACCOUNTS.find(
      (candidate) =>
        candidate.email === email.trim().toLowerCase() &&
        candidate.password === password
    );

    if (!account) return false;

    const { password: _password, ...user } = account;
    this.storage.write(this.storageKey, user, this.storageArea);
    this.userState.set(user);

    return true;
  }

  logout(): void {
    this.storage.remove(this.storageKey, this.storageArea);
    this.userState.set(null);
  }

  homeRoute(): string {
    return this.userState()?.role === 'psychologist'
      ? '/psicologia/dashboard'
      : '/estudiante/dashboard';
  }
}