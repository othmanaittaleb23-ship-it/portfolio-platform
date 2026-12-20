from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import projects, skills, experiences, certifications
from app.database import engine, Base

# Créer les tables (si elles n'existent pas déjà)
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Portfolio Service API",
    description="API pour gérer les projets, compétences, expériences et certifications",
    version="1.0.0"
)

# Configuration CORS (le Gateway s'en occupe, mais on autorise les appels locaux)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:8080", "http://localhost:4200"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Inclure les routes
app.include_router(projects.router)
app.include_router(skills.router)
app.include_router(experiences.router)
app.include_router(certifications.router)

@app.get("/")
def read_root():
    return {"message": "Portfolio Service API", "docs": "/docs"}