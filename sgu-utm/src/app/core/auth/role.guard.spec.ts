import { TestBed } from '@angular/core/testing';
import { provideRouter, Route, Router, UrlTree } from '@angular/router';
import { AuthSessionService } from './auth-session.service';
import { redirectAuthenticatedUser, requireRole } from './role.guard';

describe('role guards', () => {
  let session: AuthSessionService;
  let router: Router;

  beforeEach(() => {
    sessionStorage.removeItem('sgu-utm.session');
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    session = TestBed.inject(AuthSessionService);
    router = TestBed.inject(Router);
  });

  afterEach(() => session.logout());

  it('bloquea el acceso sin sesión y dirige al login', () => {
    const result = TestBed.runInInjectionContext(() => requireRole('student')({} as Route, []));

    expect(router.serializeUrl(result as UrlTree)).toBe('/login');
  });

  it('impide que un estudiante entre al área de psicología', () => {
    session.login({ email: 'kevin.soledispa@utm.edu.ec', password: 'estudiante123' });
    const result = TestBed.runInInjectionContext(() => requireRole('psychologist')({} as Route, []));

    expect(router.serializeUrl(result as UrlTree)).toBe('/estudiante/dashboard');
  });

  it('redirige al panel correspondiente si una sesión intenta abrir login', () => {
    session.login({ email: 'psicologia@utm.edu.ec', password: 'psicologia123' });
    const result = TestBed.runInInjectionContext(() => redirectAuthenticatedUser({} as Route, []));

    expect(router.serializeUrl(result as UrlTree)).toBe('/psicologia/dashboard');
  });
});