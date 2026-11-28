from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import Optional

from app.core.database import get_db
from app.models.schemas import StudentProfileResponse, StudentProfileCreate
from app.models.database_models import User, StudentProfile
from app.api.routes.auth import get_current_user

router = APIRouter(prefix="/profile", tags=["Profile"])

@router.get("", response_model=StudentProfileResponse)
def get_profile(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if user.role != "student":
        raise HTTPException(status_code=403, detail="Student profile access required.")

    profile = db.query(StudentProfile).filter(StudentProfile.user_id == user.id).first()
    if not profile:
        profile = StudentProfile(
            user_id=user.id,
            branch="Computer Engineering",
            cgpa=7.2,
            graduation_year=2027,
            backlogs=1,
            skills="Python, C++, SQL, HTML, CSS",
            preferred_role="Data Analyst"
        )
        db.add(profile)
        db.commit()
        db.refresh(profile)

    return StudentProfileResponse(
        id=profile.id,
        user_id=profile.user_id,
        branch=profile.branch,
        cgpa=profile.cgpa,
        graduation_year=profile.graduation_year,
        backlogs=profile.backlogs,
        skills=profile.skills,
        preferred_role=profile.preferred_role,
        name=user.name,
        email=user.email
    )

@router.put("", response_model=StudentProfileResponse)
def update_profile(data: StudentProfileCreate, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    if user.role != "student":
        raise HTTPException(status_code=403, detail="Student profile access required.")

    profile = db.query(StudentProfile).filter(StudentProfile.user_id == user.id).first()
    if not profile:
        profile = StudentProfile(user_id=user.id)
        db.add(profile)

    profile.branch = data.branch
    profile.cgpa = data.cgpa
    profile.graduation_year = data.graduation_year
    profile.backlogs = data.backlogs
    profile.skills = data.skills
    profile.preferred_role = data.preferred_role

    db.commit()
    db.refresh(profile)

    return StudentProfileResponse(
        id=profile.id,
        user_id=profile.user_id,
        branch=profile.branch,
        cgpa=profile.cgpa,
        graduation_year=profile.graduation_year,
        backlogs=profile.backlogs,
        skills=profile.skills,
        preferred_role=profile.preferred_role,
        name=user.name,
        email=user.email
    )
