from pydantic import BaseModel, ConfigDict
from typing import Optional

class LoginRequest(BaseModel):
    email: str
    password: str

class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: "UserResponse"

class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: str
    email: str
    full_name: str
    role: str
    company_code: Optional[str] = None
    phone: Optional[str] = None
    is_active: bool

class UserCreateRequest(BaseModel):
    username: str
    full_name: str
    password: str
    role: str = "staff"
    company_code: str = "all"  # 'all' or comma-separated e.g. 'kleanmaxpro,cleantech'
    phone: Optional[str] = None
    is_active: bool = True

class UserUpdateRequest(BaseModel):
    full_name: Optional[str] = None
    password: Optional[str] = None
    role: Optional[str] = None
    company_code: Optional[str] = None
    phone: Optional[str] = None
    is_active: Optional[bool] = None

TokenResponse.model_rebuild()
