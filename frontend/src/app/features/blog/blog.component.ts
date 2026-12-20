import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BlogApiService, Article, Comment } from '../../core/services/blog-api.service';

@Component({
  selector: 'app-blog',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './blog.component.html',
  styleUrl: './blog.component.scss'
})
export class BlogComponent implements OnInit {
  private blogApi = inject(BlogApiService);

  articles: Article[] = [];
  comments: { [articleId: number]: Comment[] } = {};
  
  newAuthor: { [key: number]: string } = {};
  newCommentContent: { [key: number]: string } = {};

  isLoading = true;
  error: string | null = null;

  ngOnInit(): void {
    this.loadArticles();
  }

  loadArticles(): void {
    this.blogApi.getArticles().subscribe({
      next: (data) => {
        this.articles = data;
        this.isLoading = false;
        // Charger les commentaires pour chaque article
        this.articles.forEach(article => this.loadComments(article.id));
      },
      error: (err) => {
        console.error('Erreur lors du chargement des articles', err);
        this.error = 'Impossible de charger les articles.';
        this.isLoading = false;
      }
    });
  }

  loadComments(articleId: number): void {
    this.blogApi.getComments(articleId).subscribe({
      next: (data) => {
        this.comments[articleId] = data;
      },
      error: (err) => console.error('Erreur lors du chargement des commentaires', err)
    });
  }

  onLike(articleId: number): void {
    this.blogApi.likeArticle(articleId).subscribe({
      next: (response) => {
        // Mettre à jour le compteur de likes localement
        const article = this.articles.find(a => a.id === articleId);
        if (article) {
          article.likes = response.likes;
        }
      },
      error: (err) => console.error('Erreur lors du like', err)
    });
  }

  onAddComment(articleId: number): void {
    const author = this.newAuthor[articleId] || 'Visiteur';
    const content = this.newCommentContent[articleId];

    if (content && content.trim()) {
      this.blogApi.addComment(articleId, { author, content }).subscribe({
        next: (newComment) => {
          // Ajouter le commentaire localement
          if (!this.comments[articleId]) {
            this.comments[articleId] = [];
          }
          this.comments[articleId].unshift(newComment);
          this.newCommentContent[articleId] = '';
        },
        error: (err) => console.error('Erreur lors de l\'ajout du commentaire', err)
      });
    }
  }
}