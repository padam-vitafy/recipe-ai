from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field


class Restaurant(BaseModel):
    id: str
    name: str
    accent_color: str = Field(default="#16a34a")
    status: Literal["active", "suspended"] = "active"
    chat_count: int = 0
    created_at: datetime


class PlatformStats(BaseModel):
    active_restaurants: int
    total_chats: int
    revenue: int


class UploadResponse(BaseModel):
    id: str
    qr_url: str


class UpdateRestaurantRequest(BaseModel):
    name: str
    accent_color: str


class AnalyticsResponse(BaseModel):
    total_chats: int
    top_questions: list[str]
    trending_topics: list[str]


class ChatInfo(BaseModel):
    name: str
    accent_color: str


class ChatRequest(BaseModel):
    message: str
