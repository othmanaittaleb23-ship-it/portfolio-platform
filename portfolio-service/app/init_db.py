from app.database import engine, Base
from app.models import Project, Skill, Experience, Certification

def init_db():
    print("Création des tables dans PostgreSQL...")
    Base.metadata.create_all(bind=engine)
    print("✅ Tables créées avec succès !")

if __name__ == "__main__":
    init_db()