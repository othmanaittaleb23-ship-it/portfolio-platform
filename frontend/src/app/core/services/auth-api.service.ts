import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

export interface AuthResponse {
  token: string;
  role?: string;
  roles?: string[];
  username?: string;
}

export interface DecodedToken {
  sub: string;           // username ou email
  roles?: (string | { authority: string })[];      // ex: ["ROLE_ADMIN"]
  authorities?: (string | { authority: string })[]; // format Spring Security
  role?: string;         // format simplifié possible
  exp?: number;          // expiration timestamp
  iat?: number;
}

@Injectable({
  providedIn: 'root'
})
export class AuthApiService {
  private http = inject(HttpClient);

  // Point d'entrée unique via API Gateway
  private apiUrl = 'http://localhost:8085/api/auth'; // <-- Changé
  private readonly TOKEN_KEY = 'jwt_token';
  private readonly ROLE_KEY = 'user_role';
  private readonly ADMIN_EMAIL = 'admin@portfolio.com';

  // ─── LOGIN ───────────────────────────────────────────────────────────────
  login(email: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, {
      email,
      password
    }).pipe(
      tap(response => {
        if (response?.token) {
          localStorage.setItem(this.TOKEN_KEY, response.token);
          const responseRole = response.role ?? response.roles?.[0];
          if (responseRole) {
            localStorage.setItem(this.ROLE_KEY, responseRole);
          } else {
            localStorage.removeItem(this.ROLE_KEY);
          }
          console.log('[AuthApiService] Token JWT sauvegardé.');
        }
      })
    );
  }

  // ─── REGISTER ────────────────────────────────────────────────────────────
  register(userData: { username: string; email: string; password: string }): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, userData).pipe(
      tap(response => {
        if (response?.token) {
          localStorage.setItem(this.TOKEN_KEY, response.token);
          console.log('[AuthApiService] Compte créé et token sauvegardé.');
        }
      })
    );
  }

  // ─── LOGOUT ──────────────────────────────────────────────────────────────
  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.ROLE_KEY);
    console.log('[AuthApiService] Token JWT supprimé, utilisateur déconnecté.');
  }

  // ─── TOKEN ───────────────────────────────────────────────────────────────
  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  // ─── DECODE JWT ──────────────────────────────────────────────────────────
  /**
   * Décode la partie payload du token JWT (base64url → JSON).
   * Fonctionne côté client sans librairie externe.
   */
  decodeToken(): DecodedToken | null {
    const token = this.getToken();
    if (!token) return null;

    try {
      const parts = token.split('.');
      if (parts.length !== 3) return null;

      // base64url → base64 standard → décoder
      const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
      const jsonStr = atob(base64);
      return JSON.parse(jsonStr) as DecodedToken;
    } catch (err) {
      console.error('[AuthApiService] Impossible de décoder le token JWT :', err);
      return null;
    }
  }

  // ─── RÔLE ────────────────────────────────────────────────────────────────
  /**
   * Extrait le rôle depuis le token JWT décodé.
   * Supporte plusieurs formats de réponse Spring Boot :
   *   - { roles: ["ROLE_ADMIN"] }
   *   - { authorities: [{ authority: "ROLE_ADMIN" }] }
   *   - { role: "ROLE_ADMIN" }
   */
  getRole(): string | null {
    const decoded = this.decodeToken();
    if (!decoded) return null;

    // Format 1 : tableau roles (chaînes ou objets { authority })
    if (Array.isArray(decoded.roles) && decoded.roles.length > 0) {
      const first = decoded.roles[0];
      return typeof first === 'string' ? first : first?.authority ?? null;
    }

    // Format 2 : tableau authorities (Spring Security : chaînes ou objets { authority })
    if (Array.isArray(decoded.authorities) && decoded.authorities.length > 0) {
      const first = decoded.authorities[0];
      return typeof first === 'string' ? first : first?.authority ?? null;
    }

    // Format 3 : champ role simple
    if (decoded.role) {
      return decoded.role;
    }

    // Format 4 : rôle retourné dans la réponse JSON de login
    const storedRole = localStorage.getItem(this.ROLE_KEY);
    if (storedRole) {
      return storedRole;
    }

    // Fallback : si le backend Spring Boot ne met pas encore le claim "role" dans le JWT
    // (ex: payload { sub: "admin@portfolio.com", iat, exp })
    if (decoded.sub?.toLowerCase() === this.ADMIN_EMAIL) {
      return 'ROLE_ADMIN';
    }

    return null;
  }

  // ─── IS ADMIN ────────────────────────────────────────────────────────────
  isAdmin(): boolean {
    const decoded = this.decodeToken();
    if (!decoded) return false;

    const hasAdminInList = (list?: (string | { authority: string })[]): boolean =>
      Array.isArray(list) &&
      list.some(item => {
        const val = typeof item === 'string' ? item : item?.authority;
        return val === 'ROLE_ADMIN' || val === 'ADMIN';
      });

    if (
      hasAdminInList(decoded.roles) ||
      hasAdminInList(decoded.authorities) ||
      decoded.role === 'ROLE_ADMIN' ||
      decoded.role === 'ADMIN'
    ) {
      return true;
    }

    const storedRole = localStorage.getItem(this.ROLE_KEY);
    if (storedRole === 'ROLE_ADMIN' || storedRole === 'ADMIN') {
      return true;
    }

    // Fallback si le JWT backend contient uniquement sub = admin@portfolio.com
    return decoded.sub?.toLowerCase() === this.ADMIN_EMAIL;
  }

  // ─── IS AUTHENTICATED ────────────────────────────────────────────────────
  /**
   * Vérifie si un token valide (non expiré) existe en localStorage.
   */
  isAuthenticated(): boolean {
    const token = this.getToken();
    if (!token) return false;

    const decoded = this.decodeToken();
    if (!decoded) return false;

    // Vérifier l'expiration si le champ exp est présent
    if (decoded.exp) {
      const now = Math.floor(Date.now() / 1000);
      if (decoded.exp < now) {
        // Token expiré → on le supprime automatiquement
        this.logout();
        return false;
      }
    }

    return true;
  }

  // ─── GET USERNAME ────────────────────────────────────────────────────────
  getUsername(): string | null {
    const decoded = this.decodeToken();
    return decoded?.sub ?? null;
  }
}
