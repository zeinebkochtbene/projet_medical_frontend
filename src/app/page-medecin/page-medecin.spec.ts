import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PageMedecin } from './page-medecin';

describe('PageMedecin', () => {
  let component: PageMedecin;
  let fixture: ComponentFixture<PageMedecin>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PageMedecin]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PageMedecin);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
