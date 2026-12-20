import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Project {
  id: number;
  title: string;
  category: string;
  description: string;
  technologies: string[];
  github_url?: string;
  demo_url?: string;
  youtube_video_id?: string;
  is_featured: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface Skill {
  id: number;
  category: string;
  name: string;
  level: string;
  icon_svg_type?: string;
}

export interface Experience {
  id: number;
  period: string;
  role: string;
  company: string;
  location?: string;
  description: string;
  technologies: string[];
}

export interface Certification {
  id: number;
  title: string;
  issuer: string;
  category: string;
  date: string;
}

@Injectable({
  providedIn: 'root'
})
export class PortfolioApiService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8085/api/portfolio'; // <-- Changé // Point d'entrée unique (Gateway)

  // --- Projets ---
  getProjects(): Observable<Project[]> {
    return this.http.get<Project[]>(`${this.apiUrl}/projects`);
  }

  getProject(id: number): Observable<Project> {
    return this.http.get<Project>(`${this.apiUrl}/projects/${id}`);
  }

  createProject(project: Omit<Project, 'id'>): Observable<Project> {
    return this.http.post<Project>(`${this.apiUrl}/projects`, project);
  }

  updateProject(id: number, project: Partial<Project>): Observable<Project> {
    return this.http.put<Project>(`${this.apiUrl}/projects/${id}`, project);
  }

  deleteProject(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/projects/${id}`);
  }

  // --- Compétences ---
  getSkills(): Observable<Skill[]> {
    return this.http.get<Skill[]>(`${this.apiUrl}/skills`);
  }

  // --- Expériences ---
  getExperiences(): Observable<Experience[]> {
    return this.http.get<Experience[]>(`${this.apiUrl}/experiences`);
  }

  // --- Certifications ---
  getCertifications(): Observable<Certification[]> {
    return this.http.get<Certification[]>(`${this.apiUrl}/certifications`);
  }
}