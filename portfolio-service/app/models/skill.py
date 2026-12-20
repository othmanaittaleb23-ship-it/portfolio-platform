from sqlalchemy import Column, Integer, String, ARRAY
from app.database import Base

class Skill(Base):
    __tablename__ = "skills"

    id = Column(Integer, primary_key=True, index=True)
    category = Column(String(100), nullable=False)  # Ex: "Frontend", "Backend", "DevOps"
    name = Column(String(100), nullable=False)       # Ex: "Angular", "Spring Boot"
    level = Column(String(50), nullable=False)       # Ex: "Expert", "Avancé", "Intermédiaire"
    icon_svg_type = Column(String(50), nullable=True) # Ex: "code", "server", "cpu"