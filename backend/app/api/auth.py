from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import or_
from typing import List
import uuid
from backend.app.core.database import get_db
from backend.app.core.security import (
    verify_password, get_password_hash, create_access_token,
    get_current_user, require_roles
)
from backend.app.models.all_models import Profile
from backend.app.schemas.auth import (
    LoginRequest, TokenResponse, UserResponse,
    UserCreateRequest, UserUpdateRequest
)

router = APIRouter(prefix="/auth", tags=["Authentication"])

COMPANY_ACCOUNTS = {
    "admin": {
        "default_password": "kleanadmin",
        "id": "11111111-1111-1111-1111-111111111111",
        "email": "admin@kleanmaxpro.com",
        "full_name": "Super Admin",
        "role": "admin",
        "company_code": "all",
    },
    "superadmin": {
        "default_password": "kleanadmin",
        "id": "11111111-1111-1111-1111-111111111111",
        "email": "admin@kleanmaxpro.com",
        "full_name": "Super Admin",
        "role": "admin",
        "company_code": "all",
    },
    "kleanmaxpro": {
        "default_password": "kleanmaxpro",
        "id": "22222222-2222-2222-2222-222222222222",
        "email": "kleanmaxpro@kleanmaxpro.com",
        "full_name": "Klean Max Pro Staff",
        "role": "staff",
        "company_code": "kleanmaxpro",
    },
    "kleanmax": {
        "default_password": "kleanmax",
        "id": "33333333-3333-3333-3333-333333333333",
        "email": "kleanmax@kleanmax.com",
        "full_name": "Kleanmax Staff",
        "role": "staff",
        "company_code": "kleanmax",
    },
    "uniquepainters": {
        "default_password": "uniquepainters",
        "id": "44444444-4444-4444-4444-444444444444",
        "email": "uniquepainters@uniquepainters.com",
        "full_name": "Unique Painters Staff",
        "role": "staff",
        "company_code": "uniquepainters",
    },
    "cleantech": {
        "default_password": "cleantech",
        "id": "55555555-5555-5555-5555-555555555555",
        "email": "cleantech@cleantech.com",
        "full_name": "Cleantech Staff",
        "role": "staff",
        "company_code": "cleantech",
    },
}


def _normalize_email(username_or_email: str) -> str:
    val = username_or_email.strip().lower()
    if "@" in val:
        return val
    return f"{val}@kleanmaxpro.com"


@router.post("/login", response_model=TokenResponse)
def login(req: LoginRequest, db: Session = Depends(get_db)):
    input_str = req.email.lower().strip()
    password = req.password

    if not input_str or not password:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Username and password are required",
            headers={"WWW-Authenticate": "Bearer"},
        )

    # 1. Check built-in preset accounts (superadmin/admin default password: kleanadmin)
    matched_acc = None
    for key, acc in COMPANY_ACCOUNTS.items():
        if input_str == key or input_str == acc["email"].lower():
            matched_acc = acc
            break

    if matched_acc:
        user = db.query(Profile).filter(
            or_(
                Profile.id == matched_acc["id"],
                Profile.email == matched_acc["email"],
                Profile.email == f"{input_str}@kleanmaxpro.com",
            )
        ).first()

        if not user:
            # Create account on first login only if password matches default
            if password != matched_acc["default_password"]:
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="Invalid username or password",
                    headers={"WWW-Authenticate": "Bearer"},
                )
            user = Profile(
                id=matched_acc["id"],
                email=matched_acc["email"],
                full_name=matched_acc["full_name"],
                role=matched_acc["role"],
                company_code=matched_acc["company_code"],
                hashed_password=get_password_hash(matched_acc["default_password"]),
                is_active=True,
            )
            db.add(user)
            db.commit()
            db.refresh(user)
        else:
            # Verify against stored hashed password (supports password changes from Users page)
            valid = False
            if user.hashed_password:
                valid = verify_password(password, user.hashed_password)
            # For admin/superadmin, also ensure kleanadmin works if password was still old default
            if not valid and matched_acc["role"] == "admin" and password == "kleanadmin":
                # If no custom non-default hash was explicitly set, allow kleanadmin and update hash
                if not user.hashed_password or verify_password("superadmin", user.hashed_password) or verify_password("admin123", user.hashed_password) or verify_password("admin", user.hashed_password):
                    user.hashed_password = get_password_hash("kleanadmin")
                    db.commit()
                    valid = True
            if not valid:
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="Invalid username or password",
                    headers={"WWW-Authenticate": "Bearer"},
                )

        if not user.is_active:
            raise HTTPException(status_code=400, detail="User account is deactivated")

        access_token = create_access_token(data={
            "sub": user.email,
            "role": user.role,
            "name": user.full_name,
            "company_code": user.company_code or matched_acc["company_code"]
        })
        return TokenResponse(
            access_token=access_token,
            token_type="bearer",
            user=UserResponse.model_validate(user)
        )

    # 2. Regular DB profile lookup by email or username prefix
    user = db.query(Profile).filter(
        or_(
            Profile.email == input_str,
            Profile.email == f"{input_str}@kleanmaxpro.com",
            Profile.email.ilike(f"{input_str}@%"),
        )
    ).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    valid = bool(user.hashed_password and verify_password(password, user.hashed_password))
    if not valid:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    if not user.is_active:
        raise HTTPException(status_code=400, detail="User account is deactivated")

    access_token = create_access_token(data={
        "sub": user.email,
        "role": user.role,
        "name": user.full_name,
        "company_code": user.company_code
    })
    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
        user=UserResponse.model_validate(user)
    )


