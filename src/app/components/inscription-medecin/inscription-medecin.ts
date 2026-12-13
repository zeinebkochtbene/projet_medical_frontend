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
  sexe = '';
  dateNaissance = '';
  minDate = '';
  maxDate = '';
  email = '';
  motDePasse = '';
  confirmMotDePasse = '';
  specialiteId: number | null = null;
  numeroOrdre = '';
  adresse = '';
  errorMessage = '';

  constructor(
    private authService: Auth,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.initDateBounds();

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

  private initDateBounds(): void {
  const today = new Date();
  const maxAllowed = new Date(today.getFullYear() - 24, today.getMonth() + 1, 0);
  const minAllowed = new Date(today.getFullYear() - 70, today.getMonth(), 1);

  this.maxDate = this.formatDateInput(maxAllowed);
  this.minDate = this.formatDateInput(minAllowed);
}

  private formatDateInput(d: Date): string {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  private calculerAge(dateNaissance: Date, referenceDate: Date): number {
    let age = referenceDate.getFullYear() - dateNaissance.getFullYear();
    const monthDiff = referenceDate.getMonth() - dateNaissance.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && referenceDate.getDate() < dateNaissance.getDate())) {
      age--;
    }
    return age;
  }

  onSignup(): void {

    // Vérification des champs obligatoires
    if (
      !this.nom.trim() ||
      !this.prenom.trim() ||
      !this.sexe ||
      !this.dateNaissance ||
      !this.email.trim() ||
      !this.motDePasse ||
      !this.confirmMotDePasse ||
      this.specialiteId == null ||
      !this.numeroOrdre.trim() ||
      !this.adresse.trim()
    ) {
      this.errorMessage = 'Veuillez remplir tous les champs obligatoires.';
      return;
    }

    // Vérification des mots de passe
    if (this.motDePasse !== this.confirmMotDePasse) {
      this.errorMessage = 'Les mots de passe ne correspondent pas.';
      return;
    }

    // Vérification de la date de naissance et de l'âge (24 à 70 ans)
    const date = new Date(this.dateNaissance);
    const aujourdHui = new Date();

    if (isNaN(date.getTime()) || date > aujourdHui) {
      this.errorMessage = 'Veuillez saisir une date de naissance valide.';
      return;
    }

    const age = this.calculerAge(date, aujourdHui);
    if (age < 24 || age > 70) {
      this.errorMessage = "L'âge du médecin doit être compris entre 24 et 70 ans.";
      return;
    }

    // Vérification du sexe
    if (this.sexe !== 'HOMME' && this.sexe !== 'FEMME') {
      this.errorMessage = 'Veuillez sélectionner un sexe valide.';
      return;
    }

    // Récupération de la spécialité sélectionnée
    const selectedSpecialite = this.specialites.find(
      s => s.id === Number(this.specialiteId)
    );

    if (!selectedSpecialite) {
      this.errorMessage = 'Veuillez sélectionner une spécialité valide.';
      return;
    }

    this.errorMessage = '';

    // Données envoyées au backend Spring Boot
    const doctorData = {
      nom: this.nom,
      prenom: this.prenom,
      sexe: this.sexe,
      dateNaissance: this.dateNaissance,
      email: this.email,
      motDePasse: this.motDePasse,
      confirmMotDePasse: this.confirmMotDePasse,
      specialite: {
        id: selectedSpecialite.id,
        nom: selectedSpecialite.nom
      },
      numeroOrdre: this.numeroOrdre,
      adresse: this.adresse.trim(),
      role: 'MEDECIN',
      approved: false
    };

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