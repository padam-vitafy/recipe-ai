import bcrypt


def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")


class AuthStore:
    def __init__(self) -> None:
        self.users = {
            "admin@menumind.app": {
                "id": "u-admin-1",
                "email": "admin@menumind.app",
                "role": "admin",
                "hashed_password": hash_password("Admin@123"),
            },
            "owner@menumind.app": {
                "id": "u-owner-1",
                "email": "owner@menumind.app",
                "role": "owner",
                "hashed_password": hash_password("Owner@123"),
            },
        }


auth_store = AuthStore()
