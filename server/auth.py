from datetime import datetime, timedelta, timezone
from typing import Optional
from passlib.context import CryptContext
from jose import jwt
import os

SECRET_KEY = os.getenv("SECRET_KEY")
ALGORITHM = os.getenv("ALGORITHM")
ACCESS_TOKEN_EXPIRE_MINUTES = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", 30))

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# --- MODIFIED FUNCTION ---
def verify_password(plain_password: str, hashed_password: str) -> bool:
    """Verifies a password, truncating to 72 bytes for bcrypt compatibility."""
    # 1. Encode the string to bytes
    password_bytes = plain_password.encode('utf-8')
    
    # 2. Truncate to the 72-byte limit
    truncated_bytes = password_bytes[:72]
    
    # 3. Verify the truncated bytes
    try:
        return pwd_context.verify(truncated_bytes, hashed_password)
    except Exception:
        return False # Fallback for safety

# --- MODIFIED FUNCTION ---
def get_password_hash(password: str) -> str:
    """Hashes a password, truncating to 72 bytes for bcrypt compatibility."""
    # 1. Encode the string to bytes
    password_bytes = password.encode('utf-8')
    
    # 2. Truncate to the 72-byte limit
    truncated_bytes = password_bytes[:72]
    
    # 3. Hash the truncated bytes
    return pwd_context.hash(truncated_bytes)

# --- UNCHANGED FUNCTION ---
def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(minutes=ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire})
    encoded_jwt = jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)
    return encoded_jwt