from __future__ import annotations

from fastapi import HTTPException, status
from redis.exceptions import RedisError

from app.core.config import settings
from app.db.redis_store import get_redis_client


async def enforce_chat_rate_limit(client_key: str) -> None:
    redis_client = get_redis_client()
    redis_key = f"ratelimit:chat:{client_key}"

    try:
        count = await redis_client.incr(redis_key)
        if count == 1:
            await redis_client.expire(redis_key, settings.chat_rate_limit_window_seconds)

        if count > settings.chat_rate_limit_max_requests:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="Rate limit exceeded. Please try again shortly.",
            )
    except RedisError:
        # Fail open in development if Redis is temporarily unavailable.
        return
