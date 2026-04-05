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
