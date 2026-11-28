import getpass
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "backend"))

from app.core.database import SessionLocal
from app.core.security import hash_password
from app.models.database_models import User

def main():
    if len(sys.argv) != 2:
        print("Usage: python scripts\\reset_password.py <account-email>")
        return 2

    email = sys.argv[1].strip().lower()
    password = getpass.getpass("New password (minimum 8 characters): ")
    confirmation = getpass.getpass("Confirm new password: ")
    if password != confirmation:
        print("Passwords do not match.")
        return 1
    try:
        password_hash = hash_password(password)
    except ValueError as exc:
        print(str(exc))
        return 1

    db = SessionLocal()
    try:
        user = db.query(User).filter(User.email == email).first()
        if not user:
            print("No account found for that email.")
            return 1
        user.hashed_password = password_hash
        db.commit()
        print(f"Password reset successfully for {user.email}.")
        return 0
    finally:
        db.close()

if __name__ == "__main__":
    raise SystemExit(main())
