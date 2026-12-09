import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TabHistoriasComponent } from './tab-historias';

describe('TabHistoriasComponent', () => {
  let component: TabHistoriasComponent;
  let fixture: ComponentFixture<TabHistoriasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TabHistoriasComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TabHistoriasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
