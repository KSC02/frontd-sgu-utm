import { TestBed } from '@angular/core/testing';
import { AuthSessionService } from './auth-session.service';

describe('AuthSessionService', () => {
  let service: AuthSessionService;

  beforeEach(() => {
    sessionStorage.removeItem('sgu-utm.session');
    TestBed.configureTestingModule({});
    service = TestBed.inject(AuthSessionService);
  });

  afterEach(() => service.logout());

  it('inicia una sesión local de estudiante con las credenciales demo', () => {
    expect(service.login({ email: 'kevin.soledispa@utm.edu.ec', password: 'estudiante123' })).toBeTrue();
    expect(service.user()?.role).toBe('student');
    expect(service.homeRoute()).toBe('/estudiante/dashboard');
  });

  it('rechaza credenciales que no pertenecen a una cuenta demo', () => {
    expect(service.login({ email: 'invalido@utm.edu.ec', password: 'incorrecta' })).toBeFalse();
    expect(service.user()).toBeNull();
  });

  it('guarda la sesión solo en la pestaña actual', () => {
    service.login({ email: 'kevin.soledispa@utm.edu.ec', password: 'estudiante123' });

    expect(sessionStorage.getItem('sgu-utm.session')).not.toBeNull();
    expect(localStorage.getItem('sgu-utm.session')).toBeNull();
  });

  it('elimina la sesión al cerrar sesión', () => {
    service.login({ email: 'psicologia@utm.edu.ec', password: 'psicologia123' });
    service.logout();

    expect(service.user()).toBeNull();
    expect(sessionStorage.getItem('sgu-utm.session')).toBeNull();
  });
});