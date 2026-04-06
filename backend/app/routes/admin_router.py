from fastapi import APIRouter, Depends

from app.controllers import admin_controller
from app.core.auth import require_roles
from app.schemas.admin_schema import PlatformStats, RestaurantOwnerRequest, RestaurantResetRequest, RestaurantStatusRequest
from app.schemas.auth_schema import UserProfile
from app.schemas.restaurant_schema import Restaurant

router = APIRouter(prefix="/api/admin", tags=["admin"])


@router.get("/restaurants", response_model=list[Restaurant])
async def list_restaurants(_user: UserProfile = Depends(require_roles("admin"))) -> list[Restaurant]:
    return await admin_controller.list_restaurants()


@router.get("/stats", response_model=PlatformStats)
async def get_stats(_user: UserProfile = Depends(require_roles("admin"))) -> PlatformStats:
    return await admin_controller.get_stats()


@router.get("/restaurant/{restaurant_id}", response_model=Restaurant)
async def get_restaurant(
    restaurant_id: str,
    _user: UserProfile = Depends(require_roles("admin")),
) -> Restaurant:
    return await admin_controller.get_restaurant(restaurant_id)


@router.delete("/restaurant/{restaurant_id}")
async def delete_restaurant(
    restaurant_id: str,
    _user: UserProfile = Depends(require_roles("admin")),
) -> dict[str, str]:
    return await admin_controller.delete_restaurant(restaurant_id)


@router.patch("/restaurant/{restaurant_id}/status", response_model=Restaurant)
async def update_restaurant_status(
    restaurant_id: str,
    payload: RestaurantStatusRequest,
    _user: UserProfile = Depends(require_roles("admin")),
) -> Restaurant:
    return await admin_controller.update_restaurant_status(restaurant_id, payload)


@router.patch("/restaurant/{restaurant_id}/owner", response_model=Restaurant)
async def update_restaurant_owner(
    restaurant_id: str,
    payload: RestaurantOwnerRequest,
    _user: UserProfile = Depends(require_roles("admin")),
) -> Restaurant:
    return await admin_controller.update_restaurant_owner(restaurant_id, payload)


@router.post("/restaurant/{restaurant_id}/reset")
async def reset_restaurant(
    restaurant_id: str,
    payload: RestaurantResetRequest,
    _user: UserProfile = Depends(require_roles("admin")),
) -> dict[str, str]:
    return await admin_controller.reset_restaurant(restaurant_id, payload)
