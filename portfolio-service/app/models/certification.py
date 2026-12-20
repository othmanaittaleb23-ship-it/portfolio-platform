from sqlalchemy import Column, Integer, String
from app.database import Base

class Certification(Base):
    __tablename__ = "certifications"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255), nullable=False)      # Ex: "Machine Learning with Python"
    issuer = Column(String(255), nullable=False)     # Ex: "IBM (Coursera)"
    category = Column(String(100), nullable=False)   # Ex: "Data Science", "Cloud"
    date = Column(String(50), nullable=False)        # Ex: "Sept. 2026"