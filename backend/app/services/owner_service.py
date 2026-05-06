from io import BytesIO
from secrets import token_urlsafe
import unicodedata

import qrcode
from pypdf import PdfReader
from langsmith import traceable

from app.core.config import settings
from app.repositories import restaurant_repository
from app.repositories import vector_repository
from app.schemas.owner_schema import (
    AnalyticsResponse,
    MenuVersionsResponse,
    OwnerLimitsResponse,
    OwnerRestaurantsResponse,
)
from app.schemas.restaurant_schema import Restaurant


_MENU_CATEGORY_NAMES = {
    "appetizers",
    "beverages",
    "breakfast",
    "cakes",
    "coffee",
    "cocktails",
    "dessert",
    "desserts",
    "drinks",
    "entree",
    "entrees",
    "grill",
    "kids",
    "lunch",
    "main course",
    "mains",
    "pasta",
    "pizza",
    "salad",
    "salads",
    "seafood",
    "sides",
    "specials",
    "starter",
    "starters",
    "sweet",
    "tea",
    "wine",
}


@traceable(name="extract_pdf_text", tags=["ingestion", "pdf"])
def _extract_pdf_text(file_bytes: bytes) -> str:
    """Extract text from PDF file for menu processing."""
    try:
        reader = PdfReader(BytesIO(file_bytes))
        pages = [page.extract_text() or "" for page in reader.pages]
        return "\n".join(pages).strip()
    except Exception as exc:  # noqa: BLE001
        raise ValueError("Failed to parse PDF. Please upload a valid text-based PDF.") from exc


def _chunk_text(text: str, chunk_size: int = 400, overlap: int = 60) -> list[str]:
    if not text:
        return []

    chunks: list[str] = []
    cursor = 0
    while cursor < len(text):
        end = min(len(text), cursor + chunk_size)
        chunks.append(text[cursor:end])
        if end == len(text):
            break
        cursor = max(0, end - overlap)
    return chunks


def _normalize_line(line: str) -> str:
    return " ".join(line.replace("•", " ").replace("\u2022", " ").split()).strip()


def _normalize_heading(line: str) -> str:
    return " ".join(part.capitalize() for part in line.split())


def _strip_accents(text: str) -> str:
    normalized = unicodedata.normalize("NFKD", text)
    return "".join(char for char in normalized if not unicodedata.combining(char))


def _is_category_heading(line: str) -> bool:
    normalized = _strip_accents(line).lower().strip().rstrip(":")
    return normalized in _MENU_CATEGORY_NAMES


def _is_detail_line(line: str) -> bool:
    if "," in line:
        return True

    lowered = line.lower()
    if lowered == line and len(line.split()) <= 7:
        return True

    return False


def _format_menu_record(category: str, title: str, details: list[str]) -> str:
    detail_parts: list[str] = []
    for detail in details:
        parts = [part.strip() for part in detail.split(",")]
        detail_parts.extend([part for part in parts if part])

    details_text = "; ".join(detail_parts) if detail_parts else "No additional details provided."
    return f"Category: {category}\nDish: {title}\nDetails: {details_text}"


@traceable(name="extract_menu_chunks", tags=["ingestion", "chunking", "rag"])
def _extract_menu_chunks(text: str) -> list[str]:
    """Extract and parse menu items from text with intelligent chunking.
    
    Parses menu structure (categories, dishes, details) and creates
    semantic chunks for vector indexing with LangSmith tracing.
    """
    lines = [_normalize_line(line) for line in text.splitlines()]
    lines = [line for line in lines if line]

    chunks: list[str] = []
    current_category = "Menu"
    current_title: str | None = None
    current_details: list[str] = []

    def flush_current_item() -> None:
        nonlocal current_title, current_details
        if current_title:
            chunks.append(_format_menu_record(current_category, current_title, current_details))
        current_title = None
        current_details = []

    for line in lines:
        if _is_category_heading(line):
            flush_current_item()
            current_category = _normalize_heading(line.rstrip(":"))
            continue

        if current_title is None:
            current_title = line
            current_details = []
            continue

        if _is_detail_line(line):
            current_details.append(line)
            continue

        flush_current_item()
        current_title = line
        current_details = []

    flush_current_item()

    return [chunk for chunk in chunks if chunk.strip()]


