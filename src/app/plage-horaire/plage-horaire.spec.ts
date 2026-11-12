import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PlageHoraire } from './plage-horaire';

describe('PlageHoraire', () => {
  let component: PlageHoraire;
  let fixture: ComponentFixture<PlageHoraire>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PlageHoraire]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PlageHoraire);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
