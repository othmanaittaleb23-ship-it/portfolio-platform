import { Injectable, signal } from '@angular/core';

export interface ProfileData {
  fullName: string;
  title: string;
  specialties: string[];
  bio: string;
  github: string;
  linkedin: string;
  email: string;
  location?: string;
  status?: string;
  openness?: string;
  profileImageUrl?: string; // <-- Ajouté ici
}

@Injectable({
  providedIn: 'root'
})
export class HomeDataService {
  private readonly STORAGE_KEY = 'oa_portfolio_profile';
  private profileSignal = signal<ProfileData>(this.loadProfile());

  private loadProfile(): ProfileData {
    const saved = localStorage.getItem(this.STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Erreur chargement profil:', e);
      }
    }

    const defaultProfile: ProfileData = {
      fullName: 'Othman Aït Taleb',
      title: 'Full Stack Developer',
      specialties: ['Java Spring Boot', 'Angular', 'Distributed Architectures', 'DevOps'],
      bio: 'Ingénieur en génie informatique, spécialisé dans la conception d’applications robustes avec Angular & Spring Boot.',
      github: 'https://github.com/othmanaittaleb23-ship-it',
      linkedin: 'https://linkedin.com/in/othman-ait-taleb-074199368',
      email: 'othmanaittaleb23@gmail.com',
      location: 'Rabat, Morocco',
      status: 'Seeking employment',
      openness: 'Open to opportunities',
      profileImageUrl: 'profile.png'
    };

    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(defaultProfile));
    return defaultProfile;
  }

  getProfileSignal() {
    return this.profileSignal;
  }

  getProfile(): ProfileData {
    return this.profileSignal();
  }

  updateProfile(newData: Partial<ProfileData>): void {
    const updated = { ...this.profileSignal(), ...newData };
    this.profileSignal.set(updated);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(updated));
  }
}