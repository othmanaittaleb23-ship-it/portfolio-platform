import { Injectable, signal } from '@angular/core';

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  date: string;
  read: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class ContactMessageService {
  private readonly STORAGE_KEY = 'oa_portfolio_contact_messages';
  private messages = signal<ContactMessage[]>(this.loadMessages());

  private loadMessages(): ContactMessage[] {
    const saved = localStorage.getItem(this.STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Erreur chargement messages de contact:', e);
      }
    }

    // Messages initiaux d'exemple
    const defaultMessages: ContactMessage[] = [
      {
        id: 'msg-1',
        name: 'Sarah Connor',
        email: 'sarah.connor@cyberdyne.io',
        subject: 'Opportunité Ingénieur Full-Stack Senior',
        message: 'Bonjour Othman, j\'ai vu votre portfolio et votre expérience chez DXC Technology. Nous serions ravis d\'échanger avec vous pour un poste Full-Stack Angular/Spring Boot.',
        date: '10 Nov 2026, 14:32',
        read: false
      },
      {
        id: 'msg-2',
        name: 'Karim Bennani',
        email: 'karim@techmaroc.ma',
        subject: 'Projet Plateforme Microservices',
        message: 'Félicitations pour vos réalisations. Seriez-vous disponible pour une mission freelance ou un projet en régie à Rabat ?',
        date: '08 Nov 2026, 09:15',
        read: true
      }
    ];
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(defaultMessages));
    return defaultMessages;
  }

  private saveMessages(msgs: ContactMessage[]): void {
    this.messages.set(msgs);
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(msgs));
  }

  getMessages() {
    return this.messages;
  }

  sendMessage(name: string, email: string, subject: string, message: string): ContactMessage {
    const newMsg: ContactMessage = {
      id: 'msg-' + Date.now(),
      name,
      email,
      subject,
      message,
      date: new Date().toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }),
      read: false
    };

    const updated = [newMsg, ...this.messages()];
    this.saveMessages(updated);
    return newMsg;
  }

  markAsRead(id: string): void {
    const updated = this.messages().map(m => (m.id === id ? { ...m, read: true } : m));
    this.saveMessages(updated);
  }

  deleteMessage(id: string): void {
    const updated = this.messages().filter(m => m.id !== id);
    this.saveMessages(updated);
  }

  getUnreadCount(): number {
    return this.messages().filter(m => !m.read).length;
  }
}
