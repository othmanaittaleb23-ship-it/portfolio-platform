import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthApiService } from '../services/auth-api.service';

/**
 * AuthGuard — Protège les routes réservées aux utilisateurs connectés (ex: /admin).
 * - Si le token JWT est valide → laisse passer
 * - Sinon → redirige vers /login
 *
 * Pour une protection admin spécifique, utiliser adminGuard.
 */
export const authGuard: CanActivateFn = (_route, _state) => {
  const authApi = inject(AuthApiService);
  const router = inject(Router);

  if (authApi.isAuthenticated()) {
    return true;
  }

  // Redirige vers /login (pas vers / pour éviter les boucles)
  router.navigate(['/login']);
  return false;
};

/**
 * AdminGuard — Protège les routes réservées aux administrateurs.
 * - Si connecté ET role ROLE_ADMIN → laisse passer
 * - Si connecté mais pas admin → redirige vers /
 * - Si non connecté → redirige vers /login
 */
export const adminGuard: CanActivateFn = (_route, _state) => {
  const authApi = inject(AuthApiService);
  const router = inject(Router);

  if (!authApi.isAuthenticated()) {
    router.navigate(['/login']);
    return false;
  }

  if (authApi.isAdmin()) {
    return true;
  }

  // Connecté mais pas admin → retour à l'accueil
  router.navigate(['/']);
  return false;
};
