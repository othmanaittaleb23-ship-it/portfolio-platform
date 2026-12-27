import { Component, OnInit, inject, signal, ChangeDetectorRef} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AdminAuthService } from '../../core/services/admin-auth.service';
import { AuthApiService } from '../../core/services/auth-api.service';
import { ProjectService, Project } from '../../core/services/project.service';
import { BlogDataService, BlogPost } from '../../core/services/blog-data.service';
import { HomeDataService, ProfileData } from '../../core/services/home-data.service';
import { ContactMessageService } from '../../core/services/contact-message.service';
import { UserAuthService, User } from '../../core/services/user-auth.service';
import { MediaApiService } from '../../core/services/media-api.service';
import { ContactApiService, ContactMessage } from '../../core/services/contact-api.service';


type AdminTab = 'dashboard' | 'profile' | 'projects' | 'blog' | 'messages' | 'users';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.scss'
})
export class AdminComponent implements OnInit {
  authService = inject(AdminAuthService);
  userAuthService = inject(UserAuthService);
  projectService = inject(ProjectService);
  blogService = inject(BlogDataService);
  homeService = inject(HomeDataService);
  contactApi = inject(ContactApiService);
  mediaApi = inject(MediaApiService);
  authApi = inject(AuthApiService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);

  uploadedImageUrl: string | null = null;
  passwordInput: string = '';
  emailInput: string = 'admin@portfolio.com';
  loginError: boolean = false;
  isLoading: boolean = false;
  activeTab: AdminTab = 'dashboard';
  toastMessage: string | null = null;
  toastType: 'success' | 'error' = 'success';

  profileForm: ProfileData = {
    fullName: '', title: '', specialties: [], bio: '',
    github: '', linkedin: '', email: '', location: '', status: '', openness: ''
  };
  specialtiesInput: string = '';

  projects = signal<Project[]>([]);
  isEditingProject: boolean = false;
  editingProjectId: number | null = null;
  projectForm: {
    title: string;
    category: string;
    description: string;
    technologies: string;
    github_url: string;
    demo_url: string;
    youtube_video_id: string;
  } = {
    title: '', category: '', description: '', technologies: '',
    github_url: '', demo_url: '', youtube_video_id: ''
  };

  posts = this.blogService.getPosts();
  isEditingPost: boolean = false;
  editingPostId: number | null = null;
  postForm: { title: string; category: string; readTime: string; summary: string; content: string; } = {
    title: '', category: 'Architecture & DevOps', readTime: '5 min', summary: '', content: ''
  };

  messages = signal<ContactMessage[]>([]);
  users: User[] = [];

  ngOnInit(): void {
    this.authService.isAuthenticated.set(this.authApi.isAuthenticated() && this.authApi.isAdmin());
    this.loadProfileData();
    this.loadUsers();
    this.loadProjects();
    this.loadMessages();
  }

  loadMessages(): void {
  this.contactApi.getMessages().subscribe({
    next: (data: ContactMessage[]) => {
      console.log('Messages reçus:', data);
      this.messages.set(data);
      this.cdr.detectChanges(); // <-- FORCE LA MISE À JOUR DU TEMPLATE
    },
    error: (err: any) => console.error('Erreur chargement messages', err)
  });
}

  loadProjects(): void {
    this.projectService.getProjects().subscribe({
      next: (data) => this.projects.set(data),
      error: (err) => console.error('Erreur chargement projets', err)
    });
  }

  onFileSelected(event: any): void {
  const file: File = event.target.files[0];
  if (file) {
    this.mediaApi.uploadFile(file).subscribe({
      next: (response) => {
        this.uploadedImageUrl = response.url;
        this.homeService.updateProfile({ profileImageUrl: response.url });
        this.showToast('Photo de profil mise à jour !');
      },
      error: (err) => {
        console.error('Erreur upload', err);
        this.showToast('Erreur lors de l\'upload.', 'error');
      }
    });
  }
}

  showToast(message: string, type: 'success' | 'error' = 'success'): void {
    this.toastMessage = message;
    this.toastType = type;
    setTimeout(() => { this.toastMessage = null; }, 3500);
  }

  onLogin(): void {
    this.loginError = false;
    this.isLoading = true;
    this.authApi.login(this.emailInput, this.passwordInput).subscribe({
      next: (response) => {
        this.isLoading = false;
        if (this.authApi.isAdmin()) {
          this.authService.isAuthenticated.set(true);
          this.passwordInput = '';
          this.showToast('Bienvenue dans votre console administrateur !');
        } else {
          this.authApi.logout();
          this.loginError = true;
          this.showToast('Accès refusé : rôle administrateur requis.', 'error');
        }
      },
      error: (err) => {
        this.isLoading = false;
        this.loginError = true;
        this.showToast('Email ou mot de passe incorrect.', 'error');
      }
    });
  }

  onLogout(): void {
    this.authApi.logout();
    this.authService.logout();
    this.showToast('Déconnexion réussie.');
    this.router.navigate(['/login']);
  }

  loadProfileData(): void {
    const current = this.homeService.getProfile();
    this.profileForm = { ...current };
    this.specialtiesInput = current.specialties ? current.specialties.join(', ') : '';
  }

  saveProfile(): void {
    const specs = this.specialtiesInput.split(',').map(s => s.trim()).filter(s => s.length > 0);
    this.homeService.updateProfile({ ...this.profileForm, specialties: specs });
    this.showToast('Profil mis à jour !');
  }

  openNewProjectModal(): void {
    this.isEditingProject = true;
    this.editingProjectId = null;
    this.projectForm = {
      title: '', category: '', description: '',
      technologies: 'Spring Boot, Angular, PostgreSQL, Docker',
      github_url: 'https://github.com/othmanaittaleb23-ship-it',
      demo_url: '', youtube_video_id: ''
    };
  }

