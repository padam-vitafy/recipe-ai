from langsmith import traceable
from app.repositories import restaurant_repository, vector_repository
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


def process_update_restaurant_status(restaurant_id: str, status: str) -> Restaurant | None:
    return restaurant_repository.update_restaurant_status(restaurant_id, status)


def process_update_restaurant_owner(restaurant_id: str, owner_id: str) -> Restaurant | None:
    return restaurant_repository.update_restaurant_owner(restaurant_id, owner_id)


@traceable(name="reset_restaurant", tags=["admin", "management"])
def process_reset_restaurant(restaurant_id: str, reset_menu: bool, reset_analytics: bool) -> bool:
    """Reset restaurant state including menu and analytics with LangSmith tracing."""
    restaurant = restaurant_repository.get_restaurant_by_id(restaurant_id)
    if not restaurant:
        return False

    if reset_menu:
        restaurant_repository.delete_menu_versions(restaurant_id)
        restaurant_repository.clear_menu_uploaded(restaurant_id)
        vector_repository.delete_menu_chunks(restaurant_id)

    if reset_analytics:
        restaurant_repository.reset_chat_count(restaurant_id)
        restaurant_repository.clear_question_stats(restaurant_id)
        restaurant_repository.clear_qr_scan_stats(restaurant_id)

    return True


def process_platform_stats() -> PlatformStats:
    restaurants = restaurant_repository.fetch_restaurants()
    return PlatformStats(
        active_restaurants=sum(1 for r in restaurants if r.status == "active"),
        total_chats=sum(r.chat_count for r in restaurants),
        revenue=len(restaurants) * 15,
    )
