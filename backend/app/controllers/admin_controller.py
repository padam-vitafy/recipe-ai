from fastapi import HTTPException

from app.schemas.admin_schema import PlatformStats, RestaurantOwnerRequest, RestaurantResetRequest, RestaurantStatusRequest
from app.schemas.restaurant_schema import Restaurant
from app.services import admin_service


async def list_restaurants() -> list[Restaurant]:
    return admin_service.process_list_restaurants()


async def get_stats() -> PlatformStats:
    return admin_service.process_platform_stats()


async def get_restaurant(restaurant_id: str) -> Restaurant:
    restaurant = admin_service.process_get_restaurant(restaurant_id)
    if not restaurant:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    return restaurant


async def delete_restaurant(restaurant_id: str) -> dict[str, str]:
    deleted = admin_service.process_delete_restaurant(restaurant_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    return {"status": "deleted"}


async def update_restaurant_status(restaurant_id: str, payload: RestaurantStatusRequest) -> Restaurant:
    restaurant = admin_service.process_update_restaurant_status(restaurant_id, payload.status)
    if not restaurant:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    return restaurant


async def update_restaurant_owner(restaurant_id: str, payload: RestaurantOwnerRequest) -> Restaurant:
    restaurant = admin_service.process_update_restaurant_owner(restaurant_id, payload.owner_id)
    if not restaurant:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    return restaurant


async def reset_restaurant(restaurant_id: str, payload: RestaurantResetRequest) -> dict[str, str]:
    reset = admin_service.process_reset_restaurant(restaurant_id, payload.reset_menu, payload.reset_analytics)
    if not reset:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    return {"status": "reset", "restaurant_id": restaurant_id}
