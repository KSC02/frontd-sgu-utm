import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TabDiagnosticosComponent } from './tab-diagnosticos';

describe('TabDiagnosticosComponent', () => {
  let component: TabDiagnosticosComponent;
  let fixture: ComponentFixture<TabDiagnosticosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TabDiagnosticosComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TabDiagnosticosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
