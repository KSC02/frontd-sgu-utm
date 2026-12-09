import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TabDiagnosticoEdadComponent } from './tab-diagnostico-edad';

describe('TabDiagnosticoEdadComponent', () => {
  let component: TabDiagnosticoEdadComponent;
  let fixture: ComponentFixture<TabDiagnosticoEdadComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TabDiagnosticoEdadComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TabDiagnosticoEdadComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
