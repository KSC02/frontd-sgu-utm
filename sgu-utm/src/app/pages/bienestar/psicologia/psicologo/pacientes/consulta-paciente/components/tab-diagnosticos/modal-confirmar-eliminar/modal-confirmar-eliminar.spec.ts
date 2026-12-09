import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ModalConfirmarEliminarComponent } from './modal-confirmar-eliminar';

describe('ModalConfirmarEliminarComponent', () => {
  let component: ModalConfirmarEliminarComponent;
  let fixture: ComponentFixture<ModalConfirmarEliminarComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModalConfirmarEliminarComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ModalConfirmarEliminarComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
