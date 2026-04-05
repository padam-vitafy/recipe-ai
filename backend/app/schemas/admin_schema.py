from pydantic import BaseModel


class PlatformStats(BaseModel):
    active_restaurants: int
    total_chats: int
    revenue: int
