from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime


# --- Auth Schemas ---
class UserCreate(BaseModel):
    email: EmailStr
    password: str

class UserOut(BaseModel):
    id: int
    email: str
    created_at: datetime

    model_config = {"from_attributes": True}

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


# --- Analysis Schemas ---
class AnalysisCreate(BaseModel):
    target_job: str

class SkillItem(BaseModel):
    name: str
    level: str        # "strong" | "needs_work" | "missing"
    note: Optional[str] = None

class RoadmapStep(BaseModel):
    week: str
    title: str
    description: str
    resources: Optional[List[str]] = []

class Roadmap(BaseModel):
    steps: List[RoadmapStep]

class AnalysisOut(BaseModel):
    id: int
    target_job: str
    match_score: Optional[int] = None
    skills: Optional[List[SkillItem]] = None
    roadmap: Optional[Roadmap] = None
    created_at: datetime

    model_config = {"from_attributes": True}
