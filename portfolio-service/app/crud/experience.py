from sqlalchemy.orm import Session
from app.models import Experience
from app.schemas import ExperienceCreate, ExperienceUpdate

def get_experiences(db: Session, skip: int = 0, limit: int = 100):
    return db.query(Experience).offset(skip).limit(limit).all()

def get_experience(db: Session, experience_id: int):
    return db.query(Experience).filter(Experience.id == experience_id).first()

def create_experience(db: Session, experience: ExperienceCreate):
    db_experience = Experience(**experience.model_dump())
    db.add(db_experience)
    db.commit()
    db.refresh(db_experience)
    return db_experience

def update_experience(db: Session, experience_id: int, experience: ExperienceUpdate):
    db_experience = get_experience(db, experience_id)
    if not db_experience:
        return None
    for key, value in experience.model_dump(exclude_unset=True).items():
        setattr(db_experience, key, value)
    db.commit()
    db.refresh(db_experience)
    return db_experience

def delete_experience(db: Session, experience_id: int):
    db_experience = get_experience(db, experience_id)
    if not db_experience:
        return False
    db.delete(db_experience)
    db.commit()
    return True