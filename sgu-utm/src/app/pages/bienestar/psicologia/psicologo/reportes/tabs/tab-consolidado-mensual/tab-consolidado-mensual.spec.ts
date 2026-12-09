import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TabConsolidadoMensualComponent } from './tab-consolidado-mensual';

describe('TabConsolidadoMensualComponent', () => {
  let component: TabConsolidadoMensualComponent;
  let fixture: ComponentFixture<TabConsolidadoMensualComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TabConsolidadoMensualComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TabConsolidadoMensualComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
