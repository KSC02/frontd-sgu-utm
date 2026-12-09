import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TabTestAplicativosComponent } from './tab-test-aplicativos';

describe('TabTestAplicativosComponent', () => {
  let component: TabTestAplicativosComponent;
  let fixture: ComponentFixture<TabTestAplicativosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TabTestAplicativosComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TabTestAplicativosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
