import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InscriptionMedecin } from './inscription-medecin';

describe('InscriptionMedecin', () => {
  let component: InscriptionMedecin;
  let fixture: ComponentFixture<InscriptionMedecin>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InscriptionMedecin]
    })
    .compileComponents();

    fixture = TestBed.createComponent(InscriptionMedecin);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
