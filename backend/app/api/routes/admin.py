from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.database_models import User, StudentProfile, Company, Document, DocumentChunk
from app.api.routes.auth import require_role
from app.core.security import hash_password

router = APIRouter(prefix="/admin", tags=["Administration"])

@router.post("/admins", status_code=201)
def create_admin(
    payload: dict,
    db: Session = Depends(get_db),
    admin: User = Depends(require_role("admin")),
):
    name = str(payload.get("name", "")).strip()
    email = str(payload.get("email", "")).strip().lower()
    password = payload.get("password", "")
    if not name or not email or not isinstance(password, str) or len(password) < 8:
        raise HTTPException(status_code=400, detail="Name, valid email and a password of at least 8 characters are required.")
    if db.query(User).filter(User.email == email).first():
        raise HTTPException(status_code=409, detail="An account with this email already exists.")
    user = User(name=name, email=email, hashed_password=hash_password(password), role="admin", account_status="active")
    db.add(user)
    db.commit()
    db.refresh(user)
    return {"id": user.id, "name": user.name, "email": user.email, "role": user.role}

@router.get("/admins")
def list_admins(
    db: Session = Depends(get_db),
    admin: User = Depends(require_role("admin")),
):
    return [
        {"id": user.id, "name": user.name, "email": user.email, "account_status": getattr(user, "account_status", "active")}
        for user in db.query(User).filter(User.role == "admin").order_by(User.id).all()
    ]

@router.get("/dashboard")
def admin_dashboard(
    db: Session = Depends(get_db),
    admin: User = Depends(require_role("admin")),
):
    students = db.query(User).filter(User.role == "student").count()
    admins = db.query(User).filter(User.role == "admin").count()
    companies = db.query(Company).count()
    active_drives = db.query(Company).filter(Company.status == "active").count()
    documents = db.query(Document).count()
    chunks = db.query(DocumentChunk).count()
    return {
        "total_students": students,
        "total_admins": admins,
        "total_companies": companies,
        "active_drives": active_drives,
        "indexed_documents": documents,
        "indexed_chunks": chunks,
        "knowledge_base_status": "available" if documents or chunks else "empty",
    }

@router.get("/students")
def list_students(
    db: Session = Depends(get_db),
    admin: User = Depends(require_role("admin")),
):
    users = db.query(User).filter(User.role == "student").all()
    result = []
    for user in users:
        profile = user.profile
        result.append({
            "id": user.id,
            "name": user.name,
            "email": user.email,
            "account_status": getattr(user, "account_status", "active"),
            "branch": profile.branch if profile else None,
            "cgpa": profile.cgpa if profile else None,
            "backlogs": profile.backlogs if profile else None,
            "preferred_role": profile.preferred_role if profile else None,
        })
    return result

@router.patch("/students/{student_id}/status")
def update_student_status(
    student_id: int,
    payload: dict,
    db: Session = Depends(get_db),
    admin: User = Depends(require_role("admin")),
):
    status_value = payload.get("account_status")
    if status_value not in ("active", "inactive"):
        raise HTTPException(status_code=400, detail="account_status must be active or inactive.")
    student = db.query(User).filter(User.id == student_id, User.role == "student").first()
    if not student:
        raise HTTPException(status_code=404, detail="Student not found.")
    student.account_status = status_value
    db.commit()
    db.refresh(student)
    return {"id": student.id, "account_status": student.account_status}
