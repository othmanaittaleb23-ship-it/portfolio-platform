from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.crud import contact_message as crud_contact
from app.schemas.contact_message import ContactMessageCreate, ContactMessageResponse
from app.auth import get_current_admin

router = APIRouter(prefix="/api/contact", tags=["Contact"])

# POST public (pas besoin d'être admin pour envoyer un message)
@router.post("", response_model=ContactMessageResponse, status_code=status.HTTP_201_CREATED)
@router.post("/", response_model=ContactMessageResponse, status_code=status.HTTP_201_CREATED)
def send_message(message: ContactMessageCreate, db: Session = Depends(get_db)):
    return crud_contact.create_message(db, message)

# GET admin (lister les messages)
@router.get("", response_model=List[ContactMessageResponse])
@router.get("/", response_model=List[ContactMessageResponse])
def read_messages(skip: int = 0, limit: int = 100, db: Session = Depends(get_db), admin: dict = Depends(get_current_admin)):
    return crud_contact.get_messages(db, skip=skip, limit=limit)

# PUT admin (marquer comme lu)
@router.put("/{message_id}/read", response_model=ContactMessageResponse)
def mark_read(message_id: int, db: Session = Depends(get_db), admin: dict = Depends(get_current_admin)):
    db_message = crud_contact.mark_as_read(db, message_id)
    if not db_message:
        raise HTTPException(status_code=404, detail="Message non trouvé")
    return db_message

# DELETE admin
@router.delete("/{message_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_message(message_id: int, db: Session = Depends(get_db), admin: dict = Depends(get_current_admin)):
    if not crud_contact.delete_message(db, message_id):
        raise HTTPException(status_code=404, detail="Message non trouvé")