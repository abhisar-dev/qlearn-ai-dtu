"""Authentication endpoints: register, login, logout (JWT revocation + HttpOnly cookie), and profile."""

from datetime import datetime, timezone
import re
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Request, Response, status
from fastapi.security import HTTPAuthorizationCredentials
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.core.database import get_db
from app.core.security import (
    MAX_PASSWORD_UTF8_BYTES,
    bearer_scheme,
    create_access_token,
    decode_token,
    extract_raw_token,
    get_current_user,
    hash_password,
    prune_expired_revoked_tokens,
    verify_password,
)
from app.models.models import User, RevokedToken

router = APIRouter(prefix="/auth", tags=["Authentication"])

_EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
_VALID_LEVELS = {"beginner", "intermediate", "advanced"}


class RegisterRequest(BaseModel):
    email: str = Field(min_length=5, max_length=255)
    full_name: str = Field(min_length=2, max_length=120)
    password: str = Field(min_length=8, max_length=MAX_PASSWORD_UTF8_BYTES)
    learner_level: str = Field(default="beginner")


class LoginRequest(BaseModel):
    email: str = Field(min_length=1, max_length=255)
    password: str = Field(min_length=1, max_length=256)


class ProfileUpdateRequest(BaseModel):
    full_name: Optional[str] = Field(default=None, min_length=2, max_length=120)
    learner_level: Optional[str] = None
    public_passport_enabled: Optional[bool] = None


def _user_dict(user: User) -> dict:
    return {
        "id": user.id,
        "email": user.email,
        "full_name": user.full_name,
        "role": user.role,
        "learner_level": user.learner_level,
        "public_passport_enabled": bool(getattr(user, "public_passport_enabled", False)),
        "created_at": user.created_at.isoformat() if user.created_at else None,
    }


def _set_auth_cookie(response: Response, token: str) -> None:
    settings = get_settings()
    secure = settings.cookie_secure or settings.environment.lower() == "production"
    response.set_cookie(
        key=settings.auth_cookie_name,
        value=token,
        httponly=True,
        samesite="lax",
        secure=secure,
        max_age=settings.jwt_expire_minutes * 60,
        path="/",
    )


def _clear_auth_cookie(response: Response) -> None:
    settings = get_settings()
    secure = settings.cookie_secure or settings.environment.lower() not in {"development", "dev", "test", "testing"}
    response.delete_cookie(
        key=settings.auth_cookie_name,
        path="/",
        samesite="lax",
        httponly=True,
        secure=secure,
    )


@router.post("/register", status_code=status.HTTP_201_CREATED)
def register(payload: RegisterRequest, response: Response, db: Session = Depends(get_db)):
    email = payload.email.strip().lower()
    if not _EMAIL_RE.match(email):
        raise HTTPException(status_code=422, detail="Invalid email address format.")
    if len(payload.password.encode("utf-8")) > MAX_PASSWORD_UTF8_BYTES:
        raise HTTPException(
            status_code=422,
            detail=f"Password must not exceed {MAX_PASSWORD_UTF8_BYTES} UTF-8 bytes.",
        )
    if payload.learner_level not in _VALID_LEVELS:
        raise HTTPException(
            status_code=422,
            detail="learner_level must be one of: beginner, intermediate, advanced.",
        )

    if db.query(User).filter(User.email == email).first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="An account with this email already exists.",
        )

    user = User(
        email=email,
        full_name=payload.full_name.strip(),
        password_hash=hash_password(payload.password),
        role="student",
        learner_level=payload.learner_level,
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    token, _, expires = create_access_token(user.id, user.email)
    _set_auth_cookie(response, token)
    return {
        "access_token": token,
        "token_type": "bearer",
        "expires_at": expires.isoformat(),
        "user": _user_dict(user),
    }


@router.post("/login")
def login(payload: LoginRequest, response: Response, db: Session = Depends(get_db)):
    email = payload.email.strip().lower()
    user = db.query(User).filter(User.email == email).first()
    if not user or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )

    token, _, expires = create_access_token(user.id, user.email)
    _set_auth_cookie(response, token)
    return {
        "access_token": token,
        "token_type": "bearer",
        "expires_at": expires.isoformat(),
        "user": _user_dict(user),
    }


@router.post("/logout")
def logout(
    request: Request,
    response: Response,
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(bearer_scheme),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    raw_token = extract_raw_token(request, credentials)
    if raw_token:
        from sqlalchemy.exc import IntegrityError

        payload = decode_token(raw_token)
        jti = payload.get("jti")
        exp_ts = payload.get("exp")
        expires_at = datetime.fromtimestamp(exp_ts, tz=timezone.utc) if isinstance(exp_ts, (int, float)) else None
        prune_expired_revoked_tokens(db)
        if jti and not db.query(RevokedToken).filter(RevokedToken.jti == jti).first():
            db.add(RevokedToken(jti=jti, expires_at=expires_at))
            try:
                db.commit()
            except IntegrityError:
                db.rollback()
        else:
            db.commit()
    _clear_auth_cookie(response)
    return {"status": "logged_out", "user_id": current_user.id}


@router.get("/me")
def get_me(current_user: User = Depends(get_current_user)):
    return {"user": _user_dict(current_user)}


@router.patch("/me")
def update_me(
    payload: ProfileUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if payload.full_name is not None:
        cleaned = payload.full_name.strip()
        if len(cleaned) < 2:
            raise HTTPException(status_code=422, detail="Full name must be at least 2 characters.")
        current_user.full_name = cleaned
    if payload.learner_level is not None:
        if payload.learner_level not in _VALID_LEVELS:
            raise HTTPException(
                status_code=422,
                detail="learner_level must be one of: beginner, intermediate, advanced.",
            )
        current_user.learner_level = payload.learner_level
    if payload.public_passport_enabled is not None:
        current_user.public_passport_enabled = payload.public_passport_enabled
    db.commit()
    db.refresh(current_user)
    return {"user": _user_dict(current_user)}
