from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
import os
from dotenv import load_dotenv

# Charger les variables d'environnement depuis .env
load_dotenv()

# URL de connexion à PostgreSQL
DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "postgresql://portfolio_user:portfolio_password@localhost:15435/portfolio_db"
)

# Créer le moteur SQLAlchemy
engine = create_engine(DATABASE_URL)

# Créer une session pour interagir avec la base
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Classe de base pour tous les modèles
Base = declarative_base()

# Dépendance pour obtenir une session de base de données
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()