from fastapi import HTTPException, Request
from fastapi.responses import StreamingResponse

from app.schemas.chat_schema import ChatInfo, ChatRequest
from app.services import chat_service, rate_limit_service


async def chat_info(restaurant_id: str) -> ChatInfo:
    info = chat_service.process_chat_info(restaurant_id)
    if not info:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    return info


async def chat(restaurant_id: str, payload: ChatRequest, request: Request) -> StreamingResponse:
    info = chat_service.process_chat_info(restaurant_id)
    if not info:
        raise HTTPException(status_code=404, detail="Restaurant not found")

    client_ip = request.client.host if request.client else "unknown"
    await rate_limit_service.enforce_chat_rate_limit(f"{client_ip}:{restaurant_id}")

    stream = chat_service.process_chat_stream(restaurant_id, payload.message)
    return StreamingResponse(stream, media_type="text/event-stream")
