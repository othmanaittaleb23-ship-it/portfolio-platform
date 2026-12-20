import { Routes } from '@angular/router';
import { adminGuard, authGuard } from './core/guards/auth.guard';
import { guestGuard } from './core/guards/guest.guard';

export const routes: Routes = [
  // ─── Page principale (single-page portfolio avec ancres) ─────────────────
  {
    path: '',
    loadComponent: () =>
      import('./features/home/home.component').then((m) => m.HomeComponent)
  },

  // ─── Authentification Visiteurs / Membres ─────────────────────────────────
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login.component').then((m) => m.LoginComponent),
    canActivate: [guestGuard] // Empêche un utilisateur connecté d'aller sur /login
  },
  {
    path: 'register',
    loadComponent: () =>
      import('./features/auth/register/register.component').then((m) => m.RegisterComponent),
    canActivate: [guestGuard] // Empêche un utilisateur connecté d'aller sur /register
  },

  // ─── Blog (accessible à tous) ─────────────────────────────────────────────
  {
    path: 'blog',
    loadComponent: () =>
      import('./features/blog/blog.component').then((m) => m.BlogComponent)
  },

  // ─── Espace Admin (réservé ROLE_ADMIN) ───────────────────────────────────
  {
    path: 'admin',
    loadComponent: () =>
      import('./features/admin/admin.component').then((m) => m.AdminComponent),
    canActivate: [adminGuard] // Vérifie token valide + rôle ROLE_ADMIN
  },

  // ─── Wildcard → retour à l'accueil ───────────────────────────────────────
  { path: '**', redirectTo: '' }
];
