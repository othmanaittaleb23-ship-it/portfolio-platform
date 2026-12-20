import { Injectable, signal } from '@angular/core';

export interface Project {
  id: number;
  title: string;
  category: string;
  description: string;
  technologies: string[];
  githubUrl?: string;
  demoUrl?: string;
  youtubeVideoId?: string;
}

@Injectable({
  providedIn: 'root'
})
export class ProjectService {
  private readonly STORAGE_KEY = 'oa_portfolio_projects';
  private projectsSignal = signal<Project[]>(this.loadProjects());

  private loadProjects(): Project[] {
    const saved = localStorage.getItem(this.STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Erreur chargement projets:', e);
      }
    }

    const defaultProjects: Project[] = [
      {
        id: 1,
        title: 'Intelligent Complaints Management Platform',
        category: 'End-of-Studies Internship - DXC Technology',
        description: 'End-to-end customer complaints management system featuring facial recognition authentication, AI-powered processing, and real-time analytical dashboards.',
        technologies: ['Spring Boot', 'Angular', 'PostgreSQL', 'Docker', 'Python ML'],
        githubUrl: 'https://github.com/othmanaittaleb23-ship-it',
        youtubeVideoId: 'dQw4w9WgXcQ'
      },
      {
        id: 2,
        title: 'Web Project Management Platform',
        category: 'Full-Stack Internship - SNRT',
        description: 'Web application for IT project tracking, agile sprint management, task assignment, and real-time team analytics.',
        technologies: ['Spring Boot', 'React', 'TailwindCSS', 'MySQL'],
        githubUrl: 'https://github.com/othmanaittaleb23-ship-it',
        youtubeVideoId: ''
      },
      {
        id: 3,
        title: 'Event-Driven Microservices Architecture',
        category: 'Personal Project & Research',
        description: 'Distributed architecture built with Spring Cloud, Apache Kafka for asynchronous event streaming, and a centralized API Gateway.',
        technologies: ['Spring Cloud', 'Apache Kafka', 'Docker', 'Angular'],
        githubUrl: 'https://github.com/othmanaittaleb23-ship-it',
        youtubeVideoId: ''
      }
    ];

    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(defaultProjects));
    return defaultProjects;
  }

  private saveProjects(projects: Project[]): void {
    this.projectsSignal.set(projects);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(projects));
  }

  getProjectsSignal() {
    return this.projectsSignal;
  }

  getProjects(): Project[] {
    return this.projectsSignal();
  }

  getProjectById(id: number): Project | undefined {
    return this.projectsSignal().find(p => p.id === id);
  }

  addProject(projectData: Omit<Project, 'id'>): Project {
    const current = this.projectsSignal();
    const newId = current.length > 0 ? Math.max(...current.map(p => p.id)) + 1 : 1;
    const newProject: Project = { ...projectData, id: newId };
    const updated = [newProject, ...current];
    this.saveProjects(updated);
    return newProject;
  }

  updateProject(id: number, updatedFields: Partial<Project>): void {
    const updated = this.projectsSignal().map(p => {
      if (p.id === id) {
        return { ...p, ...updatedFields };
      }
      return p;
    });
    this.saveProjects(updated);
  }

  deleteProject(id: number): void {
    const updated = this.projectsSignal().filter(p => p.id !== id);
    this.saveProjects(updated);
  }
}
