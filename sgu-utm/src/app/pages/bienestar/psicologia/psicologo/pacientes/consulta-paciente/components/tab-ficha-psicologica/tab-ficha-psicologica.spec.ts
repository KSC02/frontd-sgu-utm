import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TabFichaPsicologicaComponent } from './tab-ficha-psicologica';

describe('TabFichaPsicologicaComponent', () => {
  let component: TabFichaPsicologicaComponent;
  let fixture: ComponentFixture<TabFichaPsicologicaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TabFichaPsicologicaComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TabFichaPsicologicaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
