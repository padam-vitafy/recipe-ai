from typing import Literal

from pydantic import BaseModel


class PlatformStats(BaseModel):
    active_restaurants: int
    total_chats: int
    revenue: int


class RestaurantStatusRequest(BaseModel):
    status: Literal["active", "suspended"]


class RestaurantOwnerRequest(BaseModel):
    owner_id: str


class RestaurantResetRequest(BaseModel):
    reset_menu: bool = True
    reset_analytics: bool = True
