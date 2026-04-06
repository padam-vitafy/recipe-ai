from __future__ import annotations

from collections.abc import Iterator

from sqlalchemy import create_engine, select
from sqlalchemy.orm import Session, sessionmaker

from app.core.config import settings
from app.db.memory_store import store
from app.db.sql_models import Base, RestaurantRecord


def _build_engine():
    connect_args = {}
    if settings.database_url.startswith("sqlite"):
        connect_args = {"check_same_thread": False}

    return create_engine(settings.database_url, future=True, pool_pre_ping=True, connect_args=connect_args)


engine = _build_engine()
SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False, future=True)


def init_sql_db() -> None:
    Base.metadata.create_all(bind=engine)
    _seed_restaurants_if_empty()


def _seed_restaurants_if_empty() -> None:
    with SessionLocal() as session:
        has_rows = session.execute(select(RestaurantRecord.id).limit(1)).first()
        if has_rows:
            return

        for restaurant in store.restaurants.values():
            session.add(
                RestaurantRecord(
                    id=restaurant.id,
                    owner_id=restaurant.owner_id,
                    name=restaurant.name,
                    accent_color=restaurant.accent_color,
                    status=restaurant.status,
                    chat_count=restaurant.chat_count,
                    created_at=restaurant.created_at,
                )
            )

        session.commit()


def get_session() -> Iterator[Session]:
    session = SessionLocal()
    try:
        yield session
    finally:
        session.close()
