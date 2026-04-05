from app.db.vector_db import vector_store


def insert_menu_chunks(restaurant_id: str, chunks: list[str]) -> None:
    vector_store.upsert_menu_chunks(restaurant_id, chunks)


def fetch_relevant_chunks(restaurant_id: str, query: str, limit: int = 4) -> list[str]:
    return vector_store.search_menu_chunks(restaurant_id, query=query, limit=limit)


def delete_menu_chunks(restaurant_id: str) -> None:
    vector_store.delete_menu_chunks(restaurant_id)
