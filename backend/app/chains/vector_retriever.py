"""Vector retriever runnable that wraps Qdrant semantic search."""

from typing import Any, List

from langchain_core.documents import Document
from langchain_core.runnables import RunnableConfig, Runnable

from app.repositories import vector_repository


class VectorRetrieverRunnable(Runnable):
    """Runnable wrapper for vector-based menu chunk retrieval."""

    def __init__(self, restaurant_id: str, limit: int = 4):
        """
        Initialize the retriever.

        Args:
            restaurant_id: Restaurant ID for filtering chunks
            limit: Maximum number of chunks to retrieve
        """
        super().__init__()
        self.restaurant_id = restaurant_id
        self.limit = limit

    def invoke(
        self,
        input: Any,
        config: RunnableConfig | None = None,
    ) -> List[Document]:
        """
        Retrieve relevant menu chunks for a query.

        Args:
            input: Dictionary with 'query' key containing the user question
            config: Optional runnable configuration

        Returns:
            List of Document objects with chunk text and metadata
        """
        query = input.get("query") if isinstance(input, dict) else str(input)

        # Fetch relevant chunks from vector store
        chunks = vector_repository.fetch_relevant_chunks(
            self.restaurant_id, query=query, limit=self.limit
        )

        # Convert to Document objects for LangChain compatibility
        documents = [
            Document(page_content=chunk, metadata={"restaurant_id": self.restaurant_id})
            for chunk in chunks
        ]

        return documents

    async def ainvoke(
        self,
        input: Any,
        config: RunnableConfig | None = None,
    ) -> List[Document]:
        """
        Async version of invoke (delegated to sync version for now).

        Args:
            input: Dictionary with 'query' key containing the user question
            config: Optional runnable configuration

        Returns:
            List of Document objects with chunk text and metadata
        """
        # Qdrant client is synchronous, so we delegate to invoke
        return self.invoke(input, config)

    @property
    def InputType(self):
        """Input type for this runnable."""
        return str | dict

    @property
    def OutputType(self):
        """Output type for this runnable."""
        return List[Document]
