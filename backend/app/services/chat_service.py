import asyncio
import hashlib

from redis.exceptions import RedisError

from app.core.config import settings
from app.db.redis_store import get_redis_sync_client
from app.db.redis_store import get_redis_client
from app.repositories import restaurant_repository
from app.repositories import vector_repository
from app.schemas.chat_schema import ChatInfo
from app.schemas.restaurant_schema import Restaurant
from app.services.llm_service import generate_menu_answer


def process_chat_info(restaurant_id: str) -> tuple[Restaurant, ChatInfo] | None:
    restaurant = restaurant_repository.get_restaurant_by_id(restaurant_id)
    if not restaurant:
        return None

    indexed_chunks = restaurant_repository.get_menu_chunk_count(restaurant_id)
    rag_ready = restaurant_repository.is_menu_uploaded(restaurant_id) and indexed_chunks > 0
    return restaurant, ChatInfo(
        name=restaurant.name,
        accent_color=restaurant.accent_color,
        rag_ready=rag_ready,
        indexed_chunks=indexed_chunks,
    )


def process_record_qr_scan(restaurant_id: str, client_ip: str) -> bool:
    restaurant = restaurant_repository.get_restaurant_by_id(restaurant_id)
    if not restaurant or restaurant.status != "active":
        return False

    redis_client = get_redis_sync_client()
    dedupe_key = _scan_dedupe_key(restaurant_id, client_ip)
    try:
        # Count at most once per visitor per 10 minutes.
        first_seen = redis_client.set(dedupe_key, "1", ex=600, nx=True)
        if not first_seen:
            return True
    except RedisError:
        # If Redis is unavailable, continue and count scan to avoid losing events.
        pass

    restaurant_repository.record_qr_scan(restaurant_id)
    return True


async def process_chat_stream(restaurant_id: str, message: str):
    restaurant = restaurant_repository.increment_chat_count(restaurant_id)
    if not restaurant:
        return

    restaurant_repository.record_question(restaurant_id, message)

    cache_key = _build_chat_cache_key(restaurant_id, message)
    cached_answer = await _read_cached_answer(cache_key)
    if cached_answer:
        for chunk in cached_answer.split(" "):
            yield f"data: {chunk} \n\n"
            await asyncio.sleep(0.01)
        return

    indexed_chunks = restaurant_repository.get_menu_chunk_count(restaurant_id)
    context_limit = 8 if indexed_chunks > 8 else max(indexed_chunks, 3)
    context_chunks = vector_repository.fetch_relevant_chunks(restaurant_id, message, limit=context_limit)

    if not context_chunks:
        answer = (
            "I couldn't find any indexed menu details for this restaurant yet. "
            "Please upload the menu PDF first, then I can answer from the menu context."
        )
    else:
        print(f"Retrieved {len(context_chunks)} menu chunks for restaurant {restaurant_id}")
        answer = generate_menu_answer(restaurant.name, message, context_chunks)
    print(f"Generated answer: {answer}")
    await _write_cached_answer(cache_key, answer)
    
    for chunk in answer.split(" "):
        yield f"data: {chunk} \n\n"
        await asyncio.sleep(0.05)


def _build_chat_cache_key(restaurant_id: str, message: str) -> str:
    digest = hashlib.sha256(f"{restaurant_id}:{message.strip().lower()}".encode("utf-8")).hexdigest()
    return f"cache:chat:{restaurant_id}:{digest}"


def _scan_dedupe_key(restaurant_id: str, client_ip: str) -> str:
    return f"scan:dedupe:{restaurant_id}:{client_ip}"


async def _read_cached_answer(cache_key: str) -> str | None:
    redis_client = get_redis_client()
    try:
        value = await redis_client.get(cache_key)
        return value or None
    except RedisError:
        return None


async def _write_cached_answer(cache_key: str, answer: str) -> None:
    redis_client = get_redis_client()
    try:
        await redis_client.setex(cache_key, settings.chat_cache_ttl_seconds, answer)
    except RedisError:
        return
