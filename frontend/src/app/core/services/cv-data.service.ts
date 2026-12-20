import { Injectable } from '@angular/core';

export interface ExperienceItem {
  period: string;
  role: string;
  company: string;
  location: string;
  description: string;
  technologies: string[];
}

export interface CertificationItem {
  title: string;
  issuer: string;
  date: string;
  category: string;
}

@Injectable({
  providedIn: 'root'
})
export class CvDataService {
  private experiences: ExperienceItem[] = [
    {
      period: 'Fév. 2026 - Août 2026',
      role: 'Stagiaire Développeur Full Stack (PFE)',
      company: 'DXC Technology',
      location: 'Rabat, Maroc',
      description: 'Development of a high-traffic full-stack claims management platform: RESTful API built with Spring Boot and an Angular front end, secure authentication, an intelligent chatbot, and a facial recognition module. Work conducted using the Agile Scrum methodology.',
      technologies: ['Angular', 'Spring Boot', 'Python', 'Docker', 'PostgreSQL', 'Scrum']
    },
    {
      period: 'Juil. - Août 2025',
      role: 'Stagiaire Développeur Full Stack',
      company: 'Société Nationale de Radiodiffusion et de Télévision (SNRT)',
      location: 'Rabat, Maroc',
      description: 'Design and development of a project management platform with React, Spring Boot, and MySQL, including RESTful APIs and interactive dashboards for team monitoring.',
      technologies: ['React', 'Spring Boot', 'MySQL', 'TailwindCSS']
    },
    {
      period: 'Juillet 2024',
      role: 'Stagiaire Technicien Réseaux',
      company: 'ULE Group',
      location: 'Rabat, Maroc',
      description: 'GoAutoDial server configuration and maintenance, technical support, and network infrastructure maintenance.',
      technologies: ['GoAutoDial', 'Networking', 'Linux']
    }
  ];

  private certifications: CertificationItem[] = [
    { title: 'Machine Learning with Python', issuer: 'IBM (Coursera)', date: 'Sept. 2026', category: 'AI & Data' },
    { title: 'Advanced Spring Cloud Microservices & Deployment', issuer: 'Packt (Coursera)', date: 'Déc. 2025', category: 'Backend & Cloud' },
    { title: 'Introduction to Containers w/ Docker, Kubernetes & OpenShift', issuer: 'IBM (Coursera)', date: 'Avr. 2025', category: 'DevOps' },
    { title: 'React Native', issuer: 'Meta (Coursera)', date: 'Avr. 2025', category: 'Frontend' },
    { title: 'Introduction to Git and GitHub', issuer: 'Google (Coursera)', date: 'Avr. 2025', category: 'DevOps' },
    { title: 'Virtual Networks in Azure', issuer: 'Whizlabs (Coursera)', date: 'Avr. 2025', category: 'Cloud' }
  ];

  getExperiences(): ExperienceItem[] {
    return this.experiences;
  }

  getCertifications(): CertificationItem[] {
    return this.certifications;
  }
}