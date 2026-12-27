from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.crud import skill as crud_skill
from app.schemas import SkillCreate, SkillUpdate, SkillResponse
from app.auth import get_current_admin

router = APIRouter(prefix="/api/skills", tags=["Skills"])

@router.get("", response_model=List[SkillResponse], include_in_schema=False)
@router.get("/", response_model=List[SkillResponse])
def read_skills(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return crud_skill.get_skills(db, skip=skip, limit=limit)

@router.post("", response_model=SkillResponse, status_code=status.HTTP_201_CREATED, include_in_schema=False)
@router.post("/", response_model=SkillResponse, status_code=status.HTTP_201_CREATED)
def create_skill(skill: SkillCreate, db: Session = Depends(get_db), admin: dict = Depends(get_current_admin)):
    return crud_skill.create_skill(db, skill)

@router.get("/{skill_id}", response_model=SkillResponse)
def read_skill(skill_id: int, db: Session = Depends(get_db)):
    db_skill = crud_skill.get_skill(db, skill_id)
    if not db_skill:
        raise HTTPException(status_code=404, detail="Compétence non trouvée")
    return db_skill

@router.put("/{skill_id}", response_model=SkillResponse)
def update_skill(skill_id: int, skill: SkillUpdate, db: Session = Depends(get_db), admin: dict = Depends(get_current_admin)):
    db_skill = crud_skill.update_skill(db, skill_id, skill)
    if not db_skill:
        raise HTTPException(status_code=404, detail="Compétence non trouvée")
    return db_skill

@router.delete("/{skill_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_skill(skill_id: int, db: Session = Depends(get_db), admin: dict = Depends(get_current_admin)):
    if not crud_skill.delete_skill(db, skill_id):
        raise HTTPException(status_code=404, detail="Compétence non trouvée")