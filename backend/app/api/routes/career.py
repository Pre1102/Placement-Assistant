from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
import json
from app.core.database import get_db
from app.api.routes.auth import require_role
from app.models.database_models import User, CareerRoadmap
from app.models.schemas import CareerRoadmapRequest, CareerRoadmapResponse
from app.services.career_engine import CareerEngine

router = APIRouter(prefix="/career", tags=["Career"])

@router.post("/roadmap", response_model=CareerRoadmapResponse)
def get_career_roadmap(request: CareerRoadmapRequest, user: User = Depends(require_role("student")), db: Session = Depends(get_db)):
    result = CareerEngine.get_roadmap(
        target_role=request.target_role,
        current_level=request.current_skill_level or "Beginner",
        prep_time=request.preparation_time or "3 Months"
    )
    db.add(CareerRoadmap(
        user_id=user.id,
        target_role=request.target_role,
        timeline=request.preparation_time or "3 Months",
        roadmap_content=json.dumps(result),
    ))
    db.commit()
    return result

@router.get("/history")
def get_career_history(user: User = Depends(require_role("student")), db: Session = Depends(get_db)):
    records = db.query(CareerRoadmap).filter(CareerRoadmap.user_id == user.id).order_by(CareerRoadmap.created_at.desc()).all()
    return [{"id": r.id, "target_role": r.target_role, "timeline": r.timeline, "roadmap": json.loads(r.roadmap_content), "created_at": r.created_at.isoformat()} for r in records]
