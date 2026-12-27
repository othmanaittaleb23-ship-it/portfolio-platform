import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthApiService } from '../../../core/services/auth-api.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrl: './register.component.scss'
})
export class RegisterComponent {
  private authApi = inject(AuthApiService);
  private router = inject(Router);

  firstName: string = '';
  lastName: string = '';
  email: string = '';
  password: string = '';
  confirmPassword: string = '';
  errorMessage: string | null = null;
  successMessage: string | null = null;
  isLoading: boolean = false;

  onSubmit(): void {
    this.errorMessage = null;

    // Validation côté client
    if (!this.firstName.trim() || !this.lastName.trim()) {
      this.errorMessage = 'Le prénom et le nom sont obligatoires.';
      return;
    }
    if (!this.email.trim() || !this.email.includes('@')) {
      this.errorMessage = 'Veuillez entrer un email valide.';
      return;
    }
    if (this.password.length < 8) {
      this.errorMessage = 'Le mot de passe doit contenir au moins 8 caractères.';
      return;
    }
    if (this.password !== this.confirmPassword) {
      this.errorMessage = 'Les mots de passe ne correspondent pas.';
      return;
    }

    this.isLoading = true;

    // Appel à l'API avec les bons champs
    this.authApi.register({
      firstName: this.firstName.trim(),
      lastName: this.lastName.trim(),
      email: this.email.trim(),
      password: this.password
    }).subscribe({
      next: () => {
        this.isLoading = false;
        this.router.navigate(['/admin']);
      },
      error: (err) => {
        this.isLoading = false;
        console.error('[RegisterComponent] Erreur:', err);
        if (err.status === 400) {
          this.errorMessage = 'Données invalides. Vérifiez vos informations.';
        } else if (err.status === 409) {
          this.errorMessage = 'Un compte avec cet email existe déjà.';
        } else {
          this.errorMessage = 'Erreur lors de l\'inscription. Veuillez réessayer.';
        }
      }
    });
  }
}