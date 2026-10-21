import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Auth } from '../../services/auth'; 
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
@Component({
  selector: 'app-login',
  imports: [RouterLink,FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  email='';
  motDePasse='';
  errorMessage = '';
  selectedRole = 'MEDECIN';
  constructor(private authService: Auth, private router: Router) {}
  selectRole(role: string) {
    this.selectedRole = role;
  }
  onLogin() {
    this.errorMessage = '';
    const credentials = { email: this.email, motDePasse: this.motDePasse };

    this.authService.login(credentials).subscribe({
      next: (response) => {
        // 1. Le bouton choisi doit correspondre au vrai rôle du compte
        if (response.role !== this.selectedRole) {
          this.errorMessage =
            this.selectedRole === 'ADMIN'
              ? "Ce compte n'est pas un compte administrateur."
              : "Ce compte n'est pas un compte médecin.";
          return; // on ne garde rien, on ne redirige pas
        }

        localStorage.setItem('currentUser', JSON.stringify(response));

        // 2. On redirige selon le rôle renvoyé par le back, jamais selon le bouton
        if (response.role === 'ADMIN') {
          this.router.navigate(['/admin']);
        } else if (response.role === 'MEDECIN') {
          this.router.navigate(['/medecin']);
        }
      },
      error: (err) => {
        console.error('Erreur de connexion', err);
        this.errorMessage =
          err.status === 401
            ? 'E-mail ou mot de passe incorrect.'
            : 'Une erreur est survenue. Réessaie.';
      },
    });
  }

}
