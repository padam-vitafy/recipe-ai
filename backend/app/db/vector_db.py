import hashlib
import math

from qdrant_client import QdrantClient
from qdrant_client.http.models import (
    Distance,
    FieldCondition,
    Filter,
    MatchValue,
    PointIdsList,
    PointStruct,
    VectorParams,
)

from app.core.config import settings


class VectorStore:
    def __init__(self) -> None:
        self.client = QdrantClient(url=settings.qdrant_url)
        self.vector_size = settings.vector_size
        self.collection_prefix = settings.qdrant_collection_prefix
        self.collection_name = self.collection_prefix

    def _embed_text(self, text: str) -> list[float]:
        values = [0.0] * self.vector_size
        tokens = text.lower().split()
        if not tokens:
            return values

        for token in tokens:
            digest = hashlib.sha256(token.encode("utf-8")).digest()
            for idx in range(self.vector_size):
                values[idx] += ((digest[idx % len(digest)] / 255.0) - 0.5)

        norm = math.sqrt(sum(v * v for v in values)) or 1.0
        return [v / norm for v in values]

    def _ensure_collection(self) -> None:
        existing = {item.name for item in self.client.get_collections().collections}
        if self.collection_name in existing:
            return

        self.client.create_collection(
            collection_name=self.collection_name,
            vectors_config=VectorParams(size=self.vector_size, distance=Distance.COSINE),
        )

    def upsert_menu_chunks(self, restaurant_id: str, chunks: list[str]) -> None:
        self._ensure_collection()

        points = [
            PointStruct(
                id=int(hashlib.sha256(f"{restaurant_id}:{idx}:{chunk}".encode("utf-8")).hexdigest()[:16], 16),
                vector=self._embed_text(chunk),
                payload={"restaurant_id": restaurant_id, "text": chunk},
            )
            for idx, chunk in enumerate(chunks)
            if chunk.strip()
        ]

        if not points:
            return

        self.client.upsert(collection_name=self.collection_name, wait=True, points=points)

    def search_menu_chunks(self, restaurant_id: str, query: str, limit: int = 4) -> list[str]:
        existing = {item.name for item in self.client.get_collections().collections}
        if self.collection_name not in existing:
            return []

        results = self.client.search(
            collection_name=self.collection_name,
            query_vector=self._embed_text(query),
            limit=limit,
            query_filter=Filter(
                must=[
                    FieldCondition(
                        key="restaurant_id",
                        match=MatchValue(value=restaurant_id),
                    )
                ]
            ),
        )

        return [item.payload.get("text", "") for item in results if item.payload]

    def delete_menu_chunks(self, restaurant_id: str) -> None:
        self._ensure_collection()
        points, _ = self.client.scroll(
            collection_name=self.collection_name,
            scroll_filter=Filter(
                must=[
                    FieldCondition(
                        key="restaurant_id",
                        match=MatchValue(value=restaurant_id),
                    )
                ]
            ),
            limit=1024,
            with_payload=False,
            with_vectors=False,
        )

        point_ids = [point.id for point in points]
        if not point_ids:
            return

        self.client.delete(
            collection_name=self.collection_name,
            points_selector=PointIdsList(points=point_ids),
            wait=True,
        )


vector_store = VectorStore()