@router.get("/me", response_model=UserResponse)
def get_me(current_user: Profile = Depends(get_current_user)):
    return UserResponse.model_validate(current_user)


@router.get("/users", response_model=List[UserResponse])
def get_users(
    db: Session = Depends(get_db),
    current_user: Profile = Depends(require_roles(["admin", "manager"]))
):
    users = db.query(Profile).order_by(Profile.created_at.desc()).all()
    return [UserResponse.model_validate(u) for u in users]


@router.post("/users", response_model=UserResponse)
def create_user(
    req: UserCreateRequest,
    db: Session = Depends(get_db),
    current_user: Profile = Depends(require_roles(["admin"]))
):
    email = _normalize_email(req.username)
    if not req.password or len(req.password.strip()) < 3:
        raise HTTPException(status_code=400, detail="Password must be at least 3 characters")

    existing = db.query(Profile).filter(Profile.email == email).first()
    if existing:
        raise HTTPException(status_code=400, detail="A user with this username/email already exists")

    user = Profile(
        id=str(uuid.uuid4()),
        email=email,
        full_name=req.full_name.strip() or req.username.strip(),
        hashed_password=get_password_hash(req.password.strip()),
        role=req.role if req.role in ("admin", "manager", "staff") else "staff",
        company_code=(req.company_code or "all").strip(),
        phone=(req.phone or "").strip() or None,
        is_active=bool(req.is_active),
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return UserResponse.model_validate(user)


@router.patch("/users/{user_id}", response_model=UserResponse)
def update_user(
    user_id: str,
    req: UserUpdateRequest,
    db: Session = Depends(get_db),
    current_user: Profile = Depends(require_roles(["admin"]))
):
    user = db.query(Profile).filter(Profile.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    if req.full_name is not None and req.full_name.strip():
        user.full_name = req.full_name.strip()
    if req.password is not None and req.password.strip():
        if len(req.password.strip()) < 3:
            raise HTTPException(status_code=400, detail="Password must be at least 3 characters")
        user.hashed_password = get_password_hash(req.password.strip())
    if req.role is not None and req.role in ("admin", "manager", "staff"):
        user.role = req.role
    if req.company_code is not None:
        user.company_code = req.company_code.strip() or "all"
    if req.phone is not None:
        user.phone = req.phone.strip() or None
    if req.is_active is not None:
        user.is_active = bool(req.is_active)

    db.commit()
    db.refresh(user)
    return UserResponse.model_validate(user)


@router.delete("/users/{user_id}")
def delete_user(
    user_id: str,
    db: Session = Depends(get_db),
    current_user: Profile = Depends(require_roles(["admin"]))
):
    user = db.query(Profile).filter(Profile.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    if user.id == "11111111-1111-1111-1111-111111111111" or user.email in ("admin@kleanmaxpro.com", "superadmin@kleanmaxpro.com"):
        raise HTTPException(status_code=400, detail="Cannot delete the primary Super Admin account")

    if current_user and user.id == current_user.id:
        raise HTTPException(status_code=400, detail="Cannot delete your own logged-in account")

    db.delete(user)
    db.commit()
    return {"message": "User deleted successfully", "id": user_id}
