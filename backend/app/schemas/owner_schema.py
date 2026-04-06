from pydantic import BaseModel

from app.schemas.restaurant_schema import MenuVersion, Restaurant


class UploadResponse(BaseModel):
    id: str
    qr_url: str
    indexed_chunks: int
    rag_ready: bool


class UpdateRestaurantRequest(BaseModel):
    name: str
    accent_color: str


class CreateRestaurantRequest(BaseModel):
    name: str
    accent_color: str = "#16a34a"


class AnalyticsResponse(BaseModel):
    total_chats: int
    qr_scans: int = 0
    top_questions: list[str]
    trending_topics: list[str]


class OwnerRestaurantsResponse(BaseModel):
    restaurants: list[Restaurant]


class MenuVersionsResponse(BaseModel):
    restaurant_id: str
    menus: list[MenuVersion]


class OwnerLimitsResponse(BaseModel):
    limits_enabled: bool
    max_restaurants: int
    restaurant_count: int
    max_menu_versions: int
