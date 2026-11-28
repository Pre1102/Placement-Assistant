import os
import sys
import json

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BACKEND = os.path.join(ROOT, "backend")
sys.path.insert(0, BACKEND)

from app.core.database import Base, engine, SessionLocal
from app.core.security import hash_password
from app.models.database_models import User, StudentProfile, Company

DEMO_PASSWORD = "Student@123"
ADMIN_PASSWORD = "Admin@123"

STUDENTS = [
    ("Aarav Sharma", "student@careercampusai.demo", "Computer Engineering", 8.13, 0, "Python, C++, SQL, React", "Software Developer", 2027),
    ("Meera Iyer", "meera@careercampusai.demo", "Information Technology", 7.42, 1, "Python, SQL, Tableau, Excel", "Data Analyst", 2027),
    ("Rohan Patil", "rohan@careercampusai.demo", "Computer Science & Engineering", 9.05, 0, "Python, PyTorch, SQL, ML", "AI/ML Engineer", 2027),
    ("Sara Khan", "sara@careercampusai.demo", "Electronics & Telecom", 6.84, 2, "C, Python, Networking", "Cybersecurity Engineer", 2027),
    ("Aditya Rao", "aditya@careercampusai.demo", "Electrical Engineering", 7.10, 1, "Python, MATLAB, IoT", "Cloud Engineer", 2027),
    ("Priya Nair", "priya@careercampusai.demo", "Computer Engineering", 6.55, 2, "JavaScript, React, Node.js", "Web Developer", 2027),
    ("Kunal Joshi", "kunal@careercampusai.demo", "Information Technology", 7.75, 0, "Java, DSA, Spring, SQL", "Software Developer", 2027),
    ("Ananya Das", "ananya@careercampusai.demo", "Computer Science & Engineering", 8.60, 1, "Python, Statistics, Power BI", "Data Analyst", 2027),
]

ADMINS = [
    ("Placement Admin", "admin@careercampusai.demo", ADMIN_PASSWORD),
    ("Knowledge Base Admin", "kb.admin@careercampusai.demo", ADMIN_PASSWORD),
]

COMPANIES = [
    ("Demo Company A", "Software Engineer", "8.5 LPA", 7.0, 0, ["Computer Engineering", "Computer Science & Engineering"], ["Online Technical Assessment", "Technical Interview", "HR Round"]),
    ("Demo Company B", "Data Analyst", "6.8 LPA", 6.5, 1, ["Computer Engineering", "Computer Science & Engineering", "Information Technology", "Electronics & Telecom"], ["Aptitude and Coding", "SQL/Python Interview", "HR Round"]),
    ("Demo Company C", "AI/ML Engineer", "14.0 LPA", 7.5, 0, ["Computer Engineering", "Computer Science & Engineering"], ["Resume Screening", "ML Test", "Technical Interview", "Founder Round"]),
    ("Demo Company D", "Associate Security Analyst", "5.5 LPA", 6.0, 2, ["Computer Engineering", "Computer Science & Engineering", "Information Technology", "Electronics & Telecom", "Electrical Engineering"], ["Networking Test", "Technical Interview", "HR Interview"]),
    ("Demo Cloud Labs", "Cloud Engineer", "9.2 LPA", 7.0, 1, ["Computer Engineering", "Computer Science & Engineering", "Information Technology"], ["Cloud Fundamentals", "Technical Interview", "HR Round"]),
    ("Demo WebWorks", "Web Developer", "5.8 LPA", 6.0, 2, ["Computer Engineering", "Computer Science & Engineering", "Information Technology"], ["Coding Assignment", "Technical Interview", "HR Round"]),
    ("Demo FinTech One", "Data Analyst", "7.6 LPA", 7.2, 1, ["Computer Engineering", "Computer Science & Engineering", "Information Technology"], ["Aptitude Test", "Case Study", "Interview"]),
    ("Demo Systems India", "Software Developer", "10.0 LPA", 7.5, 0, ["Computer Engineering", "Computer Science & Engineering"], ["DSA Test", "System Design", "HR Round"]),
    ("Demo SecureGrid", "Cybersecurity Engineer", "8.2 LPA", 7.0, 1, ["Computer Engineering", "Computer Science & Engineering", "Electronics & Telecom"], ["Security Assessment", "Technical Interview", "HR Round"]),
    ("Demo AI Research", "Machine Learning Engineer", "12.5 LPA", 8.0, 0, ["Computer Engineering", "Computer Science & Engineering"], ["ML Coding", "Research Discussion", "Final Interview"]),
]

def seed_database(reset=False):
    Base.metadata.create_all(bind=engine)
    with engine.begin() as connection:
        columns = connection.exec_driver_sql("PRAGMA table_info(users)").all()
        column_names = {row[1] for row in columns}
        migrations = {
            "hashed_password": "VARCHAR(255)",
            "role": "VARCHAR(20) DEFAULT 'student'",
            "account_status": "VARCHAR(20) DEFAULT 'active'",
            "created_at": "DATETIME",
            "updated_at": "DATETIME",
        }
        for column_name, column_type in migrations.items():
            if column_name not in column_names:
                connection.exec_driver_sql(
                    f"ALTER TABLE users ADD COLUMN {column_name} {column_type}"
                )
    db = SessionLocal()
    try:
        created_users = 0
        if reset:
            db.query(StudentProfile).delete()
            db.query(User).delete()
            db.query(Company).delete()
            db.commit()

        for name, email, branch, cgpa, backlogs, skills, role, graduation_year in STUDENTS:
            user = db.query(User).filter(User.email == email).first()
            if not user:
                user = User(name=name, email=email, hashed_password=hash_password(DEMO_PASSWORD), role="student", account_status="active")
                db.add(user)
                db.flush()
                created_users += 1
            if not user.profile:
                db.add(StudentProfile(
                    user_id=user.id, branch=branch, cgpa=cgpa, backlogs=backlogs,
                    skills=skills, preferred_role=role, graduation_year=graduation_year
                ))

        for name, email, password in ADMINS:
            user = db.query(User).filter(User.email == email).first()
            if not user:
                db.add(User(name=name, email=email, hashed_password=hash_password(password), role="admin", account_status="active"))
                created_users += 1

        created_companies = 0
        for name, role, ctc, min_cgpa, max_backlogs, branches, rounds in COMPANIES:
            if not db.query(Company).filter(Company.name == name).first():
                db.add(Company(
                    name=name, role=role, ctc=ctc, min_cgpa=min_cgpa,
                    max_backlogs=max_backlogs, eligible_branches=json.dumps(branches),
                    selection_rounds=json.dumps(rounds), status="active",
                    doc_source="Synthetic demo company record",
                ))
                created_companies += 1

        db.commit()
        print(f"Seed complete: {created_users} users created; {created_companies} companies created.")
        print("Student demo: student@careercampusai.demo / Student@123")
        print("Admin demo: admin@careercampusai.demo / Admin@123")
        return True
    finally:
        db.close()

if __name__ == "__main__":
    seed_database(reset="--reset" in sys.argv)
