from fastapi import APIRouter, Depends

from app.controllers import auth_controller
from app.core.auth import get_current_user
from app.schemas.auth_schema import LoginRequest, TokenResponse, UserProfile

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/login", response_model=TokenResponse)
async def login(payload: LoginRequest) -> TokenResponse:
    return await auth_controller.login_user(payload)


@router.get("/me", response_model=UserProfile)
async def me(user: UserProfile = Depends(get_current_user)) -> UserProfile:
    return await auth_controller.get_me(user)
