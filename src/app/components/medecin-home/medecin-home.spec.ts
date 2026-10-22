import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MedecinHome } from './medecin-home';

describe('MedecinHome', () => {
  let component: MedecinHome;
  let fixture: ComponentFixture<MedecinHome>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MedecinHome]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MedecinHome);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
