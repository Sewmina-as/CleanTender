from typing import Annotated

from fastapi import APIRouter, Depends, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.errors import AppError, ConflictError
from app.core.security import (
    create_access_token,
    get_current_user,
    hash_password,
    verify_password,
)
from app.db.session import get_db
from app.models.user import User
from app.schemas.user import Token, UserCreate, UserLogin, UserOut

router = APIRouter(prefix="/auth", tags=["auth"])
DbSession = Annotated[Session, Depends(get_db)]


def seed_demo_users_if_empty(db: Session) -> None:
    """Seeds default demo users if they do not exist."""
    demos = [
        {
            "email": "buyer@health.gov",
            "password": "CleanTender2026!",
            "full_name": "Dr. Malik Jayasuriya",
            "role": "buyer",
            "organization": "Ministry of Health, Sri Lanka",
            "wallet_address": "addr_test1qr05n3r02weqt8mpr5yf9vvnzhqzg707wd55xwh5g8vnzt40ztrvw8yq7v2r4lk0slfw3lzzmj9sqfv65uqyzm7vm77qh30u2e",
        },
        {
            "email": "vendor@apex.io",
            "password": "CleanTender2026!",
            "full_name": "Kasun Fernando",
            "role": "vendor",
            "organization": "Apex Engineering & Power Ltd",
            "wallet_address": "addr_test1qz2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp",
        },
        {
            "email": "auditor@transparency.org",
            "password": "CleanTender2026!",
            "full_name": "Elena Silva",
            "role": "auditor",
            "organization": "National Audit Commission",
            "wallet_address": None,
        },
    ]

    for d in demos:
        existing = db.scalar(select(User).where(User.email == d["email"]))
        if not existing:
            u = User(
                email=d["email"],
                password_hash=hash_password(d["password"]),
                full_name=d["full_name"],
                role=d["role"],
                organization=d["organization"],
                wallet_address=d["wallet_address"],
            )
            db.add(u)
    db.commit()


@router.post("/register", response_model=Token, status_code=status.HTTP_201_CREATED)
def register(user_in: UserCreate, db: DbSession) -> Token:
    if user_in.role != "vendor":
        raise AppError(403, "forbidden", "Buyer and auditor accounts must be provisioned by an administrator")
    if user_in.role == "admin":
        raise AppError(403, "forbidden", "Admin accounts cannot be created through sign-up")
    existing = db.scalar(select(User).where(User.email == user_in.email.lower()))
    if existing:
        raise ConflictError("email_exists", "A user with this email already exists")

    user = User(
        email=user_in.email.lower(),
        password_hash=hash_password(user_in.password),
        full_name=user_in.full_name.strip(),
        role=user_in.role,
        organization=user_in.organization.strip() if user_in.organization else None,
        wallet_address=user_in.wallet_address.strip() if user_in.wallet_address else None,
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    token = create_access_token(user_id=user.id, role=user.role, email=user.email)
    return Token(access_token=token, user=UserOut.model_validate(user))


@router.post("/login", response_model=Token)
def login(login_in: UserLogin, db: DbSession) -> Token:
    if settings.is_development:
        seed_demo_users_if_empty(db)
    user = db.scalar(select(User).where(User.email == login_in.email.lower()))
    if not user or not verify_password(login_in.password, user.password_hash):
        raise AppError(401, "invalid_credentials", "Invalid email or password")

    token = create_access_token(user_id=user.id, role=user.role, email=user.email)
    return Token(access_token=token, user=UserOut.model_validate(user))


@router.get("/me", response_model=UserOut)
def me(current_user: Annotated[User, Depends(get_current_user)]) -> User:
    return current_user


@router.post("/seed", status_code=status.HTTP_200_OK)
def seed(db: DbSession) -> dict[str, str]:
    if not settings.is_development:
        raise AppError(403, "forbidden", "Demo accounts are only available in development")
    seed_demo_users_if_empty(db)
    return {"status": "ok", "message": "Demo users seeded successfully"}
