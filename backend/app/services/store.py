from datetime import datetime

from app.models.schemas import Restaurant


class MemoryStore:
    def __init__(self) -> None:
        self.restaurants: dict[str, Restaurant] = {
            "1": Restaurant(
                id="1",
                name="Namaste Kitchen",
                accent_color="#f59e0b",
                chat_count=342,
                created_at=datetime(2025, 3, 1),
            ),
            "2": Restaurant(
                id="2",
                name="Spice Route",
                accent_color="#ef4444",
                chat_count=156,
                created_at=datetime(2025, 2, 15),
            ),
            "3": Restaurant(
                id="3",
                name="The Golden Fork",
                accent_color="#8b5cf6",
                chat_count=89,
                created_at=datetime(2025, 2, 1),
            ),
        }
        self.menu_uploaded: set[str] = set()


store = MemoryStore()
