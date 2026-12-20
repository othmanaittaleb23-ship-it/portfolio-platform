import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class AdminAuthService {
  // Par défaut, la console d'administration est verrouillée
  isAuthenticated = signal<boolean>(false);

  login(password: string): boolean {
    if (password === 'admin2026') {
      this.isAuthenticated.set(true);
      sessionStorage.setItem('isAdminSession', 'true');
      return true;
    }
    return false;
  }

  logout(): void {
    this.isAuthenticated.set(false);
    sessionStorage.removeItem('isAdminSession');
    localStorage.removeItem('isAdmin');
  }

  checkAuth(): boolean {
    const isSaved = sessionStorage.getItem('isAdminSession') === 'true';
    this.isAuthenticated.set(isSaved);
    return isSaved;
  }
}
