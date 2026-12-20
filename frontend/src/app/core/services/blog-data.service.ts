import { Injectable, signal } from '@angular/core';

export interface Comment {
  id: number;
  author: string;
  content: string;
  date: string;
  authorAvatar?: string;
}

export interface BlogPost {
  id: number;
  title: string;
  summary: string;
  content: string;
  category: string;
  date: string;
  readTime: string;
  likes: number;
  isLiked?: boolean;
  comments: Comment[];
}

@Injectable({
  providedIn: 'root'
})
export class BlogDataService {
  private readonly STORAGE_KEY = 'oa_portfolio_blogs';
  private posts = signal<BlogPost[]>(this.loadPosts());

  private loadPosts(): BlogPost[] {
    const saved = localStorage.getItem(this.STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Erreur chargement articles de blog:', e);
      }
    }

    const defaultPosts: BlogPost[] = [
      {
        id: 1,
        title: 'Designing a Scalable Microservices Architecture with Spring Boot & Docker',
        summary: 'Lessons learned from implementing a distributed architecture, managing JWT security, and containerization.',
        content: 'In this article, we explore the best practices for decomposing applications into microservices, routing via API Gateway, centralized security and container deployment in production...',
        category: 'Architecture & DevOps',
        date: '12 Octobre 2026',
        readTime: '5 min',
        likes: 14,
        isLiked: false,
        comments: [
          {
            id: 1,
            author: 'Imane',
            content: 'Great, very clear article on microservices!',
            date: '14 Octobre 2026',
            authorAvatar: 'I'
          }
        ]
      },
      {
        id: 2,
        title: 'Optimizing Angular Performance: Signals & Standalone Components',
        summary: 'How to leverage Angular\'s fine-grained reactivity and reduce bundle sizes with standalone components.',
        content: 'The Signals in Angular provide a predictable and ultra-performant state management without overloading the change detection cycle...',
        category: 'Frontend',
        date: '02 Octobre 2026',
        readTime: '4 min',
        likes: 22,
        isLiked: false,
        comments: [
          {
            id: 2,
            author: 'AlexTech',
            content: 'Signals have completely changed how I manage state in Angular 18+!',
            date: '04 Octobre 2026',
            authorAvatar: 'A'
          }
        ]
      }
    ];

    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(defaultPosts));
    return defaultPosts;
  }

  private savePosts(posts: BlogPost[]): void {
    this.posts.set(posts);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(posts));
  }

  getPosts() {
    return this.posts;
  }

  createPost(data: Omit<BlogPost, 'id' | 'likes' | 'comments' | 'isLiked'>): BlogPost {
    const current = this.posts();
    const newId = current.length > 0 ? Math.max(...current.map(p => p.id)) + 1 : 1;

    const newPost: BlogPost = {
      ...data,
      id: newId,
      likes: 0,
      isLiked: false,
      comments: []
    };

    const updated = [newPost, ...current];
    this.savePosts(updated);
    return newPost;
  }

  updatePost(id: number, data: Partial<BlogPost>): void {
    const updated = this.posts().map(p => {
      if (p.id === id) {
        return { ...p, ...data };
      }
      return p;
    });
    this.savePosts(updated);
  }

  deletePost(id: number): void {
    const updated = this.posts().filter(p => p.id !== id);
    this.savePosts(updated);
  }

  toggleLike(postId: number) {
    const updated = this.posts().map(post => {
      if (post.id === postId) {
        const isLiked = !post.isLiked;
        return {
          ...post,
          isLiked,
          likes: isLiked ? post.likes + 1 : Math.max(0, post.likes - 1)
        };
      }
      return post;
    });
    this.savePosts(updated);
  }

  addComment(postId: number, author: string, content: string, authorAvatar?: string) {
    const updated = this.posts().map(post => {
      if (post.id === postId) {
        const newComment: Comment = {
          id: Date.now(),
          author,
          content,
          date: 'À l’instant',
          authorAvatar: authorAvatar || author.substring(0, 2).toUpperCase()
        };
        return {
          ...post,
          comments: [...post.comments, newComment]
        };
      }
      return post;
    });
    this.savePosts(updated);
  }

  deleteComment(postId: number, commentId: number): void {
    const updated = this.posts().map(post => {
      if (post.id === postId) {
        return {
          ...post,
          comments: post.comments.filter(c => c.id !== commentId)
        };
      }
      return post;
    });
    this.savePosts(updated);
  }
}
