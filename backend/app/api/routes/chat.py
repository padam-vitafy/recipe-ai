import asyncio

from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse

from app.models.schemas import ChatInfo, ChatRequest
from app.services.store import store

router = APIRouter(tags=["chat"])


@router.get("/chat/{restaurant_id}/info", response_model=ChatInfo)
def chat_info(restaurant_id: str) -> ChatInfo:
    restaurant = store.restaurants.get(restaurant_id)
    if not restaurant:
        raise HTTPException(status_code=404, detail="Restaurant not found")

    return ChatInfo(name=restaurant.name, accent_color=restaurant.accent_color)


@router.post("/chat/{restaurant_id}")
def chat(restaurant_id: str, payload: ChatRequest) -> StreamingResponse:
    restaurant = store.restaurants.get(restaurant_id)
    if not restaurant:
        raise HTTPException(status_code=404, detail="Restaurant not found")

    store.restaurants[restaurant_id] = restaurant.model_copy(update={"chat_count": restaurant.chat_count + 1})

    async def event_stream():
        answer = (
            f"You asked: {payload.message}. "
            f"At {restaurant.name}, we currently recommend paneer tikka, dal makhani, and fresh naan."
        )
        for chunk in answer.split(" "):
            yield f"data: {chunk} \n\n"
            await asyncio.sleep(0.05)

    return StreamingResponse(event_stream(), media_type="text/event-stream")
