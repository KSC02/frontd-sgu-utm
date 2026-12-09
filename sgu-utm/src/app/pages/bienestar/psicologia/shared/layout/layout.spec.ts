import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';

import { PsicologoLayout } from './layout';

describe('PsicologoLayout', () => {
  let component: PsicologoLayout;
  let fixture: ComponentFixture<PsicologoLayout>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PsicologoLayout, RouterTestingModule]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PsicologoLayout);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
