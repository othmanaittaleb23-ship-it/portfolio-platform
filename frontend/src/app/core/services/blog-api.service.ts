import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Article {
  id: number;
  title: string;
  category: string;
  read_time?: string;
  summary: string;
  content: string;
  likes: number;
  comments_count?: number;
  created_at?: string;
  updated_at?: string;
}

export interface Comment {
  id: number;
  article_id: number;
  author: string;
  content: string;
  created_at?: string;
  updated_at?: string;
}

@Injectable({
  providedIn: 'root'
})
export class BlogApiService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8085/api/blog'; // Point d'entrée unique (Gateway)

  // --- Articles ---
  getArticles(): Observable<Article[]> {
    return this.http.get<Article[]>(`${this.apiUrl}/articles`);
  }

  getArticle(id: number): Observable<Article> {
    return this.http.get<Article>(`${this.apiUrl}/articles/${id}`);
  }

  createArticle(article: Omit<Article, 'id'>): Observable<Article> {
    return this.http.post<Article>(`${this.apiUrl}/articles`, article);
  }

  updateArticle(id: number, article: Partial<Article>): Observable<Article> {
    return this.http.put<Article>(`${this.apiUrl}/articles/${id}`, article);
  }

  deleteArticle(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/articles/${id}`);
  }

  // --- Likes ---
  likeArticle(id: number): Observable<{ message: string; likes: number }> {
    return this.http.post<{ message: string; likes: number }>(`${this.apiUrl}/articles/${id}/like`, {});
  }

  // --- Commentaires ---
  getComments(articleId: number): Observable<Comment[]> {
    return this.http.get<Comment[]>(`${this.apiUrl}/articles/${articleId}/comments`);
  }

  addComment(articleId: number, comment: { author: string; content: string }): Observable<Comment> {
    return this.http.post<Comment>(`${this.apiUrl}/articles/${articleId}/comments`, comment);
  }

  deleteComment(commentId: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/comments/${commentId}`);
  }
}