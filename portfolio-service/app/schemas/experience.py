from pydantic import BaseModel
from typing import Optional, List

class ExperienceBase(BaseModel):
    period: str
    role: str
    company: str
    location: Optional[str] = None
    description: str
    technologies: List[str]

class ExperienceCreate(ExperienceBase):
    pass

class ExperienceUpdate(BaseModel):
    period: Optional[str] = None
    role: Optional[str] = None
    company: Optional[str] = None
    location: Optional[str] = None
    description: Optional[str] = None
    technologies: Optional[List[str]] = None

class ExperienceResponse(ExperienceBase):
    id: int

    class Config:
        from_attributes = True