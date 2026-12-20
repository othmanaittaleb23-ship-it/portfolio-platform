import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AdminAuthService } from '../../core/services/admin-auth.service'; // Gardé pour l'état local
import { AuthApiService } from '../../core/services/auth-api.service'; // Ajouté pour l'API
import { ProjectService, Project } from '../../core/services/project.service';
import { BlogDataService, BlogPost } from '../../core/services/blog-data.service';
import { HomeDataService, ProfileData } from '../../core/services/home-data.service';
import { ContactMessageService, ContactMessage } from '../../core/services/contact-message.service';
import { UserAuthService, User } from '../../core/services/user-auth.service';
import { MediaApiService } from '../../core/services/media-api.service';

type AdminTab = 'dashboard' | 'profile' | 'projects' | 'blog' | 'messages' | 'users';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.scss'
})
export class AdminComponent implements OnInit {
  // Services locaux (conservés pour l'instant)
  authService = inject(AdminAuthService);
  userAuthService = inject(UserAuthService);
  projectService = inject(ProjectService);
  blogService = inject(BlogDataService);
  homeService = inject(HomeDataService);
  contactService = inject(ContactMessageService);
  mediaApi = inject(MediaApiService);
  uploadedImageUrl: string | null = null;

  // Nouveau service API
  authApi = inject(AuthApiService);
  private router = inject(Router);

  // Authentification Admin
  passwordInput: string = '';
  emailInput: string = 'admin@portfolio.com'; // L'email de l'admin en base
  loginError: boolean = false;
  isLoading: boolean = false; // <-- Ajouté pour le feedback

  // Onglet actif
  activeTab: AdminTab = 'dashboard';

  // Notifications de feedback
  toastMessage: string | null = null;
  toastType: 'success' | 'error' = 'success';

  // Données Profil
  profileForm: ProfileData = {
    fullName: '',
    title: '',
    specialties: [],
    bio: '',
    github: '',
    linkedin: '',
    email: '',
    location: '',
    status: '',
    openness: ''
  };
  specialtiesInput: string = '';

  // Données Projets
  projects = this.projectService.getProjectsSignal();
  isEditingProject: boolean = false;
  editingProjectId: number | null = null;
  projectForm: {
    title: string;
    category: string;
    description: string;
    technologies: string;
    githubUrl: string;
    demoUrl: string;
    youtubeVideoId: string;
  } = {
    title: '',
    category: '',
    description: '',
    technologies: '',
    githubUrl: '',
    demoUrl: '',
    youtubeVideoId: ''
  };

  onFileSelected(event: any): void {
  const file: File = event.target.files[0];
  if (file) {
    this.mediaApi.uploadFile(file).subscribe({
      next: (response) => {
        this.uploadedImageUrl = response.url;
        // Mettre à jour le profil avec l'URL de l'image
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

  // Données Blog
  posts = this.blogService.getPosts();
  isEditingPost: boolean = false;
  editingPostId: number | null = null;
  postForm: {
    title: string;
    category: string;
    readTime: string;
    summary: string;
    content: string;
  } = {
    title: '',
    category: 'Architecture & DevOps',
    readTime: '5 min',
    summary: '',
    content: ''
  };

  // Messages de contact
  messages = this.contactService.getMessages();

  // Utilisateurs
  users: User[] = [];

  ngOnInit(): void {
    // Vérifie que l'utilisateur a un JWT valide ET le rôle ROLE_ADMIN
    this.authService.isAuthenticated.set(this.authApi.isAuthenticated() && this.authApi.isAdmin());

    this.loadProfileData();
    this.loadUsers();
  }

  showToast(message: string, type: 'success' | 'error' = 'success'): void {
    this.toastMessage = message;
    this.toastType = type;
    setTimeout(() => {
      this.toastMessage = null;
    }, 3500);
  }

  // --- Authentification Admin (API) ---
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
          console.log('Token JWT reçu :', response.token);
        } else {
          this.authApi.logout();
          this.loginError = true;
          this.showToast('Accès refusé : rôle administrateur requis.', 'error');
        }
      },
      error: (err) => {
        this.isLoading = false;
        this.loginError = true;
        console.error('Erreur de connexion', err);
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

  // --- Gestion Profil ---
  loadProfileData(): void {
    const current = this.homeService.getProfile();
    this.profileForm = { ...current };
    this.specialtiesInput = current.specialties ? current.specialties.join(', ') : '';
  }

  saveProfile(): void {
    const specs = this.specialtiesInput
      .split(',')
      .map(s => s.trim())
      .filter(s => s.length > 0);

    this.homeService.updateProfile({
      ...this.profileForm,
      specialties: specs
    });

    this.showToast('Profil et informations de Hero mis à jour avec succès !');
  }

  // --- Gestion Projets (CRUD) ---
  openNewProjectModal(): void {
    this.isEditingProject = true;
    this.editingProjectId = null;
    this.projectForm = {
      title: '',
      category: '',
      description: '',
      technologies: 'Spring Boot, Angular, PostgreSQL, Docker',
      githubUrl: 'https://github.com/othmanaittaleb23-ship-it',
      demoUrl: '',
      youtubeVideoId: ''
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
      githubUrl: p.githubUrl || '',
      demoUrl: p.demoUrl || '',
      youtubeVideoId: p.youtubeVideoId || ''
    };
  }

  saveProject(): void {
    if (!this.projectForm.title.trim() || !this.projectForm.description.trim()) {
      this.showToast('Veuillez renseigner au moins un titre et une description.', 'error');
      return;
    }

    const techArray = this.projectForm.technologies
      .split(',')
      .map(t => t.trim())
      .filter(t => t.length > 0);

    if (this.editingProjectId) {
      this.projectService.updateProject(this.editingProjectId, {
        title: this.projectForm.title,
        category: this.projectForm.category,
        description: this.projectForm.description,
        technologies: techArray,
        githubUrl: this.projectForm.githubUrl || undefined,
        demoUrl: this.projectForm.demoUrl || undefined,
        youtubeVideoId: this.projectForm.youtubeVideoId || undefined
      });
      this.showToast('Projet mis à jour avec succès !');
    } else {
      this.projectService.addProject({
        title: this.projectForm.title,
        category: this.projectForm.category,
        description: this.projectForm.description,
        technologies: techArray,
        githubUrl: this.projectForm.githubUrl || undefined,
        demoUrl: this.projectForm.demoUrl || undefined,
        youtubeVideoId: this.projectForm.youtubeVideoId || undefined
      });
      this.showToast('Nouveau projet ajouté avec succès !');
    }

    this.isEditingProject = false;
  }

  deleteProject(id: number): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer définitivement ce projet ?')) {
      this.projectService.deleteProject(id);
      this.showToast('Projet supprimé.');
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
  markMessageRead(id: string): void {
    this.contactService.markAsRead(id);
    this.showToast('Message marqué comme lu.');
  }

  deleteMessage(id: string): void {
    if (confirm('Supprimer ce message de contact ?')) {
      this.contactService.deleteMessage(id);
      this.showToast('Message supprimé.');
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
    return this.contactService.getUnreadCount();
  }
}