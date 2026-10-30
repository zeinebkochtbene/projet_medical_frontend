
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { Auth } from '../../services/auth';
import { CommonModule } from '@angular/common';
import { SpecialiteService, Specialite } from '../../specialite';

@Component({
  selector: 'app-inscription-medecin',
  standalone: true,
  imports: [RouterLink, FormsModule, CommonModule],
  templateUrl: './inscription-medecin.html',
  styleUrl: './inscription-medecin.css',
})
export class InscriptionMedecin implements OnInit {

  private specialiteService = inject(SpecialiteService);

  specialites: Specialite[] = [];

  nom = '';
  prenom = '';
  email = '';
  motDePasse = '';
  confirmMotDePasse = '';
  specialiteId: number | null = null;
  numeroOrdre = '';
  errorMessage = '';

  constructor(
    private authService: Auth,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.specialiteService.getAll().subscribe({
      next: (data) => {
        this.specialites = data;
      },
      error: (err) => {
        console.error('Erreur de chargement des spécialités:', err);
        this.errorMessage = 'Impossible de charger les spécialités.';
      }
    });
  }

  onSignup(): void {
  if (
    !this.nom ||
    !this.prenom ||
    !this.email ||
    !this.motDePasse ||
    !this.confirmMotDePasse ||
    this.specialiteId == null ||
    !this.numeroOrdre
  ) {
    this.errorMessage = 'Veuillez remplir tous les champs.';
    return;
  }

  if (this.motDePasse !== this.confirmMotDePasse) {
    this.errorMessage = 'Les mots de passe ne correspondent pas.';
    return;
  }

  // Retrieve the selected specialty
  const selectedSpecialite = this.specialites.find(
    s => s.id === Number(this.specialiteId)
  );

  if (!selectedSpecialite) {
    this.errorMessage = 'Veuillez sélectionner une spécialité valide.';
    return;
  }

  this.errorMessage = '';

  const doctorData = {
    nom: this.nom,
    prenom: this.prenom,
    email: this.email,
    motDePasse: this.motDePasse,
    confirmMotDePasse: this.confirmMotDePasse,
    specialite: {
      id: selectedSpecialite.id,
      nom: selectedSpecialite.nom
    },
    numeroOrdre: this.numeroOrdre,
    role: 'MEDECIN',
    approved: false
  };

  console.log('Doctor data:', doctorData);

  this.authService.signupMedecin(doctorData).subscribe({
    next: (response) => {
      console.log('Inscription réussie:', response);
      this.router.navigate(['/login']);
    },
    error: (err) => {
      console.error("Erreur lors de l'inscription:", err);
      this.errorMessage =
        err.error?.message ||
        (typeof err.error === 'string' ? err.error : null) ||
        'Une erreur est survenue.';
    }
  });
}
}
