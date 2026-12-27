import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { PortfolioApiService, Project } from './portfolio-api.service';

export type { Project };


@Injectable({
  providedIn: 'root'
})
export class ProjectService {
  private portfolioApi = inject(PortfolioApiService);

  getProjects(): Observable<Project[]> {
    return this.portfolioApi.getProjects();
  }

  getProject(id: number): Observable<Project> {
    return this.portfolioApi.getProject(id);
  }

  addProject(project: Omit<Project, 'id'>): Observable<Project> {
    return this.portfolioApi.createProject(project);
  }

  updateProject(id: number, project: Partial<Project>): Observable<Project> {
    return this.portfolioApi.updateProject(id, project);
  }

  deleteProject(id: number): Observable<void> {
    return this.portfolioApi.deleteProject(id);
  }
}