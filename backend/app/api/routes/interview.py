from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
import json
from app.core.database import get_db
from app.api.routes.auth import require_role
from app.models.database_models import User, InterviewPreparation
from app.models.schemas import InterviewPrepRequest, InterviewPrepResponse
from app.services.career_engine import CareerEngine

router = APIRouter(prefix="/interview", tags=["Interview"])

@router.post("/generate", response_model=InterviewPrepResponse)
def generate_interview_prep(request: InterviewPrepRequest, user: User = Depends(require_role("student")), db: Session = Depends(get_db)):
    result = CareerEngine.generate_interview_questions(
        target_role=request.target_role,
        topic=request.topic or "All",
        difficulty=request.difficulty or "Intermediate"
    )
    db.add(InterviewPreparation(
        user_id=user.id,
        role=request.target_role,
        topic=request.topic or "All",
        difficulty=request.difficulty or "Intermediate",
        questions=json.dumps(result),
    ))
    db.commit()
    return result

@router.get("/history")
def get_interview_history(user: User = Depends(require_role("student")), db: Session = Depends(get_db)):
    records = db.query(InterviewPreparation).filter(InterviewPreparation.user_id == user.id).order_by(InterviewPreparation.created_at.desc()).all()
    return [{"id": r.id, "role": r.role, "topic": r.topic, "difficulty": r.difficulty, "preparation": json.loads(r.questions), "created_at": r.created_at.isoformat()} for r in records]
