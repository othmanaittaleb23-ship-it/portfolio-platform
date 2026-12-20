import { Injectable, signal, computed } from '@angular/core';

export interface User {
  id: string;
  username: string;
  email: string;
  role: 'visitor' | 'admin';
  createdAt: string;
  avatar?: string;
}

@Injectable({
  providedIn: 'root'
})
export class UserAuthService {
  private readonly USERS_STORAGE_KEY = 'oa_portfolio_users';
  private readonly CURRENT_USER_KEY = 'oa_portfolio_current_user';

  // Liste des utilisateurs enregistrés (avec persistance localStorage)
  private users = signal<User[]>(this.loadUsers());

  // Utilisateur actuellement connecté
  currentUser = signal<User | null>(this.loadCurrentUser());

  // Signal calculé indiquant si un utilisateur est connecté
  isLoggedIn = computed(() => !!this.currentUser());

  // Signal calculé indiquant si l'utilisateur connecté est admin
  isAdmin = computed(() => this.currentUser()?.role === 'admin');

  /**
   * Charger les utilisateurs depuis le localStorage ou initialiser avec des données démo
   */
  private loadUsers(): User[] {
    const saved = localStorage.getItem(this.USERS_STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Erreur chargement utilisateurs:', e);
      }
    }

    // Utilisateurs par défaut
    const defaultUsers: User[] = [
      {
        id: 'u-1',
        username: 'AlexTech',
        email: 'alex@example.com',
        role: 'visitor',
        createdAt: '01 Nov 2026',
        avatar: 'A'
      },
      {
        id: 'u-2',
        username: 'SarahDev',
        email: 'sarah@example.com',
        role: 'visitor',
        createdAt: '05 Nov 2026',
        avatar: 'S'
      },
      {
        id: 'admin-1',
        username: 'Othman (Admin)',
        email: 'othmanaittaleb23@gmail.com',
        role: 'admin',
        createdAt: '01 Jan 2026',
        avatar: 'OA'
      }
    ];
    localStorage.setItem(this.USERS_STORAGE_KEY, JSON.stringify(defaultUsers));
    return defaultUsers;
  }

  /**
   * Charger la session courante depuis le localStorage
   */
  private loadCurrentUser(): User | null {
    const saved = localStorage.getItem(this.CURRENT_USER_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Erreur chargement session courante:', e);
      }
    }
    return null;
  }

  /**
   * Sauvegarder la liste des utilisateurs
   */
  private saveUsers(users: User[]): void {
    this.users.set(users);
    localStorage.setItem(this.USERS_STORAGE_KEY, JSON.stringify(users));
  }

  /**
   * Obtenir tous les utilisateurs enregistrés
   */
  getAllUsers(): User[] {
    return this.users();
  }

  /**
   * Inscription d'un nouvel utilisateur (Visiteur)
   */
  register(username: string, email: string, password: string): { success: boolean; message: string; user?: User } {
    const trimmedUsername = username.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedUsername || !trimmedEmail || !password) {
      return { success: false, message: 'Tous les champs sont obligatoires.' };
    }

    if (password.length < 6) {
      return { success: false, message: 'Le mot de passe doit comporter au moins 6 caractères.' };
    }

    const currentUsers = this.users();

    // Vérifier si l'email ou le nom d'utilisateur est déjà utilisé
    const emailExists = currentUsers.some(u => u.email.toLowerCase() === trimmedEmail);
    if (emailExists) {
      return { success: false, message: 'Cette adresse email est déjà associée à un compte.' };
    }

    const usernameExists = currentUsers.some(u => u.username.toLowerCase() === trimmedUsername.toLowerCase());
    if (usernameExists) {
      return { success: false, message: 'Ce nom d\'utilisateur est déjà pris.' };
    }

    const newUser: User = {
      id: 'u-' + Date.now(),
      username: trimmedUsername,
      email: trimmedEmail,
      role: 'visitor',
      createdAt: new Date().toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }),
      avatar: trimmedUsername.substring(0, 2).toUpperCase()
    };

    const updated = [newUser, ...currentUsers];
    this.saveUsers(updated);

    // Connexion automatique après inscription
    this.setCurrentUser(newUser);

    return { success: true, message: 'Compte créé avec succès !', user: newUser };
  }

  /**
   * Connexion d'un utilisateur
   */
  login(identifier: string, password: string): { success: boolean; message: string; user?: User } {
    const idClean = identifier.trim().toLowerCase();

    // Mode admin rapide avec mot de passe master
    if (password === 'admin2026' && (idClean === 'admin' || idClean === 'othmanaittaleb23@gmail.com')) {
      let adminUser = this.users().find(u => u.role === 'admin');
      if (!adminUser) {
        adminUser = {
          id: 'admin-1',
          username: 'Othman (Admin)',
          email: 'othmanaittaleb23@gmail.com',
          role: 'admin',
          createdAt: '01 Jan 2026',
          avatar: 'OA'
        };
      }
      this.setCurrentUser(adminUser);
      localStorage.setItem('isAdmin', 'true');
      return { success: true, message: 'Connexion administrateur réussie !', user: adminUser };
    }

    const user = this.users().find(
      u => u.email.toLowerCase() === idClean || u.username.toLowerCase() === idClean
    );

    if (!user) {
      return { success: false, message: 'Identifiant ou mot de passe introuvable.' };
    }

    // Pour une application de portfolio frontend sans backend DB externe :
    // On valide la session si le mot de passe est renseigné
    if (!password || password.length < 4) {
      return { success: false, message: 'Veuillez saisir votre mot de passe.' };
    }

    this.setCurrentUser(user);
    if (user.role === 'admin') {
      localStorage.setItem('isAdmin', 'true');
    }
    return { success: true, message: `Bienvenue de retour, ${user.username} !`, user };
  }

  /**
   * Définir l'utilisateur connecté
   */
  private setCurrentUser(user: User): void {
    this.currentUser.set(user);
    localStorage.setItem(this.CURRENT_USER_KEY, JSON.stringify(user));
  }

  /**
   * Déconnexion
   */
  logout(): void {
    this.currentUser.set(null);
    localStorage.removeItem(this.CURRENT_USER_KEY);
    localStorage.removeItem('isAdmin');
  }

  /**
   * Supprimer un utilisateur (réservé à l'admin)
   */
  deleteUser(userId: string): void {
    const updated = this.users().filter(u => u.id !== userId);
    this.saveUsers(updated);

    if (this.currentUser()?.id === userId) {
      this.logout();
    }
  }
}
