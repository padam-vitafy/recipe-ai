from app.db.auth_store import auth_store


def get_user_by_email(email: str) -> dict | None:
    return auth_store.users.get(email.lower())
