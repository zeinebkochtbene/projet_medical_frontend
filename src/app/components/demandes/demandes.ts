
import { Component, OnInit, inject, signal } from '@angular/core';
import { MedecinService, MedecinResponse } from '../../medecin';


@Component({
  selector: 'app-demandes',
  imports: [],
  templateUrl: './demandes.html',
  styleUrl: './demandes.css',
})

export class Demandes implements OnInit {
  private medecinService = inject(MedecinService);

  medecins = signal<MedecinResponse[]>([]);
  successMessage = signal('');
  errorMessage = signal('');
  approvingId = signal<number | null>(null);

  ngOnInit(): void {
    this.loadPending();
  }

loadPending(): void {
  this.medecinService.getNotApproved().subscribe({
    next: (list) => this.medecins.set(list),
    error: (err) => {
      console.error('Error loading pending doctors:', err);
      this.errorMessage.set(
        'Impossible de charger les demandes.'
      );
    }
  });
}

  approve(m: MedecinResponse): void {
    this.successMessage.set('');
    this.errorMessage.set('');
    this.approvingId.set(m.id);

    this.medecinService.approve(m.id).subscribe({
      next: (response) => {
        console.log('Approve response:', response);

        this.medecins.update(list =>
          list.filter(x => x.id !== m.id)
        );

        this.successMessage.set(
          `Le Dr ${m.prenom} ${m.nom} a été approuvé.`
        );

        this.approvingId.set(null);
      },

      error: (err) => {
        console.error('Approve error:', err);

        this.errorMessage.set(
          "L'approbation a échoué. Réessayez."
        );

        this.approvingId.set(null);
      },
    });
  }
}

