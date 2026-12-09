import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';

import { SidebarPsicologo} from './sidebar';

describe('Sidebar', () => {
  let component: SidebarPsicologo;
  let fixture: ComponentFixture<SidebarPsicologo>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SidebarPsicologo, RouterTestingModule]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SidebarPsicologo);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
