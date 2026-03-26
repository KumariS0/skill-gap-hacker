import json
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from database import get_db
from auth import get_current_user
import models, schemas
from services.file_service import extract_text_from_file
from services.ai_service import analyze_gap
from typing import List

router = APIRouter(prefix="/analysis", tags=["analysis"])


@router.post("/upload", response_model=schemas.AnalysisOut)
async def upload_and_analyze(
    resume_file: UploadFile = File(...),
    target_job: str = Form(...),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    # Extract text from resume
    try:
        resume_text = await extract_text_from_file(resume_file)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    if not resume_text or len(resume_text.strip()) < 50:
        raise HTTPException(status_code=400, detail="Resume appears to be empty or too short.")

    # Call AI
    try:
        result = await analyze_gap(resume_text, target_job)
    except (ValueError, RuntimeError) as e:
        raise HTTPException(status_code=500, detail=str(e))

    # Persist to DB
    analysis = models.Analysis(
        user_id=current_user.id,
        target_job=target_job,
        resume_text=resume_text,
        result_json=json.dumps(result)
    )
    db.add(analysis)
    db.commit()
    db.refresh(analysis)

    return _build_response(analysis, result)


@router.get("/history", response_model=List[schemas.AnalysisOut])
def get_history(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    analyses = (
        db.query(models.Analysis)
        .filter(models.Analysis.user_id == current_user.id)
        .order_by(models.Analysis.created_at.desc())
        .all()
    )
    results = []
    for a in analyses:
        try:
            parsed = json.loads(a.result_json) if a.result_json else {}
        except Exception:
            parsed = {}
        results.append(_build_response(a, parsed))
    return results


@router.get("/{analysis_id}", response_model=schemas.AnalysisOut)
def get_analysis(
    analysis_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    analysis = db.query(models.Analysis).filter(
        models.Analysis.id == analysis_id,
        models.Analysis.user_id == current_user.id
    ).first()
    if not analysis:
        raise HTTPException(status_code=404, detail="Analysis not found")
    try:
        parsed = json.loads(analysis.result_json) if analysis.result_json else {}
    except Exception:
        parsed = {}
    return _build_response(analysis, parsed)


def _build_response(analysis: models.Analysis, data: dict) -> schemas.AnalysisOut:
    skills = None
    roadmap = None
    match_score = data.get("match_score")

    raw_skills = data.get("skills", [])
    if raw_skills:
        skills = [schemas.SkillItem(**s) for s in raw_skills]

    raw_roadmap = data.get("roadmap")
    if raw_roadmap and "steps" in raw_roadmap:
        steps = [schemas.RoadmapStep(**s) for s in raw_roadmap["steps"]]
        roadmap = schemas.Roadmap(steps=steps)

    return schemas.AnalysisOut(
        id=analysis.id,
        target_job=analysis.target_job,
        match_score=match_score,
        skills=skills,
        roadmap=roadmap,
        created_at=analysis.created_at
    )
