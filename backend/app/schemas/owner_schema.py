from pydantic import BaseModel


class UploadResponse(BaseModel):
    id: str
    qr_url: str
    indexed_chunks: int
    rag_ready: bool


class UpdateRestaurantRequest(BaseModel):
    name: str
    accent_color: str


class AnalyticsResponse(BaseModel):
    total_chats: int
    top_questions: list[str]
    trending_topics: list[str]
