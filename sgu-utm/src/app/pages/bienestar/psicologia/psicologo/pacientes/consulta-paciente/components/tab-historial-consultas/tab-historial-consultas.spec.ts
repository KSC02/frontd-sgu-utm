import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TabHistorialConsultasComponent } from './tab-historial-consultas';

describe('TabHistorialConsultasComponent', () => {
  let component: TabHistorialConsultasComponent;
  let fixture: ComponentFixture<TabHistorialConsultasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TabHistorialConsultasComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TabHistorialConsultasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
