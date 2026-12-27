from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.crud import certification as crud_certification
from app.schemas import CertificationCreate, CertificationUpdate, CertificationResponse
from app.auth import get_current_admin

router = APIRouter(prefix="/api/certifications", tags=["Certifications"])

@router.get("", response_model=List[CertificationResponse], include_in_schema=False)
@router.get("/", response_model=List[CertificationResponse])
def read_certifications(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return crud_certification.get_certifications(db, skip=skip, limit=limit)

@router.post("", response_model=CertificationResponse, status_code=status.HTTP_201_CREATED, include_in_schema=False)
@router.post("/", response_model=CertificationResponse, status_code=status.HTTP_201_CREATED)
def create_certification(certification: CertificationCreate, db: Session = Depends(get_db), admin: dict = Depends(get_current_admin)):
    return crud_certification.create_certification(db, certification)

@router.get("/{certification_id}", response_model=CertificationResponse)
def read_certification(certification_id: int, db: Session = Depends(get_db)):
    db_certification = crud_certification.get_certification(db, certification_id)
    if not db_certification:
        raise HTTPException(status_code=404, detail="Certification non trouvée")
    return db_certification

@router.put("/{certification_id}", response_model=CertificationResponse)
def update_certification(certification_id: int, certification: CertificationUpdate, db: Session = Depends(get_db), admin: dict = Depends(get_current_admin)):
    db_certification = crud_certification.update_certification(db, certification_id, certification)
    if not db_certification:
        raise HTTPException(status_code=404, detail="Certification non trouvée")
    return db_certification

@router.delete("/{certification_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_certification(certification_id: int, db: Session = Depends(get_db), admin: dict = Depends(get_current_admin)):
    if not crud_certification.delete_certification(db, certification_id):
        raise HTTPException(status_code=404, detail="Certification non trouvée")