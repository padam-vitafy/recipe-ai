from fastapi import HTTPException, status

from app.schemas.auth_schema import LoginRequest, TokenResponse, UserProfile
from app.services import auth_service


async def login_user(payload: LoginRequest) -> TokenResponse:
    token = auth_service.process_login(payload.email, payload.password)
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )
    return token


async def get_me(user: UserProfile) -> UserProfile:
    return auth_service.process_profile(user)
