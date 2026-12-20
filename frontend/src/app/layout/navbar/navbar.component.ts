import { Component, HostListener, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { AuthApiService } from '../../core/services/auth-api.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.scss'
})
export class NavbarComponent {
  private router = inject(Router);

  // AuthApiService : gère l'authentification backend (JWT)
  authApi = inject(AuthApiService);

  /** Menu mobile ouvert/fermé */
  isMobileMenuOpen = false;

  /** Menu utilisateur dropdown ouvert/fermé */
  isUserMenuOpen = false;

  /** La navbar devient "scrollée" après 60px pour le fond translucide */
  isScrolled = false;

  @HostListener('window:scroll')
  onScroll(): void {
    this.isScrolled = window.scrollY > 60;
  }

  toggleMobileMenu(): void {
    this.isMobileMenuOpen = !this.isMobileMenuOpen;
    document.body.style.overflow = this.isMobileMenuOpen ? 'hidden' : '';
  }

  closeMobileMenu(): void {
    this.isMobileMenuOpen = false;
    document.body.style.overflow = '';
  }

  toggleUserMenu(): void {
    this.isUserMenuOpen = !this.isUserMenuOpen;
  }

  closeUserMenu(): void {
    this.isUserMenuOpen = false;
  }

  /**
   * Déconnexion : supprime le token JWT et redirige vers l'accueil.
   */
  logout(): void {
    this.authApi.logout();
    this.closeUserMenu();
    this.router.navigate(['/']);
  }

  /**
   * Smooth scroll vers une ancre de section.
   */
  scrollToSection(sectionId: string, event: Event): void {
    event.preventDefault();
    this.closeMobileMenu();

    const isHomePage = this.router.url === '/' || this.router.url === '';

    if (isHomePage) {
      const el = document.getElementById(sectionId);
      if (el) {
        const navbarHeight = 64;
        const top = el.getBoundingClientRect().top + window.scrollY - navbarHeight;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    } else {
      this.router.navigate(['/']).then(() => {
        setTimeout(() => {
          const el = document.getElementById(sectionId);
          if (el) {
            const navbarHeight = 64;
            const top = el.getBoundingClientRect().top + window.scrollY - navbarHeight;
            window.scrollTo({ top, behavior: 'smooth' });
          }
        }, 100);
      });
    }
  }

  /** Ouvrir le lien "Let's Talk" (scroll vers contact) */
  goToContact(event: Event): void {
    this.scrollToSection('contact', event);
  }
}
