from __future__ import annotations

from datetime import datetime

from sqlalchemy import Boolean, DateTime, ForeignKey, Integer, String, Text, LargeBinary, func
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship


class Base(DeclarativeBase):
    pass


class RestaurantRecord(Base):
    __tablename__ = "restaurants"

    id: Mapped[str] = mapped_column(String(128), primary_key=True)
    owner_id: Mapped[str] = mapped_column(String(128), nullable=False, index=True)
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    accent_color: Mapped[str] = mapped_column(String(16), nullable=False, default="#16a34a")
    status: Mapped[str] = mapped_column(String(32), nullable=False, default="active")
    chat_count: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, server_default=func.now())

    menus: Mapped[list[MenuVersionRecord]] = relationship(
        "MenuVersionRecord",
        cascade="all, delete-orphan",
        passive_deletes=True,
    )


class MenuVersionRecord(Base):
    __tablename__ = "menu_versions"

    id: Mapped[str] = mapped_column(String(128), primary_key=True)
    restaurant_id: Mapped[str] = mapped_column(
        String(128),
        ForeignKey("restaurants.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    file_name: Mapped[str] = mapped_column(String(255), nullable=False)
    indexed_chunks: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
    rag_ready: Mapped[bool] = mapped_column(Boolean, nullable=False, default=False)
    pdf_data: Mapped[bytes] = mapped_column(LargeBinary, nullable=True)
    uploaded_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False, server_default=func.now(), index=True)


class QuestionStatRecord(Base):
    __tablename__ = "question_stats"

    id: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    restaurant_id: Mapped[str] = mapped_column(
        String(128),
        ForeignKey("restaurants.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    question: Mapped[str] = mapped_column(Text, nullable=False)
    asked_count: Mapped[int] = mapped_column(Integer, nullable=False, default=0)


class QRScanStatRecord(Base):
    __tablename__ = "qr_scan_stats"

    restaurant_id: Mapped[str] = mapped_column(
        String(128),
        ForeignKey("restaurants.id", ondelete="CASCADE"),
        primary_key=True,
    )
    scan_count: Mapped[int] = mapped_column(Integer, nullable=False, default=0)
