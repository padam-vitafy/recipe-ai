from fastapi import APIRouter, Depends, File, Form, UploadFile
from fastapi.responses import Response

from app.controllers import owner_controller
from app.core.auth import require_roles
from app.schemas.auth_schema import UserProfile
from app.schemas.owner_schema import AnalyticsResponse, UpdateRestaurantRequest, UploadResponse
from app.schemas.restaurant_schema import Restaurant

router = APIRouter(tags=["owner"])


@router.post("/upload", response_model=UploadResponse)
async def upload_menu(
    file: UploadFile = File(...),
    name: str = Form(...),
    accent_color: str = Form("#16a34a"),
    _user: UserProfile = Depends(require_roles("owner", "admin")),
) -> UploadResponse:
    return await owner_controller.upload_menu(file=file, name=name, accent_color=accent_color)


@router.get("/restaurant/{restaurant_id}", response_model=Restaurant)
async def get_restaurant(
    restaurant_id: str,
    _user: UserProfile = Depends(require_roles("owner", "admin")),
) -> Restaurant:
    return await owner_controller.get_restaurant(restaurant_id)


@router.post("/restaurant/{restaurant_id}/update", response_model=Restaurant)
async def update_restaurant(
    restaurant_id: str,
    payload: UpdateRestaurantRequest,
    _user: UserProfile = Depends(require_roles("owner", "admin")),
) -> Restaurant:
    return await owner_controller.update_restaurant(restaurant_id, payload)


@router.delete("/menu/{restaurant_id}")
async def delete_menu(
    restaurant_id: str,
    _user: UserProfile = Depends(require_roles("owner", "admin")),
) -> dict[str, str]:
    return await owner_controller.delete_menu(restaurant_id)


@router.get("/analytics/{restaurant_id}", response_model=AnalyticsResponse)
async def get_analytics(
    restaurant_id: str,
    _user: UserProfile = Depends(require_roles("owner", "admin")),
) -> AnalyticsResponse:
    return await owner_controller.get_analytics(restaurant_id)


@router.get("/qr/{restaurant_id}")
async def get_qr(restaurant_id: str) -> Response:
    return await owner_controller.get_qr(restaurant_id)
