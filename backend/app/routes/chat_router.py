from fastapi import APIRouter, Request
from fastapi.responses import StreamingResponse

from app.controllers import chat_controller
from app.schemas.chat_schema import ChatInfo, ChatRequest, FeedbackRequest

router = APIRouter(prefix="/api", tags=["chat"])


@router.get("/chat/{restaurant_id}/info", response_model=ChatInfo)
async def chat_info(restaurant_id: str) -> ChatInfo:
    return await chat_controller.chat_info(restaurant_id)


@router.post("/chat/{restaurant_id}")
async def chat(restaurant_id: str, payload: ChatRequest, request: Request) -> StreamingResponse:
    return await chat_controller.chat(restaurant_id, payload, request)


@router.post("/chat/{restaurant_id}/scan")
async def record_scan(restaurant_id: str, request: Request) -> dict[str, str]:
    return await chat_controller.record_scan(restaurant_id, request)


@router.post("/chat/{restaurant_id}/feedback")
async def submit_feedback(restaurant_id: str, payload: FeedbackRequest) -> dict[str, str]:
    """Submit feedback for a chat interaction (linked to LangSmith trace via run_id)."""
    return await chat_controller.submit_feedback(restaurant_id, payload)

