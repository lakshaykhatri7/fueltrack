from datetime import datetime, timedelta, timezone

from jose import jwt
from passlib.context import CryptContext

from config import settings


password_tool = CryptContext(schemes=["bcrypt"], deprecated="auto")


def encrypt_password(password):
    return password_tool.hash(password)


def correct_password(password, encrypted_password):
    return password_tool.verify(password, encrypted_password)


def create_token(user):
    data = {
        "sub": str(user.id),
        "role": user.role,
        "exp": datetime.now(timezone.utc) + timedelta(hours=24),
    }
    return jwt.encode(data, settings.secret_key, algorithm="HS256")

