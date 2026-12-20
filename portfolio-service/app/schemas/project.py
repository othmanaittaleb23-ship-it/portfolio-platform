from pydantic import BaseModel, HttpUrl
from typing import Optional, List
from datetime import datetime

# Schéma de base (commun à la création et à la lecture)
class ProjectBase(BaseModel):
    title: str
    category: str
    description: str
    technologies: List[str]
    github_url: Optional[str] = None
    demo_url: Optional[str] = None
    youtube_video_id: Optional[str] = None
    is_featured: bool = False

# Schéma pour la création (ce que le client envoie)
class ProjectCreate(ProjectBase):
    pass

# Schéma pour la mise à jour (tous les champs sont optionnels)
class ProjectUpdate(BaseModel):
    title: Optional[str] = None
    category: Optional[str] = None
    description: Optional[str] = None
    technologies: Optional[List[str]] = None
    github_url: Optional[str] = None
    demo_url: Optional[str] = None
    youtube_video_id: Optional[str] = None
    is_featured: Optional[bool] = None

# Schéma pour la réponse (ce que l'API renvoie)
class ProjectResponse(ProjectBase):
    id: int
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True # Permet de convertir un objet SQLAlchemy en Pydantic