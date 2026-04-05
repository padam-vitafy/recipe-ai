from app.core.security import create_access_token, verify_password
from app.repositories import auth_repository
from app.schemas.auth_schema import TokenResponse, UserProfile


def process_login(email: str, password: str) -> TokenResponse | None:
    user = auth_repository.get_user_by_email(email)
    if not user:
        return None

    if not verify_password(password, user["hashed_password"]):
        return None

    token = create_access_token(subject=user["email"], role=user["role"], user_id=user["id"])
    return TokenResponse(
        access_token=token,
        role=user["role"],
        user_id=user["id"],
    )


def process_profile(user: UserProfile) -> UserProfile:
    return user
