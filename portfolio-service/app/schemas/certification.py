from pydantic import BaseModel
from typing import Optional

class CertificationBase(BaseModel):
    title: str
    issuer: str
    category: str
    date: str

class CertificationCreate(CertificationBase):
    pass

class CertificationUpdate(BaseModel):
    title: Optional[str] = None
    issuer: Optional[str] = None
    category: Optional[str] = None
    date: Optional[str] = None

class CertificationResponse(CertificationBase):
    id: int

    class Config:
        from_attributes = True