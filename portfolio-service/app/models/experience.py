from sqlalchemy import Column, Integer, String, Text, ARRAY
from app.database import Base

class Experience(Base):
    __tablename__ = "experiences"

    id = Column(Integer, primary_key=True, index=True)
    period = Column(String(100), nullable=False)     # Ex: "Fév. 2026 – Août 2026"
    role = Column(String(255), nullable=False)       # Ex: "Stagiaire Développeur Full Stack"
    company = Column(String(255), nullable=False)    # Ex: "DXC Technology"
    location = Column(String(255), nullable=True)    # Ex: "Rabat, Maroc"
    description = Column(Text, nullable=False)
    technologies = Column(ARRAY(String), nullable=False, default=[])