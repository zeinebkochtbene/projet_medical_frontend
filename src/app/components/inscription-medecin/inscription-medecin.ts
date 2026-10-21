import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink,Router } from '@angular/router';
import { Auth } from '../../services/auth';
import { CommonModule } from '@angular/common';
@Component({
  selector: 'app-inscription-medecin',
  imports: [RouterLink,FormsModule,CommonModule],
  templateUrl: './inscription-medecin.html',
  styleUrl: './inscription-medecin.css',
})
export class InscriptionMedecin {
  nom = '';
  prenom = '';
  email = '';
  motDePasse = '';
  confirmMotDePasse = '';
  specialiteId: number | null = null;
  numeroOrdre = '';
  errorMessage = '';

  constructor(private authService: Auth, private router: Router) {}

  onSignup() {

    if (!this.nom || !this.prenom || !this.email || !this.motDePasse || !this.confirmMotDePasse || !this.specialiteId || !this.numeroOrdre) {
    this.errorMessage = "Veuillez remplir tous les champs ";
    return; // Stoppe l'exécution, la requête ne partira pas vers le backend
      }

      // 2. Vérification des mots de passe
      if (this.motDePasse !== this.confirmMotDePasse) {
        this.errorMessage = "Les mots de passe ne correspondent pas.";
        return;
      }

      // Réinitialisation du message d'erreur si tout est OK
      this.errorMessage = '';

    const doctorData = {
      nom: this.nom,
      prenom: this.prenom,
      email: this.email,
      motDePasse: this.motDePasse,
      confirmMotDePasse: this.confirmMotDePasse,
      specialiteId: this.specialiteId,
      numeroOrdre: this.numeroOrdre,
      role: 'MEDECIN' // On force le rôle pour correspondre à ton entité
    };

    this.authService.signupMedecin(doctorData).subscribe({
      next: (response) => {
        console.log('Inscription réussie :', response);
        this.router.navigate(['/login']);
      },
      error: (err) => {
        console.error("Erreur lors de l'inscription", err);
        this.errorMessage = err.error?.message || err.error || "Une erreur est survenue.";
      }
    });
  }
}
