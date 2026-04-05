from fastapi import HTTPException, UploadFile
from fastapi.responses import Response

from app.schemas.owner_schema import AnalyticsResponse, UpdateRestaurantRequest, UploadResponse
from app.schemas.restaurant_schema import Restaurant
from app.services import owner_service


async def upload_menu(file: UploadFile, name: str, accent_color: str) -> UploadResponse:
    try:
        file_bytes = await file.read()
        restaurant_id, qr_url, indexed_chunks, rag_ready = owner_service.process_upload_menu(
            file.filename,
            name,
            accent_color,
            file_bytes,
        )
    except ValueError as exc:
        message = str(exc)
        if "File too large" in message:
            raise HTTPException(status_code=413, detail=message) from exc
        raise HTTPException(status_code=400, detail=message) from exc

    return UploadResponse(
        id=restaurant_id,
        qr_url=qr_url,
        indexed_chunks=indexed_chunks,
        rag_ready=rag_ready,
    )


async def get_restaurant(restaurant_id: str) -> Restaurant:
    restaurant = owner_service.process_get_restaurant(restaurant_id)
    if not restaurant:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    return restaurant


async def update_restaurant(restaurant_id: str, payload: UpdateRestaurantRequest) -> Restaurant:
    restaurant = owner_service.process_update_restaurant(
        restaurant_id,
        payload.name,
        payload.accent_color,
    )
    if not restaurant:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    return restaurant


async def delete_menu(restaurant_id: str) -> dict[str, str]:
    deleted = owner_service.process_delete_menu(restaurant_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    return {"status": "menu_deleted"}


async def get_analytics(restaurant_id: str) -> AnalyticsResponse:
    analytics = owner_service.process_analytics(restaurant_id)
    if not analytics:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    return analytics


async def get_qr(restaurant_id: str) -> Response:
    png_data = owner_service.process_qr_code(restaurant_id)
    if not png_data:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    return Response(content=png_data, media_type="image/png")
