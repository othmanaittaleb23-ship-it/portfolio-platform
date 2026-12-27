from sqlalchemy.orm import Session
from app.models.contact_message import ContactMessage
from app.schemas.contact_message import ContactMessageCreate

def create_message(db: Session, message: ContactMessageCreate):
    db_message = ContactMessage(**message.model_dump())
    db.add(db_message)
    db.commit()
    db.refresh(db_message)
    return db_message

def get_messages(db: Session, skip: int = 0, limit: int = 100):
    return db.query(ContactMessage).order_by(ContactMessage.created_at.desc()).offset(skip).limit(limit).all()

def mark_as_read(db: Session, message_id: int):
    db_message = db.query(ContactMessage).filter(ContactMessage.id == message_id).first()
    if db_message:
        db_message.is_read = True
        db.commit()
        db.refresh(db_message)
    return db_message

def delete_message(db: Session, message_id: int):
    db_message = db.query(ContactMessage).filter(ContactMessage.id == message_id).first()
    if db_message:
        db.delete(db_message)
        db.commit()
        return True
    return False