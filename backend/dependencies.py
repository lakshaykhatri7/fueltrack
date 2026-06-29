from typing import Annotated

from fastapi import Depends, HTTPException
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError, jwt
from sqlalchemy.orm import Session

from config import settings
from database import get_database
from models import User


read_token = OAuth2PasswordBearer(tokenUrl="/api/auth/login")
Database = Annotated[Session, Depends(get_database)]


def get_current_user(token: Annotated[str, Depends(read_token)], database: Database):
    try:
        data = jwt.decode(token, settings.secret_key, algorithms=["HS256"])
        user_id = int(data["sub"])
    except (JWTError, KeyError, ValueError):
        raise HTTPException(status_code=401, detail="Invalid login")

    user = database.get(User, user_id)
    if not user:
        raise HTTPException(status_code=401, detail="User not found")
    return user


CurrentUser = Annotated[User, Depends(get_current_user)]


def require_role(user, role):
    if user.role != role:
        raise HTTPException(status_code=403, detail="Access denied")

