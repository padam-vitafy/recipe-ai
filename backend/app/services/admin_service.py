from app.repositories import restaurant_repository
from app.schemas.admin_schema import PlatformStats
from app.schemas.restaurant_schema import Restaurant


def process_list_restaurants() -> list[Restaurant]:
    return restaurant_repository.fetch_restaurants()


def process_get_restaurant(restaurant_id: str) -> Restaurant | None:
    return restaurant_repository.get_restaurant_by_id(restaurant_id)


def process_delete_restaurant(restaurant_id: str) -> bool:
    deleted = restaurant_repository.delete_restaurant(restaurant_id)
    restaurant_repository.clear_menu_uploaded(restaurant_id)
    return deleted


def process_platform_stats() -> PlatformStats:
    restaurants = restaurant_repository.fetch_restaurants()
    return PlatformStats(
        active_restaurants=sum(1 for r in restaurants if r.status == "active"),
        total_chats=sum(r.chat_count for r in restaurants),
        revenue=len(restaurants) * 15,
    )
