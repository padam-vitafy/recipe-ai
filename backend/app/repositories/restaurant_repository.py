from __future__ import annotations

from datetime import datetime, timezone
from secrets import token_urlsafe

from redis.exceptions import RedisError
from sqlalchemy import delete, desc, func, select

from app.db.redis_store import get_redis_sync_client
from app.db.sql_db import SessionLocal
from app.db.sql_models import MenuVersionRecord, QRScanStatRecord, QuestionStatRecord, RestaurantRecord
from app.schemas.restaurant_schema import MenuVersion, Restaurant


def fetch_restaurants() -> list[Restaurant]:
    with SessionLocal() as session:
        rows = session.execute(select(RestaurantRecord).order_by(RestaurantRecord.created_at.desc())).scalars().all()
        return [_to_restaurant_schema(row) for row in rows]


def fetch_restaurants_by_owner(owner_id: str) -> list[Restaurant]:
    with SessionLocal() as session:
        rows = session.execute(
            select(RestaurantRecord)
            .where(RestaurantRecord.owner_id == owner_id)
            .order_by(RestaurantRecord.created_at.desc())
        ).scalars().all()
        return [_to_restaurant_schema(row) for row in rows]


def count_restaurants_by_owner(owner_id: str) -> int:
    with SessionLocal() as session:
        count = session.execute(
            select(func.count()).select_from(RestaurantRecord).where(RestaurantRecord.owner_id == owner_id)
        ).scalar_one()
        return int(count or 0)


def get_restaurant_by_id(restaurant_id: str) -> Restaurant | None:
    with SessionLocal() as session:
        row = session.get(RestaurantRecord, restaurant_id)
        return _to_restaurant_schema(row) if row else None


def insert_restaurant(restaurant_id: str, owner_id: str, name: str, accent_color: str) -> Restaurant:
    with SessionLocal() as session:
        created_at = datetime.now(timezone.utc)
        row = RestaurantRecord(
            id=restaurant_id,
            owner_id=owner_id,
            name=name,
            accent_color=accent_color,
            status="active",
            chat_count=0,
            created_at=created_at,
        )
        session.add(row)
        session.commit()
        session.refresh(row)
        return _to_restaurant_schema(row)


def update_restaurant(restaurant_id: str, name: str, accent_color: str) -> Restaurant | None:
    with SessionLocal() as session:
        row = session.get(RestaurantRecord, restaurant_id)
        if not row:
            return None

        row.name = name
        row.accent_color = accent_color
        session.commit()
        session.refresh(row)
        return _to_restaurant_schema(row)


def update_restaurant_status(restaurant_id: str, status: str) -> Restaurant | None:
    with SessionLocal() as session:
        row = session.get(RestaurantRecord, restaurant_id)
        if not row:
            return None

        row.status = status
        session.commit()
        session.refresh(row)
        return _to_restaurant_schema(row)


def update_restaurant_owner(restaurant_id: str, owner_id: str) -> Restaurant | None:
    with SessionLocal() as session:
        row = session.get(RestaurantRecord, restaurant_id)
        if not row:
            return None

        row.owner_id = owner_id
        session.commit()
        session.refresh(row)
        return _to_restaurant_schema(row)


def delete_restaurant(restaurant_id: str) -> bool:
    with SessionLocal() as session:
        row = session.get(RestaurantRecord, restaurant_id)
        if not row:
            return False

        session.delete(row)
        session.commit()

    redis_client = get_redis_sync_client()
    try:
        redis_client.delete(
            _restaurant_key(restaurant_id),
            _menu_uploaded_key(restaurant_id),
            _chunk_count_key(restaurant_id),
        )
        clear_chat_cache_for_restaurant(restaurant_id)
    except RedisError:
        pass

    return True


def increment_chat_count(restaurant_id: str) -> Restaurant | None:
    with SessionLocal() as session:
        row = session.get(RestaurantRecord, restaurant_id)
        if not row:
            return None

        row.chat_count += 1
        session.commit()
        session.refresh(row)
        return _to_restaurant_schema(row)


