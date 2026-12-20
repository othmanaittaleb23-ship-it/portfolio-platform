import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { PortfolioApiService, Project } from '../../core/services/portfolio-api.service';

@Component({
  selector: 'app-projects',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './projects.component.html',
  styleUrl: './projects.component.scss'
})
export class ProjectsComponent implements OnInit {
  private portfolioApi = inject(PortfolioApiService);
  private sanitizer = inject(DomSanitizer);

  projects: Project[] = [];
  isLoading: boolean = true;
  error: string | null = null;

  ngOnInit(): void {
    this.portfolioApi.getProjects().subscribe({
      next: (data) => {
        this.projects = data;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Erreur lors du chargement des projets', err);
        this.error = 'Impossible de charger les projets.';
        this.isLoading = false;
      }
    });
  }

  getSafeYoutubeUrl(videoId: string): SafeResourceUrl {
    return this.sanitizer.bypassSecurityTrustResourceUrl(
      `https://www.youtube.com/embed/${videoId}`
    );
  }
}