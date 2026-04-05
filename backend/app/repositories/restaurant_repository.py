from datetime import datetime

from redis.exceptions import RedisError

from app.db.memory_store import store
from app.db.redis_store import get_redis_sync_client
from app.schemas.restaurant_schema import Restaurant


def fetch_restaurants() -> list[Restaurant]:
    return list(store.restaurants.values())


def get_restaurant_by_id(restaurant_id: str) -> Restaurant | None:
    restaurant = store.restaurants.get(restaurant_id)
    if restaurant:
        return restaurant

    redis_client = get_redis_sync_client()
    try:
        payload = redis_client.get(_restaurant_key(restaurant_id))
        if not payload:
            return None

        restored = Restaurant.model_validate_json(payload)
        store.restaurants[restaurant_id] = restored
        return restored
    except RedisError:
        return None


def insert_restaurant(restaurant_id: str, name: str, accent_color: str) -> Restaurant:
    restaurant = Restaurant(
        id=restaurant_id,
        name=name,
        accent_color=accent_color,
        created_at=datetime.utcnow(),
        chat_count=0,
    )
    store.restaurants[restaurant_id] = restaurant
    store.menu_chunk_counts[restaurant_id] = 0
    _persist_restaurant(restaurant)
    return restaurant


def update_restaurant(restaurant_id: str, name: str, accent_color: str) -> Restaurant | None:
    existing = store.restaurants.get(restaurant_id)
    if not existing:
        return None

    updated = existing.model_copy(update={"name": name, "accent_color": accent_color})
    store.restaurants[restaurant_id] = updated
    _persist_restaurant(updated)
    return updated


def delete_restaurant(restaurant_id: str) -> bool:
    if restaurant_id not in store.restaurants:
        return False

    del store.restaurants[restaurant_id]
    store.menu_chunk_counts.pop(restaurant_id, None)
    redis_client = get_redis_sync_client()
    try:
        redis_client.delete(
            _restaurant_key(restaurant_id),
            _menu_uploaded_key(restaurant_id),
            _chunk_count_key(restaurant_id),
        )
    except RedisError:
        pass
    return True


def increment_chat_count(restaurant_id: str) -> Restaurant | None:
    existing = store.restaurants.get(restaurant_id)
    if not existing:
        return None

    updated = existing.model_copy(update={"chat_count": existing.chat_count + 1})
    store.restaurants[restaurant_id] = updated
    return updated


def mark_menu_uploaded(restaurant_id: str) -> None:
    store.menu_uploaded.add(restaurant_id)
    redis_client = get_redis_sync_client()
    try:
        redis_client.set(_menu_uploaded_key(restaurant_id), "1")
    except RedisError:
        pass


def clear_menu_uploaded(restaurant_id: str) -> None:
    store.menu_uploaded.discard(restaurant_id)
    store.menu_chunk_counts[restaurant_id] = 0
    redis_client = get_redis_sync_client()
    try:
        redis_client.set(_menu_uploaded_key(restaurant_id), "0")
        redis_client.set(_chunk_count_key(restaurant_id), "0")
    except RedisError:
        pass


def is_menu_uploaded(restaurant_id: str) -> bool:
    if restaurant_id in store.menu_uploaded:
        return True

    redis_client = get_redis_sync_client()
    try:
        value = redis_client.get(_menu_uploaded_key(restaurant_id))
        if value == "1":
            store.menu_uploaded.add(restaurant_id)
            return True
    except RedisError:
        pass

    return False


def set_menu_chunk_count(restaurant_id: str, count: int) -> None:
    normalized = max(0, count)
    store.menu_chunk_counts[restaurant_id] = normalized
    redis_client = get_redis_sync_client()
    try:
        redis_client.set(_chunk_count_key(restaurant_id), str(normalized))
    except RedisError:
        pass


def get_menu_chunk_count(restaurant_id: str) -> int:
    in_memory = store.menu_chunk_counts.get(restaurant_id)
    if in_memory is not None:
        return in_memory

    redis_client = get_redis_sync_client()
    try:
        value = redis_client.get(_chunk_count_key(restaurant_id))
        if value is None:
            return 0

        parsed = int(value)
        store.menu_chunk_counts[restaurant_id] = parsed
        return parsed
    except (RedisError, ValueError):
        return 0


def _restaurant_key(restaurant_id: str) -> str:
    return f"restaurant:{restaurant_id}"


def _menu_uploaded_key(restaurant_id: str) -> str:
    return f"restaurant:{restaurant_id}:menu_uploaded"


def _chunk_count_key(restaurant_id: str) -> str:
    return f"restaurant:{restaurant_id}:chunk_count"


def _persist_restaurant(restaurant: Restaurant) -> None:
    redis_client = get_redis_sync_client()
    try:
        redis_client.set(_restaurant_key(restaurant.id), restaurant.model_dump_json())
    except RedisError:
        pass
