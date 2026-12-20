import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthApiService } from '../services/auth-api.service';

/**
 * GuestGuard — Empêche un utilisateur déjà connecté d'accéder à /login ou /register.
 * - Si connecté ET admin → redirige vers /admin
 * - Si connecté ET visiteur → redirige vers /
 * - Si non connecté → laisse passer
 */
export const guestGuard: CanActivateFn = (_route, _state) => {
  const authApi = inject(AuthApiService);
  const router = inject(Router);

  if (authApi.isAuthenticated()) {
    // Redirection intelligente selon le rôle
    if (authApi.isAdmin()) {
      router.navigate(['/admin']);
    } else {
      router.navigate(['/']);
    }
    return false;
  }

  return true;
};
