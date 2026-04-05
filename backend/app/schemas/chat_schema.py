from pydantic import BaseModel


class ChatInfo(BaseModel):
    name: str
    accent_color: str
    rag_ready: bool = False
    indexed_chunks: int = 0


class ChatRequest(BaseModel):
    message: str
