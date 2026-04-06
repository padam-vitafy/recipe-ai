from datetime import datetime

from app.schemas.restaurant_schema import Restaurant


class MemoryStore:
    def __init__(self) -> None:
        namaste_id = "h_NC0mD_H7a9H4QFh7rS2Y2D8xOQ0o5v1"
        spice_id = "h_7kQh0xg0uBW4Q4F0gY1fEyis3q4wY7uR"
        golden_id = "h_2h9xM6GvQk6bBrzA6m3yNQ4P8xw0rU5t"

        self.restaurants: dict[str, Restaurant] = {
            namaste_id: Restaurant(
                id=namaste_id,
                owner_id="u-owner-1",
                name="Namaste Kitchen",
                accent_color="#f59e0b",
                chat_count=342,
                created_at=datetime(2025, 3, 1),
            ),
            spice_id: Restaurant(
                id=spice_id,
                owner_id="u-owner-1",
                name="Spice Route",
                accent_color="#ef4444",
                chat_count=156,
                created_at=datetime(2025, 2, 15),
            ),
            golden_id: Restaurant(
                id=golden_id,
                owner_id="u-owner-1",
                name="The Golden Fork",
                accent_color="#8b5cf6",
                chat_count=89,
                created_at=datetime(2025, 2, 1),
            ),
        }
        self.menu_uploaded: set[str] = set()
        self.menu_chunk_counts: dict[str, int] = {
            namaste_id: 0,
            spice_id: 0,
            golden_id: 0,
        }
        self.menu_versions: dict[str, list[dict]] = {
            namaste_id: [],
            spice_id: [],
            golden_id: [],
        }
        self.question_counts: dict[str, dict[str, int]] = {
            namaste_id: {},
            spice_id: {},
            golden_id: {},
        }
        self.qr_scan_counts: dict[str, int] = {
            namaste_id: 0,
            spice_id: 0,
            golden_id: 0,
        }


store = MemoryStore()
