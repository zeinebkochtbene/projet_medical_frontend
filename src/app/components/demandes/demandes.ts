
import { Component, OnInit, inject, signal } from '@angular/core';
import { MedecinService, MedecinResponse } from '../../medecin';
import { Router } from '@angular/router';


@Component({
  selector: 'app-demandes',
  imports: [],
  templateUrl: './demandes.html',
  styleUrl: './demandes.css',
})

export class Demandes implements OnInit {
  private medecinService = inject(MedecinService);
private router = inject(Router);
  medecins = signal<MedecinResponse[]>([]);
  successMessage = signal('');
  errorMessage = signal('');
  approvingId = signal<number | null>(null);

  ngOnInit(): void {
    this.loadPending();
  }

loadPending(): void {
  this.medecinService.getNotApproved().subscribe({
    next: (list) => {
      console.log('Pending doctors received:', list);

      list.forEach(m => {
        console.log('Doctor:', {
          id: m.id,
          nom: m.nom,
          prenom: m.prenom,
          numeroOrdre: m.numeroOrdre,
          specialite: m.specialite
        });
      });

      this.medecins.set(list);
    },
    error: (err) => {
       if (err.status === 401 || err.status === 403) {
    this.router.navigate(['/login']);
    return;
  }
      this.errorMessage.set('Impossible de charger les demandes.');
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

