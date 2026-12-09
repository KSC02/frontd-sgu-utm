import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TabAnalisisComponent } from './tab-analisis';

describe('TabAnalisisComponent', () => {
  let component: TabAnalisisComponent;
  let fixture: ComponentFixture<TabAnalisisComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TabAnalisisComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TabAnalisisComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