def _should_enforce_limits(enforce_limits: bool) -> bool:
    return enforce_limits and settings.owner_free_enabled


def _enforce_owner_restaurant_limit(owner_id: str) -> None:
    count = restaurant_repository.count_restaurants_by_owner(owner_id)
    if count >= settings.owner_free_max_restaurants:
        raise ValueError(
            f"Free tier limit reached: only {settings.owner_free_max_restaurants} restaurant(s) are allowed."
        )


def _enforce_menu_version_limit(restaurant_id: str) -> None:
    count = restaurant_repository.count_menu_versions(restaurant_id)
    if count >= settings.owner_free_max_menu_versions:
        raise ValueError(
            "Free tier limit reached: only "
            f"{settings.owner_free_max_menu_versions} menu upload(s) are allowed per restaurant."
        )


@traceable(name="upload_menu", tags=["ingestion", "menu", "rag"])
def process_upload_menu(
    filename: str | None,
    owner_id: str,
    name: str,
    accent_color: str,
    file_bytes: bytes,
    restaurant_id: str | None = None,
    enforce_limits: bool = True,
) -> tuple[str, str, int, bool]:
    """Upload and process menu PDF with full LangSmith tracing.
    
    Traces the entire ingestion pipeline:
    - PDF extraction (latency, page count)
    - Menu chunking (total chunks created)
    - Vector indexing (chunks indexed)
    - Database updates
    """
    if not filename or not filename.lower().endswith(".pdf"):
        raise ValueError("Only PDF files are allowed")

    if len(file_bytes) > settings.menu_upload_max_bytes:
        raise ValueError("File too large. Maximum upload size is 2MB.")

    target_restaurant_id = restaurant_id or token_urlsafe(24)
    existing = restaurant_repository.get_restaurant_by_id(target_restaurant_id)
    if _should_enforce_limits(enforce_limits):
        if existing:
            _enforce_menu_version_limit(target_restaurant_id)
        else:
            _enforce_owner_restaurant_limit(owner_id)
    if existing:
        restaurant_repository.update_restaurant(target_restaurant_id, name, accent_color)
    else:
        restaurant_repository.insert_restaurant(target_restaurant_id, owner_id, name, accent_color)

    restaurant_repository.mark_menu_uploaded(target_restaurant_id)

    text = _extract_pdf_text(file_bytes)
    chunks = _extract_menu_chunks(text)
    
    if not chunks:
        chunks = _chunk_text(text)
    if len(chunks) > settings.menu_max_chunks:
        chunks = chunks[: settings.menu_max_chunks]

    indexed_chunks = len([chunk for chunk in chunks if chunk.strip()])
    # Replace previous menu context for the restaurant to prevent stale retrieval.
    vector_repository.delete_menu_chunks(target_restaurant_id)
    vector_repository.insert_menu_chunks(target_restaurant_id, chunks)
    restaurant_repository.set_menu_chunk_count(target_restaurant_id, indexed_chunks)
    restaurant_repository.clear_chat_cache_for_restaurant(target_restaurant_id)

    rag_ready = indexed_chunks > 0
    restaurant_repository.add_menu_version(
        target_restaurant_id,
        file_name=filename,
        indexed_chunks=indexed_chunks,
        rag_ready=rag_ready,
        pdf_data=file_bytes,
    )
    return target_restaurant_id, f"/qr/{target_restaurant_id}", indexed_chunks, rag_ready


def process_create_restaurant(
    owner_id: str,
    name: str,
    accent_color: str,
    enforce_limits: bool = True,
) -> Restaurant:
    if _should_enforce_limits(enforce_limits):
        _enforce_owner_restaurant_limit(owner_id)
    restaurant_id = token_urlsafe(24)
    return restaurant_repository.insert_restaurant(restaurant_id, owner_id, name, accent_color)


