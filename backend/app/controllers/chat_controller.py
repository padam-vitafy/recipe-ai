from fastapi import HTTPException, Request
from fastapi.responses import StreamingResponse

from app.schemas.chat_schema import ChatInfo, ChatRequest
from app.services import chat_service, rate_limit_service


async def chat_info(restaurant_id: str) -> ChatInfo:
    result = chat_service.process_chat_info(restaurant_id)
    if not result:
        raise HTTPException(status_code=404, detail="Restaurant not found")

    restaurant, info = result
    if restaurant.status != "active":
        raise HTTPException(status_code=403, detail="Restaurant is suspended")
    return info


async def chat(restaurant_id: str, payload: ChatRequest, request: Request) -> StreamingResponse:
    result = chat_service.process_chat_info(restaurant_id)
    if not result:
        raise HTTPException(status_code=404, detail="Restaurant not found")

    restaurant, _info = result
    if restaurant.status != "active":
        raise HTTPException(status_code=403, detail="Restaurant is suspended")

    client_ip = request.client.host if request.client else "unknown"
    await rate_limit_service.enforce_chat_rate_limit(f"{client_ip}:{restaurant_id}")

    stream = chat_service.process_chat_stream(restaurant_id, payload.message)
    return StreamingResponse(stream, media_type="text/event-stream")


async def record_scan(restaurant_id: str, request: Request) -> dict[str, str]:
    client_ip = request.client.host if request.client else "unknown"
    recorded = chat_service.process_record_qr_scan(restaurant_id, client_ip)
    if not recorded:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    return {"status": "recorded"}
