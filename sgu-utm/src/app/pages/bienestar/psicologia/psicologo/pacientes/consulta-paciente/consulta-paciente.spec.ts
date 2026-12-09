import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ConsultaPaciente } from './consulta-paciente';

describe('ConsultaPaciente', () => {
  let component: ConsultaPaciente;
  let fixture: ComponentFixture<ConsultaPaciente>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConsultaPaciente]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ConsultaPaciente);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
