import { Component } from '@angular/core';
import { PasswordResetService } from '../services/password-reset';
import { Router,RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-forgot-password',
  imports: [FormsModule,RouterLink],
  templateUrl: './forgot-password.html',
  styleUrls: ['./forgot-password.css'],
})
export class ForgotPassword {
 // Navigation steps: 1 = Ask for Email, 2 = Code + New Password Form
  step: number = 1; 
  
  // Form Models
  email: string = '';
  code: string = '';
  motDePasse: string = '';
  confirmPassword: string = '';

  // Feedback states
  errorMessage: string = '';
  successMessage: string = '';
  isLoading: boolean = false;

  constructor(
    private resetService: PasswordResetService,
    private router: Router
  ) {}

  onRequestCode(): void {
    console.log(this.email)
    if (!this.email) return;
    
    this.isLoading = true;
    this.errorMessage = '';
    
    this.resetService.forgotPassword(this.email).subscribe({
      next: (res) => {
        this.isLoading = false;
        this.successMessage = res.message;
        this.step = 2; // Move to the input code & password step
      },
      error: (err) => {
        this.isLoading = false;
        // Even if account doesn't exist, handling standard message safely
        this.errorMessage = err.error?.message || "Une erreur est survenue.";
      }
    });
  }

  onResetPassword(): void {
    console.log(this.confirmPassword)
    if (this.motDePasse != this.confirmPassword) {
      this.errorMessage = "Les mots de passe ne correspondent pas.";
      return;
    }

    this.isLoading = true;
    this.errorMessage = '';

    // Matches your ResetPasswordRequestDTO format
    const payload = {
      email: this.email,
      code: this.code,
      motDePasse: this.motDePasse
    };
    console.log(payload)
    this.resetService.resetPassword(payload).subscribe({
      next: (res) => {
        this.isLoading = false;
        alert(res.message); // Visual confirmation
        this.router.navigate(['/login']); // Redirect back to login panel
      },
      error: (err) => {
        this.isLoading = false;
        this.errorMessage = err.error?.message || "Code invalide ou expiré.";
      }
    });
  }
}
