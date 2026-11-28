from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException
from sqlalchemy.orm import Session
import json
import os
import uuid
from pathlib import PurePath
import pymupdf
from app.core.database import get_db
from app.api.routes.auth import require_role
from app.models.database_models import User, ResumeAnalysis
from app.models.schemas import ResumeGuidanceRequest, ResumeGuidanceResponse
from app.services.career_engine import CareerEngine

router = APIRouter(prefix="/resume", tags=["Resume"])

@router.post("/guidance", response_model=ResumeGuidanceResponse)
def get_resume_guidance(request: ResumeGuidanceRequest, user: User = Depends(require_role("student")), db: Session = Depends(get_db)):
    result = CareerEngine.generate_resume_guidance(
        target_role=request.target_role,
        student_skills=request.skills,
        projects=request.projects or ""
    )
    db.add(ResumeAnalysis(
        user_id=user.id,
        target_role=request.target_role,
        analysis_result=json.dumps(result),
        score=result.get("ats_score"),
    ))
    db.commit()
    return result

@router.post("/analyze", response_model=ResumeGuidanceResponse)
async def analyze_resume(
    target_role: str = Form("Software Developer"),
    file: UploadFile = File(...),
    user: User = Depends(require_role("student")),
    db: Session = Depends(get_db),
):
    filename = PurePath(file.filename or "resume.pdf").name
    if not filename.lower().endswith(".pdf") or file.content_type not in ("application/pdf", None):
        raise HTTPException(status_code=400, detail="Only PDF resume files are supported.")

    content = await file.read()
    if len(content) > 10 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Resume exceeds the 10 MB upload limit.")
    if not content.startswith(b"%PDF"):
        raise HTTPException(status_code=400, detail="The uploaded file is not a valid PDF.")

    resume_dir = os.path.join(os.getcwd(), "data", "resumes")
    os.makedirs(resume_dir, exist_ok=True)
    stored_name = f"{uuid.uuid4().hex}_{filename}"
    storage_path = os.path.join(resume_dir, stored_name)
    with open(storage_path, "wb") as resume_file:
        resume_file.write(content)

    try:
        document = pymupdf.open(storage_path)
        resume_text = "\n".join(page.get_text() for page in document)
        document.close()
    except Exception as exc:
        raise HTTPException(status_code=400, detail=f"Unable to read resume PDF: {exc}")

    if not resume_text.strip():
        raise HTTPException(status_code=400, detail="No readable text was found in the resume PDF.")

    resume_lower = resume_text.lower()
    role_terms = {
        "Software Developer": ["python", "java", "c++", "javascript", "sql", "git", "api", "dsa"],
        "Data Analyst": ["sql", "python", "excel", "tableau", "power bi", "statistics", "pandas"],
        "AI/ML Engineer": ["python", "machine learning", "deep learning", "pytorch", "tensorflow", "sql"],
        "Web Developer": ["html", "css", "javascript", "react", "node", "api"],
        "Cybersecurity": ["network", "linux", "security", "owasp", "wireshark", "cryptography"],
        "Cloud Engineer": ["aws", "azure", "docker", "kubernetes", "terraform", "linux", "ci/cd"],
    }.get(target_role, ["python", "sql", "git"])
    matched = [term for term in role_terms if term in resume_lower]
    missing = [term for term in role_terms if term not in resume_lower]
    section_score = sum(10 for section in ("education", "experience", "skills", "projects") if section in resume_lower)
    keyword_score = round((len(matched) / len(role_terms)) * 40)
    length_score = 20 if len(resume_text) >= 1200 else 10 if len(resume_text) >= 500 else 5
    ats_score = min(100, section_score + keyword_score + length_score)

    bullets = [
        f"Quantify the impact of a relevant {target_role} project using measurable results.",
        "Use action verbs and include technologies, metrics and outcomes for each achievement.",
    ]
    if missing:
        bullets.append(f"Add evidence of relevant skills: {', '.join(missing[:5])}.")

    result = {
        "target_role": target_role,
        "ats_score": ats_score,
        "score_breakdown": {
            "section_structure": section_score,
            "role_keyword_match": keyword_score,
            "resume_detail": length_score,
        },
        "highlight_skills": matched,
        "suggested_bullet_points": bullets,
        "missing_skill_areas": missing,
        "disclaimer": "This transparent rule-based score compares resume text with role keywords and core resume sections; it is not a recruiter decision or guarantee.",
    }
    db.add(ResumeAnalysis(
        user_id=user.id,
        target_role=target_role,
        resume_storage_reference=storage_path,
        analysis_result=json.dumps(result),
        score=ats_score,
    ))
    db.commit()
    return result

@router.get("/history")
def get_resume_history(user: User = Depends(require_role("student")), db: Session = Depends(get_db)):
    records = db.query(ResumeAnalysis).filter(ResumeAnalysis.user_id == user.id).order_by(ResumeAnalysis.created_at.desc()).all()
    return [{"id": r.id, "target_role": r.target_role, "score": r.score, "analysis": json.loads(r.analysis_result), "created_at": r.created_at.isoformat()} for r in records]
