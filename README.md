# 🚀 Portfolio Platform — Architecture Microservices

Plateforme de portfolio moderne basée sur une **architecture microservices**, entièrement conteneurisée avec Docker Compose. Elle combine un frontend Angular 21, une API Gateway Spring Cloud, et plusieurs microservices spécialisés (Java, Python, PHP).

---

## 🏗️ Architecture
┌─────────────────────────────────────────────────────────────┐
│               Frontend Angular 21                           │
│               http://localhost:4200                         │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│ API Gateway (Spring Cloud Gateway)                          │
│ http://localhost:8085                                       │
│ Routes: /api/auth, /api/portfolio, /api/blog, /api/media    │
└──────┬──────────────┬──────────────┬──────────────┬─────────┘
       │              │              │              │
       ▼              ▼              ▼              ▼
┌────────────┐ ┌────────────┐ ┌────────────┐ ┌────────────┐
│ Auth       │ │ Portfolio  │ │ Blog       │ │ Media      │
│ Service    │ │ Service    │ │ Service    │ │ Service    │
│ (Java)     │ │ (Python)   │ │ (PHP)      │ │ (Python)   │
│ :8081      │ │ :8082      │ │ :8083      │ │ :8084      │
└─────┬──────┘ └─────┬──────┘ └─────┬──────┘ └─────┬──────┘
      ▼              ▼              ▼              ▼
┌────────────┐ ┌────────────┐ ┌────────────┐ ┌────────────┐
│ auth_db    │ │ portfolio  │ │ blog_db    │ │ MinIO      │
│ PostgreSQL │ │ _db        │ │ PostgreSQL │ │ (S3)       │
│ :15432     │ │ PostgreSQL │ │ :15436     │ │ :9000      │
└────────────┘ └────────────┘ └────────────┘ └────────────┘


---

## 🧩 Microservices

| Service | Technologie | Port | Rôle |
|---------|-------------|------|------|
| **Frontend** | Angular 21, Tailwind, SCSS | 4200 | SPA, dashboard admin, blog, contact |
| **API Gateway** | Spring Cloud Gateway | 8085 | Point d'entrée unique, routage, CORS |
| **Auth Service** | Spring Boot 4, Spring Security, JWT | 8081 | Inscription, connexion, rôles |
| **Portfolio Service** | Python 3.11, FastAPI, SQLAlchemy | 8082 | CRUD projets, compétences, expériences, certifications, messages de contact |
| **Blog Service** | PHP 8.3, Laravel 13 | 8083 | Articles, commentaires, likes |
| **Media Service** | Python 3.11, FastAPI, Boto3 | 8084 | Upload d'images, stockage MinIO |
| **MinIO** | pgsty/silo | 9000/9001 | Stockage d'objets compatible S3 |

---

## 🛠️ Stack technique

### Frontend
- Angular 21 (standalone components, signals)
- Tailwind CSS + SCSS
- Reactive Forms
- Lucide Angular (icônes)

### Backend
- **Java 17** : Spring Boot 4, Spring Security 7, JJWT 0.12.6
- **Python 3.11** : FastAPI, SQLAlchemy 2, Pydantic 2, PyJWT
- **PHP 8.3** : Laravel 13, Eloquent ORM

### Infrastructure
- Docker + Docker Compose
- PostgreSQL 16 (une base par service)
- MinIO (stockage S3)
- Nginx (frontend + reverse proxy)

---

## 🚀 Démarrage rapide

### Prérequis
- Docker Desktop (avec Docker Compose v2)
- Git

### 1. Cloner le projet
```bash
git clone https://github.com/othmanaitaleb23-ship-it/portfolio-platform.git
cd portfolio-platform