import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TabAntecedentesSocialesComponent } from './tab-antecedentes-sociales';

describe('TabAntecedentesSocialesComponent', () => {
  let component: TabAntecedentesSocialesComponent;
  let fixture: ComponentFixture<TabAntecedentesSocialesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TabAntecedentesSocialesComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TabAntecedentesSocialesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
