from fastapi import APIRouter, HTTPException

from app.models.schemas import PlatformStats, Restaurant
from app.services.store import store

router = APIRouter(prefix="/api/admin", tags=["admin"])


@router.get("/restaurants", response_model=list[Restaurant])
def list_restaurants() -> list[Restaurant]:
    return list(store.restaurants.values())


@router.get("/stats", response_model=PlatformStats)
def get_stats() -> PlatformStats:
    restaurants = list(store.restaurants.values())
    return PlatformStats(
        active_restaurants=sum(1 for r in restaurants if r.status == "active"),
        total_chats=sum(r.chat_count for r in restaurants),
        revenue=len(restaurants) * 15,
    )


@router.get("/restaurant/{restaurant_id}", response_model=Restaurant)
def get_restaurant(restaurant_id: str) -> Restaurant:
    restaurant = store.restaurants.get(restaurant_id)
    if not restaurant:
        raise HTTPException(status_code=404, detail="Restaurant not found")
    return restaurant


@router.delete("/restaurant/{restaurant_id}")
def delete_restaurant(restaurant_id: str) -> dict[str, str]:
    if restaurant_id not in store.restaurants:
        raise HTTPException(status_code=404, detail="Restaurant not found")

    del store.restaurants[restaurant_id]
    store.menu_uploaded.discard(restaurant_id)
    return {"status": "deleted"}
