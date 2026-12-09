import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TabAtencionesMedicoComponent } from './tab-atenciones-medico';

describe('TabAtencionesMedicoComponent', () => {
  let component: TabAtencionesMedicoComponent;
  let fixture: ComponentFixture<TabAtencionesMedicoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TabAtencionesMedicoComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TabAtencionesMedicoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
