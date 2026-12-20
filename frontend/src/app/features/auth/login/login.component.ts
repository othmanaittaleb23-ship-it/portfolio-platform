import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthApiService } from '../../../core/services/auth-api.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {
  private authApi = inject(AuthApiService);
  private router = inject(Router);

  identifier = '';   // username ou email
  password = '';
  errorMessage = '';
  successMessage = '';
  isLoading = false;

  onLogin(): void {
    this.errorMessage = '';
    this.successMessage = '';

    if (!this.identifier.trim() || !this.password) {
      this.errorMessage = 'Veuillez remplir tous les champs.';
      return;
    }

    this.isLoading = true;

    this.authApi.login(this.identifier.trim(), this.password).subscribe({
      next: (response) => {
        this.isLoading = false;
        console.log('[LoginComponent] Connexion réussie, token reçu:', response.token);

        // Décoder le token pour connaître le rôle
        const isAdmin = this.authApi.isAdmin();
        console.log('[LoginComponent] Rôle extrait du JWT:', this.authApi.getRole(), '-> isAdmin:', isAdmin);

        this.successMessage = 'Connexion réussie ! Redirection...';

        setTimeout(() => {
          if (isAdmin) {
            this.router.navigate(['/admin']);
          } else {
            this.router.navigate(['/']);
          }
        }, 600);
      },
      error: (err) => {
        this.isLoading = false;
        console.error('[LoginComponent] Erreur de connexion:', err);

        // Message d'erreur selon le code HTTP
        if (err.status === 401 || err.status === 403) {
          this.errorMessage = 'Identifiant ou mot de passe incorrect.';
        } else if (err.status === 0) {
          this.errorMessage = 'Impossible de contacter le serveur. Vérifiez que le backend est démarré.';
        } else {
          this.errorMessage = err.error?.message || 'Une erreur est survenue. Réessayez.';
        }
      }
    });
  }
}
