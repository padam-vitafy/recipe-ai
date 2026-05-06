from langsmith import traceable
from app.db.vector_db import vector_store


@traceable(name="insert_menu_chunks", tags=["ingestion", "vector_db"])
def insert_menu_chunks(restaurant_id: str, chunks: list[str]) -> None:
    """Index menu chunks into vector database with LangSmith tracing."""
    vector_store.upsert_menu_chunks(restaurant_id, chunks)


@traceable(name="fetch_relevant_chunks", tags=["retrieval", "vector_db", "rag"])
def fetch_relevant_chunks(restaurant_id: str, query: str, limit: int = 4) -> list[str]:
    """Retrieve relevant menu chunks from vector database.
    
    This is traced separately to capture:
    - Query latency
    - Number of chunks retrieved
    - Chunk quality/relevance scores
    """
    return vector_store.search_menu_chunks(restaurant_id, query=query, limit=limit)


@traceable(name="delete_menu_chunks", tags=["ingestion", "vector_db"])
def delete_menu_chunks(restaurant_id: str) -> None:
    """Delete all menu chunks for a restaurant from vector database."""
    vector_store.delete_menu_chunks(restaurant_id)
