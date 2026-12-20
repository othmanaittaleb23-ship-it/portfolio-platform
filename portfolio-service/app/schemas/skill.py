from pydantic import BaseModel
from typing import Optional

class SkillBase(BaseModel):
    category: str
    name: str
    level: str
    icon_svg_type: Optional[str] = None

class SkillCreate(SkillBase):
    pass

class SkillUpdate(BaseModel):
    category: Optional[str] = None
    name: Optional[str] = None
    level: Optional[str] = None
    icon_svg_type: Optional[str] = None

class SkillResponse(SkillBase):
    id: int

    class Config:
        from_attributes = True