def reset_chat_count(restaurant_id: str) -> None:
    with SessionLocal() as session:
        row = session.get(RestaurantRecord, restaurant_id)
        if not row:
            return

        row.chat_count = 0
        session.commit()


def user_can_access_restaurant(user_id: str, role: str, restaurant_id: str) -> bool:
    if role == "admin":
        return True

    with SessionLocal() as session:
        row = session.get(RestaurantRecord, restaurant_id)
        if not row:
            return False
        return row.owner_id == user_id


def mark_menu_uploaded(restaurant_id: str) -> None:
    redis_client = get_redis_sync_client()
    try:
        redis_client.set(_menu_uploaded_key(restaurant_id), "1")
    except RedisError:
        pass


def clear_menu_uploaded(restaurant_id: str) -> None:
    redis_client = get_redis_sync_client()
    try:
        redis_client.set(_menu_uploaded_key(restaurant_id), "0")
        redis_client.set(_chunk_count_key(restaurant_id), "0")
        clear_chat_cache_for_restaurant(restaurant_id)
    except RedisError:
        pass


def clear_chat_cache_for_restaurant(restaurant_id: str) -> None:
    redis_client = get_redis_sync_client()
    try:
        keys = list(redis_client.scan_iter(match=f"cache:chat:{restaurant_id}:*"))
        if keys:
            redis_client.delete(*keys)
    except RedisError:
        return


def is_menu_uploaded(restaurant_id: str) -> bool:
    redis_client = get_redis_sync_client()
    try:
        value = redis_client.get(_menu_uploaded_key(restaurant_id))
        return value == "1"
    except RedisError:
        return False


def set_menu_chunk_count(restaurant_id: str, count: int) -> None:
    normalized = max(0, count)
    redis_client = get_redis_sync_client()
    try:
        redis_client.set(_chunk_count_key(restaurant_id), str(normalized))
    except RedisError:
        pass


def get_menu_chunk_count(restaurant_id: str) -> int:
    redis_client = get_redis_sync_client()
    try:
        value = redis_client.get(_chunk_count_key(restaurant_id))
        if value is None:
            return 0
        return int(value)
    except (RedisError, ValueError):
        return 0


def add_menu_version(restaurant_id: str, file_name: str, indexed_chunks: int, rag_ready: bool, pdf_data: bytes | None = None) -> MenuVersion:
    with SessionLocal() as session:
        row = MenuVersionRecord(
            id=token_urlsafe(12),
            restaurant_id=restaurant_id,
            file_name=file_name,
            indexed_chunks=max(indexed_chunks, 0),
            rag_ready=rag_ready,
            uploaded_at=datetime.now(timezone.utc),
            pdf_data=pdf_data,
        )
        session.add(row)
        session.commit()
        session.refresh(row)
        return _to_menu_version_schema(row)


def count_menu_versions(restaurant_id: str) -> int:
    with SessionLocal() as session:
        count = session.execute(
            select(func.count()).select_from(MenuVersionRecord).where(MenuVersionRecord.restaurant_id == restaurant_id)
        ).scalar_one()
        return int(count or 0)


def get_menu_versions(restaurant_id: str) -> list[MenuVersion]:
    with SessionLocal() as session:
        rows = session.execute(
            select(MenuVersionRecord)
            .where(MenuVersionRecord.restaurant_id == restaurant_id)
            .order_by(desc(MenuVersionRecord.uploaded_at))
        ).scalars().all()
        return [_to_menu_version_schema(row) for row in rows]


def delete_menu_version(restaurant_id: str, menu_id: str) -> bool:
    with SessionLocal() as session:
        row = session.get(MenuVersionRecord, menu_id)
        if not row or row.restaurant_id != restaurant_id:
            return False

        session.delete(row)
        session.commit()
        return True


def delete_menu_versions(restaurant_id: str) -> int:
    with SessionLocal() as session:
        result = session.execute(
            delete(MenuVersionRecord).where(MenuVersionRecord.restaurant_id == restaurant_id)
        )
        session.commit()
        return int(result.rowcount or 0)


