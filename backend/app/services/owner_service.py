from io import BytesIO
from secrets import token_urlsafe
import unicodedata

import qrcode
from pypdf import PdfReader

from app.core.config import settings
from app.repositories import restaurant_repository
from app.repositories import vector_repository
from app.schemas.owner_schema import AnalyticsResponse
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


def _extract_pdf_text(file_bytes: bytes) -> str:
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


def _extract_menu_chunks(text: str) -> list[str]:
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


def process_upload_menu(
    filename: str | None,
    name: str,
    accent_color: str,
    file_bytes: bytes,
) -> tuple[str, str, int, bool]:
    if not filename or not filename.lower().endswith(".pdf"):
        raise ValueError("Only PDF files are allowed")

    if len(file_bytes) > settings.menu_upload_max_bytes:
        raise ValueError("File too large. Maximum upload size is 2MB.")

    restaurant_id = token_urlsafe(24)
    restaurant_repository.insert_restaurant(restaurant_id, name, accent_color)
    restaurant_repository.mark_menu_uploaded(restaurant_id)

    text = _extract_pdf_text(file_bytes)
    chunks = _extract_menu_chunks(text)
    if not chunks:
        chunks = _chunk_text(text)
    if len(chunks) > settings.menu_max_chunks:
        chunks = chunks[: settings.menu_max_chunks]

    indexed_chunks = len([chunk for chunk in chunks if chunk.strip()])
    vector_repository.insert_menu_chunks(restaurant_id, chunks)
    restaurant_repository.set_menu_chunk_count(restaurant_id, indexed_chunks)

    rag_ready = indexed_chunks > 0
    return restaurant_id, f"/qr/{restaurant_id}", indexed_chunks, rag_ready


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
    return True


def process_analytics(restaurant_id: str) -> AnalyticsResponse | None:
    restaurant = restaurant_repository.get_restaurant_by_id(restaurant_id)
    if not restaurant:
        return None

    return AnalyticsResponse(
        total_chats=restaurant.chat_count,
        top_questions=[
            "Do you have vegan options?",
            "What are your spicy dishes?",
            "Any gluten-free items?",
        ],
        trending_topics=["vegan", "spicy", "allergens"],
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