def process_delete_restaurant(restaurant_id: str) -> bool:
    deleted = restaurant_repository.delete_restaurant(restaurant_id)
    if deleted:
        vector_repository.delete_menu_chunks(restaurant_id)
        restaurant_repository.clear_chat_cache_for_restaurant(restaurant_id)
    return deleted


def process_owner_restaurants(owner_id: str) -> OwnerRestaurantsResponse:
    restaurants = restaurant_repository.fetch_restaurants_by_owner(owner_id)
    return OwnerRestaurantsResponse(restaurants=restaurants)


def process_all_restaurants() -> OwnerRestaurantsResponse:
    return OwnerRestaurantsResponse(restaurants=restaurant_repository.fetch_restaurants())


def process_owner_menu_versions(restaurant_id: str) -> MenuVersionsResponse:
    menus = restaurant_repository.get_menu_versions(restaurant_id)
    return MenuVersionsResponse(restaurant_id=restaurant_id, menus=menus)


def process_owner_limits(owner_id: str) -> OwnerLimitsResponse:
    restaurant_count = restaurant_repository.count_restaurants_by_owner(owner_id)
    return OwnerLimitsResponse(
        limits_enabled=settings.owner_free_enabled,
        max_restaurants=settings.owner_free_max_restaurants,
        restaurant_count=restaurant_count,
        max_menu_versions=settings.owner_free_max_menu_versions,
    )


def process_delete_menu_version(restaurant_id: str, menu_id: str) -> bool:
    deleted = restaurant_repository.delete_menu_version(restaurant_id, menu_id)
    if not deleted:
        return False

    remaining = restaurant_repository.count_menu_versions(restaurant_id)
    if remaining == 0:
        vector_repository.delete_menu_chunks(restaurant_id)
        restaurant_repository.clear_menu_uploaded(restaurant_id)

    restaurant_repository.clear_chat_cache_for_restaurant(restaurant_id)
    return True


def process_get_restaurant(restaurant_id: str) -> Restaurant | None:
    return restaurant_repository.get_restaurant_by_id(restaurant_id)


def process_update_restaurant(restaurant_id: str, name: str, accent_color: str) -> Restaurant | None:
    return restaurant_repository.update_restaurant(restaurant_id, name, accent_color)


def process_delete_menu(restaurant_id: str) -> bool:
    restaurant = restaurant_repository.get_restaurant_by_id(restaurant_id)
    if not restaurant:
        return False

    vector_repository.delete_menu_chunks(restaurant_id)
    restaurant_repository.clear_menu_uploaded(restaurant_id)
    restaurant_repository.delete_menu_versions(restaurant_id)
    restaurant_repository.clear_chat_cache_for_restaurant(restaurant_id)
    return True


def process_analytics(restaurant_id: str) -> AnalyticsResponse | None:
    restaurant = restaurant_repository.get_restaurant_by_id(restaurant_id)
    if not restaurant:
        return None

    top_questions = restaurant_repository.get_top_questions(restaurant_id, limit=10)
    trending_topics = restaurant_repository.get_trending_topics(restaurant_id, limit=10)
    qr_scans = restaurant_repository.get_qr_scan_count(restaurant_id)

    return AnalyticsResponse(
        total_chats=restaurant.chat_count,
        qr_scans=qr_scans,
        top_questions=top_questions,
        trending_topics=trending_topics,
    )


def process_qr_code(restaurant_id: str) -> bytes | None:
    restaurant = restaurant_repository.get_restaurant_by_id(restaurant_id)
    if not restaurant:
        return None

    qr = qrcode.QRCode(box_size=10, border=2)
    qr.add_data(f"{settings.frontend_base_url}/chat/{restaurant_id}")
    qr.make(fit=True)

    image = qr.make_image(fill_color="black", back_color="white")
    buffer = BytesIO()
    image.save(buffer, format="PNG")
    return buffer.getvalue()


def process_record_qr_scan(restaurant_id: str) -> None:
    restaurant_repository.record_qr_scan(restaurant_id)
