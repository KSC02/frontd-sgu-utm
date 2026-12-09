import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ModalSignosVitalesComponent } from './modal-signos-vitales';

describe('ModalSignosVitalesComponent', () => {
  let component: ModalSignosVitalesComponent;
  let fixture: ComponentFixture<ModalSignosVitalesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModalSignosVitalesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ModalSignosVitalesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
