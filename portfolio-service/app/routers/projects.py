from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.crud import project as crud_project
from app.schemas import ProjectCreate, ProjectUpdate, ProjectResponse
from app.auth import get_current_admin

router = APIRouter(prefix="/api/projects", tags=["Projects"])

# GET /api/projects (liste)
@router.get("", response_model=List[ProjectResponse], include_in_schema=False)
@router.get("/", response_model=List[ProjectResponse])
def read_projects(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    return crud_project.get_projects(db, skip=skip, limit=limit)

# POST /api/projects (créer)
@router.post("", response_model=ProjectResponse, status_code=status.HTTP_201_CREATED, include_in_schema=False)
@router.post("/", response_model=ProjectResponse, status_code=status.HTTP_201_CREATED)
def create_project(project: ProjectCreate, db: Session = Depends(get_db), admin: dict = Depends(get_current_admin)):
    return crud_project.create_project(db, project)

# GET /api/projects/{project_id} (un seul projet)
@router.get("/{project_id}", response_model=ProjectResponse)
def read_project(project_id: int, db: Session = Depends(get_db)):
    db_project = crud_project.get_project(db, project_id)
    if not db_project:
        raise HTTPException(status_code=404, detail="Projet non trouvé")
    return db_project

# PUT /api/projects/{project_id} (modifier)
@router.put("/{project_id}", response_model=ProjectResponse)
def update_project(project_id: int, project: ProjectUpdate, db: Session = Depends(get_db), admin: dict = Depends(get_current_admin)):
    db_project = crud_project.update_project(db, project_id, project)
    if not db_project:
        raise HTTPException(status_code=404, detail="Projet non trouvé")
    return db_project

# DELETE /api/projects/{project_id} (supprimer)
@router.delete("/{project_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_project(project_id: int, db: Session = Depends(get_db), admin: dict = Depends(get_current_admin)):
    if not crud_project.delete_project(db, project_id):
        raise HTTPException(status_code=404, detail="Projet non trouvé")