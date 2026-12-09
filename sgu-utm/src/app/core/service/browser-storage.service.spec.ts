import { TestBed } from '@angular/core/testing';
import { BrowserStorageService } from './browser-storage.service';

describe('BrowserStorageService', () => {
  let service: BrowserStorageService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BrowserStorageService);
    localStorage.clear();
    sessionStorage.clear();
  });

  it('returns the fallback when the key is missing', () => {
    expect(service.read('missing', [])).toEqual([]);
  });

  it('persists and retrieves typed data', () => {
    service.write('sample', { value: 1 });
    expect(service.read('sample', { value: 0 })).toEqual({ value: 1 });
  });

  it('saves in sessionStorage only when the session area is used', () => {
    service.write('sample', { value: 2 }, 'session');

    expect(service.read('sample', { value: 0 }, 'session')).toEqual({ value: 2 });
    expect(localStorage.getItem('sample')).toBeNull();
  });

  it('removes data from the chosen area', () => {
    service.write('sample', { value: 3 }, 'session');
    service.remove('sample', 'session');

    expect(sessionStorage.getItem('sample')).toBeNull();
  });
});