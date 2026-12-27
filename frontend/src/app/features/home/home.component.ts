import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { HomeDataService } from '../../core/services/home-data.service';
import { ProjectService, Project } from '../../core/services/project.service';
import { BlogApiService, Article, Comment } from '../../core/services/blog-api.service';
import { AuthApiService } from '../../core/services/auth-api.service';
import { ContactMessageService } from '../../core/services/contact-message.service';
import { ContactApiService } from '../../core/services/contact-api.service';


export interface ServiceItem {
  number: string;
  title: string;
  description: string;
  icon: string;
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterLink],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss'
})
export class HomeComponent implements OnInit {
  private homeService = inject(HomeDataService);
  private projectService = inject(ProjectService);
  private blogApi = inject(BlogApiService);
  authApi = inject(AuthApiService);
  private fb = inject(FormBuilder);
  private sanitizer = inject(DomSanitizer);
  private contactApi = inject(ContactApiService);
  

  profile = this.homeService.getProfileSignal();
  projects = signal<Project[]>([]);
  articles = signal<Article[]>([]);
  comments: { [articleId: number]: Comment[] } = {};
  likedArticles: { [articleId: number]: boolean } = {};
  isBlogLoading = true;
  blogError: string | null = null;

  newAuthor: { [key: number]: string } = {};
  newCommentContent: { [key: number]: string } = {};

  contactForm: FormGroup = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    subject: ['', [Validators.required, Validators.minLength(4)]],
    message: ['', [Validators.required, Validators.minLength(10)]]
  });

  isSubmitting = false;
  submitSuccess = false;
  activeVideoId: string | null = null;

  services: ServiceItem[] = [
    { number: '01', title: 'Web Development', description: 'Designing modern, dynamic, and responsive single-page applications with Angular and TypeScript.', icon: 'bi-code-slash' },
    { number: '02', title: 'Backend Development', description: 'Developing robust, secure, and scalable architectures based on Java and Spring Boot.', icon: 'bi-hdd-network' },
    { number: '03', title: 'Database Management', description: 'Modeling, optimizing queries, and managing relational data with PostgreSQL and MySQL.', icon: 'bi-database' },
    { number: '04', title: 'API Integration', description: 'Creating and consuming secure RESTful APIs with JWT, OAuth2, and Swagger authentication.', icon: 'bi-braces' },
    { number: '05', title: 'Cloud & DevOps', description: 'Docker containerization, automated CI/CD pipelines, and production environment deployments.', icon: 'bi-cloud-check' },
    { number: '06', title: 'UI/UX & Responsive', description: 'Pixel-perfect integration honoring dark mode, fluid animations, and mobile responsiveness.', icon: 'bi-palette' }
  ];

  stats = [
    { value: '08+', label: 'TECHNOLOGIES' },
    { value: '03+', label: 'PROJECT CONCEPTS' },
    { value: '100%', label: 'PASSION TO LEARN' },
    { value: '01+', label: 'GOAL: YOUR TEAM' }
  ];

  currentYear = new Date().getFullYear();

  ngOnInit(): void {
    // Charger les projets depuis l'API
    this.projectService.getProjects().subscribe({
      next: (data) => this.projects.set(data),
      error: (err) => console.error('Erreur chargement projets', err)
    });

    // Charger les articles du blog
    this.loadBlogArticles();
  }

  loadBlogArticles(): void {
    this.isBlogLoading = true;
    this.blogError = null;
    this.blogApi.getArticles().subscribe({
      next: (data) => {
        this.articles.set(data);
        this.isBlogLoading = false;
        data.forEach((article) => this.loadComments(article.id));
      },
      error: (err) => {
        console.error('[HomeComponent] Erreur lors du chargement des articles:', err);
        this.blogError = 'Impossible de charger les articles du blog.';
        this.isBlogLoading = false;
      }
    });
  }

  loadComments(articleId: number): void {
    this.blogApi.getComments(articleId).subscribe({
      next: (data) => {
        this.comments[articleId] = data;
      },
      error: (err) => console.error('[HomeComponent] Erreur chargement commentaires:', err)
    });
  }

  getSafeYoutubeUrl(videoId: string): SafeResourceUrl {
    return this.sanitizer.bypassSecurityTrustResourceUrl(
      `https://www.youtube.com/embed/${videoId}?rel=0&modestbranding=1`
    );
  }

  openVideo(videoId: string, event?: Event): void {
    if (event) event.preventDefault();
    this.activeVideoId = videoId;
    document.body.style.overflow = 'hidden';
  }

  closeVideo(): void {
    this.activeVideoId = null;
    document.body.style.overflow = '';
  }

  onLike(articleId: number): void {
    this.blogApi.likeArticle(articleId).subscribe({
      next: (response) => {
        this.likedArticles[articleId] = !this.likedArticles[articleId];
        this.articles.update((list) =>
          list.map((a) => (a.id === articleId ? { ...a, likes: response.likes } : a))
        );
      },
      error: (err) => console.error('[HomeComponent] Erreur lors du like:', err)
    });
  }

  onAddComment(articleId: number): void {
    const username = this.authApi.isAuthenticated() ? this.authApi.getUsername() : null;
    const author = username || this.newAuthor[articleId]?.trim() || 'Visiteur';
    const content = this.newCommentContent[articleId];

    if (content && content.trim()) {
      this.blogApi.addComment(articleId, { author, content: content.trim() }).subscribe({
        next: (newComment) => {
          if (!this.comments[articleId]) {
            this.comments[articleId] = [];
          }
          this.comments[articleId].unshift(newComment);
          this.newCommentContent[articleId] = '';
        },
        error: (err) => console.error('[HomeComponent] Erreur ajout commentaire:', err)
      });
    }
  }

  onSubmitContact(): void {
  if (this.contactForm.valid) {
    this.isSubmitting = true;
    const { name, email, subject, message } = this.contactForm.value;
    
    this.contactApi.sendMessage({ name, email, subject, message }).subscribe({
      next: () => {
        this.isSubmitting = false;
        this.submitSuccess = true;
        this.contactForm.reset();
        setTimeout(() => { this.submitSuccess = false; }, 6000);
      },
      error: (err: any) => {
        this.isSubmitting = false;
        console.error('Erreur envoi message', err);
      }
    });
  } else {
    this.contactForm.markAllAsTouched();
  }
}



  scrollToTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  scrollTo(id: string): void {
    const el = document.getElementById(id);
    if (el) {
      const offset = 64;
      const top = el.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  }
}