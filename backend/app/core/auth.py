from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.repositories import restaurant_repository
from app.core.security import decode_access_token
from app.schemas.auth_schema import UserProfile

http_bearer = HTTPBearer(auto_error=True)


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(http_bearer),
) -> UserProfile:
    payload = decode_access_token(credentials.credentials)
    if not payload:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
        )

    role = payload.get("role")
    email = payload.get("sub")
    user_id = payload.get("user_id")

    if not role or not email or not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token payload",
        )

    return UserProfile(id=user_id, email=email, role=role)


def require_roles(*roles: str):
    def _role_guard(user: UserProfile = Depends(get_current_user)) -> UserProfile:
        if user.role not in roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Insufficient permissions",
            )
        return user

    return _role_guard


def ensure_restaurant_access(user: UserProfile, restaurant_id: str) -> None:
    if restaurant_repository.user_can_access_restaurant(user.id, user.role, restaurant_id):
        return

    if not restaurant_repository.get_restaurant_by_id(restaurant_id):
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Restaurant not found",
        )

    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail="You do not have access to this restaurant",
    )
