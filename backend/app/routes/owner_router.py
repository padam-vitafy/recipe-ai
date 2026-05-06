from fastapi import APIRouter, Depends, File, Form, Request, UploadFile
from fastapi.responses import Response, FileResponse

from app.controllers import owner_controller
from app.core.auth import ensure_restaurant_access, require_roles
from app.schemas.auth_schema import UserProfile
from app.schemas.owner_schema import (
    AnalyticsResponse,
    CreateRestaurantRequest,
    MenuVersionsResponse,
    OwnerLimitsResponse,
    OwnerRestaurantsResponse,
    UpdateRestaurantRequest,
    UploadResponse,
)
from app.schemas.restaurant_schema import Restaurant

router = APIRouter(tags=["owner"])


@router.post("/upload", response_model=UploadResponse)
async def upload_menu(
    file: UploadFile = File(...),
    name: str = Form(...),
    accent_color: str = Form("#16a34a"),
    user: UserProfile = Depends(require_roles("owner", "admin")),
) -> UploadResponse:
    return await owner_controller.upload_menu(file=file, user=user, name=name, accent_color=accent_color)


@router.get("/owner/restaurants", response_model=OwnerRestaurantsResponse)
async def list_owner_restaurants(
    user: UserProfile = Depends(require_roles("owner", "admin")),
) -> OwnerRestaurantsResponse:
    return await owner_controller.list_owner_restaurants(user)


@router.post("/owner/restaurants", response_model=Restaurant)
async def create_restaurant(
    payload: CreateRestaurantRequest,
    user: UserProfile = Depends(require_roles("owner", "admin")),
) -> Restaurant:
    return await owner_controller.create_restaurant(user, payload)


@router.get("/owner/limits", response_model=OwnerLimitsResponse)
async def get_owner_limits(
    user: UserProfile = Depends(require_roles("owner", "admin")),
) -> OwnerLimitsResponse:
    return await owner_controller.get_owner_limits(user)


@router.delete("/owner/restaurants/{restaurant_id}")
async def delete_restaurant(
    restaurant_id: str,
    user: UserProfile = Depends(require_roles("owner", "admin")),
) -> dict[str, str]:
    ensure_restaurant_access(user, restaurant_id)
    return await owner_controller.delete_restaurant(restaurant_id)


@router.get("/restaurant/{restaurant_id}", response_model=Restaurant)
async def get_restaurant(
    restaurant_id: str,
    user: UserProfile = Depends(require_roles("owner", "admin")),
) -> Restaurant:
    ensure_restaurant_access(user, restaurant_id)
    return await owner_controller.get_restaurant(restaurant_id)


@router.post("/restaurant/{restaurant_id}/update", response_model=Restaurant)
async def update_restaurant(
    restaurant_id: str,
    payload: UpdateRestaurantRequest,
    user: UserProfile = Depends(require_roles("owner", "admin")),
) -> Restaurant:
    ensure_restaurant_access(user, restaurant_id)
    return await owner_controller.update_restaurant(restaurant_id, payload)


@router.delete("/menu/{restaurant_id}")
async def delete_menu(
    restaurant_id: str,
    user: UserProfile = Depends(require_roles("owner", "admin")),
) -> dict[str, str]:
    ensure_restaurant_access(user, restaurant_id)
    return await owner_controller.delete_menu(restaurant_id)


@router.get("/analytics/{restaurant_id}", response_model=AnalyticsResponse)
async def get_analytics(
    restaurant_id: str,
    user: UserProfile = Depends(require_roles("owner", "admin")),
) -> AnalyticsResponse:
    ensure_restaurant_access(user, restaurant_id)
    return await owner_controller.get_analytics(restaurant_id)


@router.get("/qr/{restaurant_id}")
async def get_qr(restaurant_id: str, _request: Request) -> Response:
    return await owner_controller.get_qr(restaurant_id)


@router.get("/owner/restaurants/{restaurant_id}/menus", response_model=MenuVersionsResponse)
async def list_menu_versions(
    restaurant_id: str,
    user: UserProfile = Depends(require_roles("owner", "admin")),
) -> MenuVersionsResponse:
    ensure_restaurant_access(user, restaurant_id)
    return await owner_controller.list_menu_versions(restaurant_id)


@router.delete("/owner/restaurants/{restaurant_id}/menus/{menu_id}")
async def delete_menu_version(
    restaurant_id: str,
    menu_id: str,
    user: UserProfile = Depends(require_roles("owner", "admin")),
) -> dict[str, str]:
    ensure_restaurant_access(user, restaurant_id)
    return await owner_controller.delete_menu_version(restaurant_id, menu_id)


@router.post("/owner/restaurants/{restaurant_id}/menus/upload", response_model=UploadResponse)
async def upload_menu_for_restaurant(
    restaurant_id: str,
    file: UploadFile = File(...),
    name: str = Form(...),
    accent_color: str = Form("#16a34a"),
    user: UserProfile = Depends(require_roles("owner", "admin")),
) -> UploadResponse:
    ensure_restaurant_access(user, restaurant_id)
    return await owner_controller.upload_menu_for_restaurant(
        restaurant_id=restaurant_id,
        file=file,
        user=user,
        name=name,
        accent_color=accent_color,
    )


@router.get("/owner/restaurants/{restaurant_id}/menus/{menu_id}/download")
async def download_menu_pdf(
    restaurant_id: str,
    menu_id: str,
    user: UserProfile = Depends(require_roles("owner", "admin")),
) -> Response:
    ensure_restaurant_access(user, restaurant_id)
    return await owner_controller.download_menu_pdf(restaurant_id, menu_id)


#upload normal document file pdf

@router.post("/upload/document", response_model=UploadResponse)
async def upload_document(
    file: UploadFile = File(...),
    user: UserProfile = Depends(require_roles("owner", "admin")),
) -> UploadResponse:
    return await owner_controller.upload_document(file=file, user=user)