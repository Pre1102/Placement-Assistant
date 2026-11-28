import jwt
import os
import secrets
import hashlib
import base64
from datetime import datetime, timedelta
from typing import Optional, Dict, Any

# Simple secret key for demo JWT signing
SECRET_KEY = os.getenv("JWT_SECRET", "careercampusai-dev-change-me")
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_DAYS = 7

def hash_password(password: str) -> str:
    """Hash a password with PBKDF2-SHA256 and a per-password random salt."""
    if len(password) < 8:
        raise ValueError("Password must be at least 8 characters.")
    salt = secrets.token_bytes(16)
    derived = hashlib.pbkdf2_hmac("sha256", password.encode("utf-8"), salt, 200_000)
    return "pbkdf2_sha256$200000$" + base64.b64encode(salt).decode("ascii") + "$" + base64.b64encode(derived).decode("ascii")

def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verify a PBKDF2-SHA256 password, with compatibility for legacy demo hashes."""
    if not hashed_password:
        return False
    try:
        algorithm, iterations, salt_text, digest_text = hashed_password.split("$", 3)
        if algorithm != "pbkdf2_sha256":
            return False
        iterations = int(iterations)
        derived = hashlib.pbkdf2_hmac(
            "sha256",
            plain_password.encode("utf-8"),
            base64.b64decode(salt_text),
            iterations,
        )
        return secrets.compare_digest(base64.b64encode(derived).decode("ascii"), digest_text)
    except Exception:
        # Compatibility with hashes created by earlier versions of this project.
        legacy = hashlib.sha256(f"{SECRET_KEY}:{plain_password}".encode("utf-8")).hexdigest()
        return secrets.compare_digest(legacy, hashed_password)

def create_access_token(data: Dict[str, Any], expires_delta: Optional[timedelta] = None) -> str:
    """Generate JWT access token."""
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(days=ACCESS_TOKEN_EXPIRE_DAYS)
    
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt

def decode_access_token(token: str) -> Optional[Dict[str, Any]]:
    """Decode and validate JWT access token."""
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload
    except Exception:
        return None
