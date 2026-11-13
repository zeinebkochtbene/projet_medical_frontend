import { Component } from '@angular/core';

import { NavigationEnd, RouterLink } from '@angular/router';
import { Auth } from '../../services/auth'; 
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { filter } from 'rxjs';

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

  constructor(private router: Router,private authService: Auth) {

  }
  selectRole(role: string) {
    this.selectedRole = role;
  }
 onLogin() {
  this.errorMessage = '';
  const credentials = { email: this.email, motDePasse: this.motDePasse };

  this.authService.login(credentials).subscribe({
    next: (response) => {
      if (response.role !== this.selectedRole) {
        this.errorMessage =
          this.selectedRole === 'ADMIN'
            ? "Ce compte n'est pas un compte administrateur."
            : "Ce compte n'est pas un compte médecin.";
        return; 
      }

      // 2. Store the JWT token + user profile
      this.authService.saveSession(response);

      // 3. Redirect according to the role returned by the backend
      if (response.role === 'ADMIN') {
        this.router.navigate(['/admin']);
      } else if (response.role === 'MEDECIN') {
        this.router.navigate(['/medecin']);
      }
    },
   error: (err) => {
  console.error('Erreur complète :', err);
  console.log('Status :', err.status);
  console.log('URL :', err.url);
  console.log('Réponse :', err.error);

  this.errorMessage = err.error.message;
}
  });
}


}