def record_qr_scan(restaurant_id: str) -> int:
    with SessionLocal() as session:
        row = session.get(QRScanStatRecord, restaurant_id)
        if not row:
            row = QRScanStatRecord(restaurant_id=restaurant_id, scan_count=1)
            session.add(row)
            session.commit()
            return 1

        row.scan_count += 1
        session.commit()
        return row.scan_count


def get_qr_scan_count(restaurant_id: str) -> int:
    with SessionLocal() as session:
        row = session.get(QRScanStatRecord, restaurant_id)
        return row.scan_count if row else 0


def clear_qr_scan_stats(restaurant_id: str) -> None:
    with SessionLocal() as session:
        row = session.get(QRScanStatRecord, restaurant_id)
        if not row:
            return

        session.delete(row)
        session.commit()


def record_question(restaurant_id: str, message: str) -> None:
    normalized = " ".join(message.split()).strip().lower()
    if not normalized:
        return

    with SessionLocal() as session:
        row = session.execute(
            select(QuestionStatRecord)
            .where(QuestionStatRecord.restaurant_id == restaurant_id)
            .where(QuestionStatRecord.question == normalized)
        ).scalars().first()

        if not row:
            row = QuestionStatRecord(restaurant_id=restaurant_id, question=normalized, asked_count=1)
            session.add(row)
        else:
            row.asked_count += 1

        session.commit()


def get_top_questions(restaurant_id: str, limit: int = 5) -> list[str]:
    with SessionLocal() as session:
        rows = session.execute(
            select(QuestionStatRecord.question)
            .where(QuestionStatRecord.restaurant_id == restaurant_id)
            .order_by(desc(QuestionStatRecord.asked_count))
            .limit(limit)
        ).all()
        return [row[0] for row in rows]


def get_trending_topics(restaurant_id: str, limit: int = 5) -> list[str]:
    with SessionLocal() as session:
        rows = session.execute(
            select(QuestionStatRecord.question, QuestionStatRecord.asked_count)
            .where(QuestionStatRecord.restaurant_id == restaurant_id)
        ).all()

    topic_scores: dict[str, int] = {}
    stop_words = {
        "the",
        "a",
        "an",
        "is",
        "are",
        "do",
        "you",
        "your",
        "what",
        "any",
        "have",
        "with",
        "for",
        "and",
        "or",
        "to",
        "of",
        "in",
        "on",
        "i",
        "we",
        "me",
    }

    for question, score in rows:
        for word in question.split():
            token = "".join(ch for ch in word if ch.isalnum())
            if len(token) < 3 or token in stop_words:
                continue
            topic_scores[token] = topic_scores.get(token, 0) + score

    ordered = sorted(topic_scores.items(), key=lambda item: item[1], reverse=True)
    return [topic for topic, _score in ordered[:limit]]


def clear_question_stats(restaurant_id: str) -> None:
    with SessionLocal() as session:
        session.execute(delete(QuestionStatRecord).where(QuestionStatRecord.restaurant_id == restaurant_id))
        session.commit()


def _restaurant_key(restaurant_id: str) -> str:
    return f"restaurant:{restaurant_id}"


def _menu_uploaded_key(restaurant_id: str) -> str:
    return f"restaurant:{restaurant_id}:menu_uploaded"


def _chunk_count_key(restaurant_id: str) -> str:
    return f"restaurant:{restaurant_id}:chunk_count"


def _to_restaurant_schema(row: RestaurantRecord | None) -> Restaurant:
    if row is None:
        raise ValueError("restaurant row cannot be None")

    return Restaurant(
        id=row.id,
        owner_id=row.owner_id,
        name=row.name,
        accent_color=row.accent_color,
        status=row.status,
        chat_count=row.chat_count,
        created_at=row.created_at,
    )


def _to_menu_version_schema(row: MenuVersionRecord) -> MenuVersion:
    return MenuVersion(
        id=row.id,
        file_name=row.file_name,
        indexed_chunks=row.indexed_chunks,
        rag_ready=row.rag_ready,
        uploaded_at=row.uploaded_at,
    )
