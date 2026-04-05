from datetime import datetime
from io import BytesIO
from uuid import uuid4

from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from fastapi.responses import Response
import qrcode

from app.models.schemas import AnalyticsResponse, Restaurant, UpdateRestaurantRequest, UploadResponse
from app.services.store import store

router = APIRouter(tags=["owner"])


@router.post("/upload", response_model=UploadResponse)
async def upload_menu(
    file: UploadFile = File(...),
    name: str = Form(...),
    accent_color: str = Form("#16a34a"),
) -> UploadResponse:
    if not file.filename or not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are allowed")

    restaurant_id = str(uuid4())
    store.restaurants[restaurant_id] = Restaurant(
        id=restaurant_id,
        name=name,
        accent_color=accent_color,
        created_at=datetime.utcnow(),
        chat_count=0,
    )
    store.menu_uploaded.add(restaurant_id)

    return UploadResponse(id=restaurant_id, qr_url=f"/qr/{restaurant_id}")


@router.get("/restaurant/{restaurant_id}", response_model=Restaurant)
def get_restaurant(restaurant_id: str) -> Restaurant:
    restaurant = store.restaurants.get(restaurant_id)
    if not restaurant:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    return restaurant


@router.post("/restaurant/{restaurant_id}/update", response_model=Restaurant)
def update_restaurant(restaurant_id: str, payload: UpdateRestaurantRequest) -> Restaurant:
    restaurant = store.restaurants.get(restaurant_id)
    if not restaurant:
        raise HTTPException(status_code=404, detail="Restaurant not found")

    updated = restaurant.model_copy(update={"name": payload.name, "accent_color": payload.accent_color})
    store.restaurants[restaurant_id] = updated
    return updated


@router.delete("/menu/{restaurant_id}")
def delete_menu(restaurant_id: str) -> dict[str, str]:
    if restaurant_id not in store.restaurants:
        raise HTTPException(status_code=404, detail="Restaurant not found")

    store.menu_uploaded.discard(restaurant_id)
    return {"status": "menu_deleted"}


@router.get("/analytics/{restaurant_id}", response_model=AnalyticsResponse)
def get_analytics(restaurant_id: str) -> AnalyticsResponse:
    if restaurant_id not in store.restaurants:
        raise HTTPException(status_code=404, detail="Restaurant not found")

    return AnalyticsResponse(
        total_chats=store.restaurants[restaurant_id].chat_count,
        top_questions=[
            "Do you have vegan options?",
            "What are your spicy dishes?",
            "Any gluten-free items?",
        ],
        trending_topics=["vegan", "spicy", "allergens"],
    )


@router.get("/qr/{restaurant_id}")
def get_qr(restaurant_id: str) -> Response:
    if restaurant_id not in store.restaurants:
        raise HTTPException(status_code=404, detail="Restaurant not found")

    qr = qrcode.QRCode(box_size=10, border=2)
    qr.add_data(f"/chat/{restaurant_id}")
    qr.make(fit=True)

    image = qr.make_image(fill_color="black", back_color="white")
    buffer = BytesIO()
    image.save(buffer, format="PNG")
    return Response(content=buffer.getvalue(), media_type="image/png")
