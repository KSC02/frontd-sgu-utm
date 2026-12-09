import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DrawerDetalleConsultaComponent } from './drawer-detalle-consulta';

describe('DrawerDetalleConsultaComponent', () => {
  let component: DrawerDetalleConsultaComponent;
  let fixture: ComponentFixture<DrawerDetalleConsultaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DrawerDetalleConsultaComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DrawerDetalleConsultaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
