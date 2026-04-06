from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field


class MenuVersion(BaseModel):
    id: str
    file_name: str
    indexed_chunks: int
    rag_ready: bool
    uploaded_at: datetime


class Restaurant(BaseModel):
    id: str
    owner_id: str = Field(default="u-owner-1")
    name: str
    accent_color: str = Field(default="#16a34a")
    status: Literal["active", "suspended"] = "active"
    chat_count: int = 0
    created_at: datetime