  editProject(p: Project): void {
    this.isEditingProject = true;
    this.editingProjectId = p.id;
    this.projectForm = {
      title: p.title,
      category: p.category,
      description: p.description,
      technologies: p.technologies.join(', '),
      github_url: p.github_url || '',
      demo_url: p.demo_url || '',
      youtube_video_id: p.youtube_video_id || ''
    };
  }

  saveProject(): void {
    if (!this.projectForm.title.trim() || !this.projectForm.description.trim()) {
      this.showToast('Veuillez renseigner au moins un titre et une description.', 'error');
      return;
    }

    const techArray = this.projectForm.technologies.split(',').map(t => t.trim()).filter(t => t.length > 0);

    const payload: any = {
      title: this.projectForm.title,
      category: this.projectForm.category,
      description: this.projectForm.description,
      technologies: techArray,
      github_url: this.projectForm.github_url || null,
      demo_url: this.projectForm.demo_url || null,
      youtube_video_id: this.projectForm.youtube_video_id || null,
      is_featured: false
    };

    if (this.editingProjectId) {
      this.projectService.updateProject(this.editingProjectId, payload).subscribe({
        next: () => { this.showToast('Projet mis à jour !'); this.loadProjects(); this.isEditingProject = false; },
        error: (err) => { console.error(err); this.showToast('Erreur lors de la mise à jour.', 'error'); }
      });
    } else {
      this.projectService.addProject(payload).subscribe({
        next: () => { this.showToast('Nouveau projet ajouté !'); this.loadProjects(); this.isEditingProject = false; },
        error: (err) => { console.error(err); this.showToast('Erreur lors de l\'ajout.', 'error'); }
      });
    }
  }

  deleteProject(id: number): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce projet ?')) {
      this.projectService.deleteProject(id).subscribe({
        next: () => { this.showToast('Projet supprimé.'); this.loadProjects(); },
        error: (err) => { console.error(err); this.showToast('Erreur lors de la suppression.', 'error'); }
      });
    }
  }

  cancelProjectEdit(): void {
    this.isEditingProject = false;
    this.editingProjectId = null;
  }


  // --- Gestion Blog (CRUD + Modération) ---
  openNewPostModal(): void {
    this.isEditingPost = true;
    this.editingPostId = null;
    this.postForm = {
      title: '',
      category: 'Architecture & DevOps',
      readTime: '4 min',
      summary: '',
      content: ''
    };
  }

  editPost(post: BlogPost): void {
    this.isEditingPost = true;
    this.editingPostId = post.id;
    this.postForm = {
      title: post.title,
      category: post.category,
      readTime: post.readTime,
      summary: post.summary,
      content: post.content
    };
  }

  savePost(): void {
    if (!this.postForm.title.trim() || !this.postForm.summary.trim()) {
      this.showToast('Veuillez renseigner le titre et le résumé de l\'article.', 'error');
      return;
    }

    const todayDate = new Date().toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });

    if (this.editingPostId) {
      this.blogService.updatePost(this.editingPostId, {
        title: this.postForm.title,
        category: this.postForm.category,
        readTime: this.postForm.readTime,
        summary: this.postForm.summary,
        content: this.postForm.content
      });
      this.showToast('Article de blog mis à jour !');
    } else {
      this.blogService.createPost({
        title: this.postForm.title,
        category: this.postForm.category,
        readTime: this.postForm.readTime,
        summary: this.postForm.summary,
        content: this.postForm.content,
        date: todayDate
      });
      this.showToast('Nouvel article publié avec succès !');
    }

    this.isEditingPost = false;
  }

  deletePost(id: number): void {
    if (confirm('Voulez-vous vraiment supprimer cet article et tous ses commentaires ?')) {
      this.blogService.deletePost(id);
      this.showToast('Article supprimé.');
    }
  }

  cancelPostEdit(): void {
    this.isEditingPost = false;
    this.editingPostId = null;
  }

  deleteComment(postId: number, commentId: number): void {
    if (confirm('Supprimer ce commentaire ?')) {
      this.blogService.deleteComment(postId, commentId);
      this.showToast('Commentaire supprimé.');
    }
  }

  // --- Gestion Messages de Contact ---
  markMessageRead(id: number): void {
  this.contactApi.markAsRead(id).subscribe({
    next: () => { this.showToast('Message marqué comme lu.'); this.loadMessages(); },
    error: (err: any) => { console.error(err); this.showToast('Erreur.', 'error'); }
  });
}

deleteMessage(id: number): void {
  if (confirm('Supprimer ce message ?')) {
    this.contactApi.deleteMessage(id).subscribe({
      next: () => { this.showToast('Message supprimé.'); this.loadMessages(); },
      error: (err: any) => { console.error(err); this.showToast('Erreur suppression.', 'error'); }
    });
  }
}

  // --- Gestion Utilisateurs ---
  loadUsers(): void {
    this.users = this.userAuthService.getAllUsers();
  }

  deleteUser(id: string): void {
    if (confirm('Voulez-vous supprimer ce compte utilisateur ?')) {
      this.userAuthService.deleteUser(id);
      this.loadUsers();
      this.showToast('Utilisateur supprimé.');
    }
  }

  // Statistiques calculées pour le Dashboard
  get totalLikes(): number {
    return this.posts().reduce((acc, p) => acc + (p.likes || 0), 0);
  }

  get totalComments(): number {
    return this.posts().reduce((acc, p) => acc + (p.comments?.length || 0), 0);
  }

  get unreadMessagesCount(): number {
  return this.messages().filter((m: ContactMessage) => !m.is_read).length;
}
}