from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.crud import experience as crud_experience
from app.schemas import ExperienceCreate, ExperienceUpdate, ExperienceResponse
from app.auth import get_current_admin

router = APIRouter(prefix="/api/experiences", tags=["Experiences"])

@router.get("", response_model=List[ExperienceResponse], include_in_schema=False)
@router.get("/", response_model=List[ExperienceResponse])
def read_experiences(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return crud_experience.get_experiences(db, skip=skip, limit=limit)

@router.post("", response_model=ExperienceResponse, status_code=status.HTTP_201_CREATED, include_in_schema=False)
@router.post("/", response_model=ExperienceResponse, status_code=status.HTTP_201_CREATED)
def create_experience(experience: ExperienceCreate, db: Session = Depends(get_db), admin: dict = Depends(get_current_admin)):
    return crud_experience.create_experience(db, experience)

@router.get("/{experience_id}", response_model=ExperienceResponse)
def read_experience(experience_id: int, db: Session = Depends(get_db)):
    db_experience = crud_experience.get_experience(db, experience_id)
    if not db_experience:
        raise HTTPException(status_code=404, detail="Expérience non trouvée")
    return db_experience

@router.put("/{experience_id}", response_model=ExperienceResponse)
def update_experience(experience_id: int, experience: ExperienceUpdate, db: Session = Depends(get_db), admin: dict = Depends(get_current_admin)):
    db_experience = crud_experience.update_experience(db, experience_id, experience)
    if not db_experience:
        raise HTTPException(status_code=404, detail="Expérience non trouvée")
    return db_experience

@router.delete("/{experience_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_experience(experience_id: int, db: Session = Depends(get_db), admin: dict = Depends(get_current_admin)):
    if not crud_experience.delete_experience(db, experience_id):
        raise HTTPException(status_code=404, detail="Expérience non trouvée")