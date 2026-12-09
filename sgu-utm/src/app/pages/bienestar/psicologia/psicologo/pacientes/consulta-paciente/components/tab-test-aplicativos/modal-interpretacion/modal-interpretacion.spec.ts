import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ModalInterpretacionComponent } from './modal-interpretacion';

describe('ModalInterpretacionComponent', () => {
  let component: ModalInterpretacionComponent;
  let fixture: ComponentFixture<ModalInterpretacionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModalInterpretacionComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ModalInterpretacionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
