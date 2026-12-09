import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthSessionService, LoginCredentials, UserRole } from '../../../core/auth/auth-session.service';

type DemoAccount = LoginCredentials & {
  role: UserRole;
  title: string;
  description: string;
  icon: string;
};

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login {
  private readonly authSession = inject(AuthSessionService);
  private readonly router = inject(Router);

  credentials: LoginCredentials = { email: '', password: '' };
  errorMessage = '';
  readonly demoAccounts: DemoAccount[] = [
    {
      role: 'student',
      title: 'Acceso estudiante',
      description: 'Citas, evaluaciones y recursos de bienestar.',
      icon: 'pi pi-graduation-cap',
      email: 'kevin.soledispa@utm.edu.ec',
      password: 'estudiante123',
    },
    {
      role: 'psychologist',
      title: 'Acceso profesional',
      description: 'Agenda, pacientes y seguimiento clínico.',
      icon: 'pi pi-briefcase',
      email: 'psicologia@utm.edu.ec',
      password: 'psicologia123',
    },
  ];

  useDemo(account: DemoAccount): void {
    this.credentials = { email: account.email, password: account.password };
    this.errorMessage = '';
  }

  submit(): void {
    if (!this.authSession.login(this.credentials)) {
      this.errorMessage = 'Revisa tus credenciales o utiliza una cuenta de demostración.';
      return;
    }

    this.router.navigateByUrl(this.authSession.homeRoute());
  }
}
