"""Main RAG chain that orchestrates retrieval, formatting, and generation."""

from typing import Any

from langchain_core.runnables import Runnable, RunnableLambda, RunnableConfig
from langchain_core.documents import Document

from app.chains.vector_retriever import VectorRetrieverRunnable
from app.chains.llm_providers import create_llm_chain
from app.prompts.menu_waiter_prompt import SYSTEM_PROMPT, build_user_prompt


def _format_context_from_docs(docs: list[Document]) -> str:
    """Format retrieved documents into context string."""
    if not docs:
        return "No menu items found for this query."

    return "\n".join(f"[Item {i+1}] {doc.page_content}" for i, doc in enumerate(docs))


def _build_prompt_input(input_data: Any) -> dict:
    """
    Transform input to include formatted context.

    Args:
        input_data: Dictionary with 'question', 'restaurant_name', 'documents' (retrieved chunks)

    Returns:
        Dictionary with 'system_prompt', 'question', and 'context' for LLM
    """
    question = input_data.get("question", "")
    restaurant_name = input_data.get("restaurant_name", "Restaurant")
    documents = input_data.get("documents", [])

    # Format context from the ranked retrieved documents.
    context = _format_context_from_docs(documents[:3])

    # Build user prompt with the top ranked chunks, capped to keep the prompt focused.
    user_prompt = build_user_prompt(
        restaurant_name,
        question,
        [doc.page_content for doc in documents[:3]],
    )

    return {
        "system_prompt": SYSTEM_PROMPT,
        "question": user_prompt,
        "context": context,
    }


def create_rag_chain(restaurant_id: str, retriever_limit: int = 4) -> Runnable:
    """
    Create the full RAG chain: Retrieve → Format → Generate.

    Args:
        restaurant_id: Restaurant ID for filtering vector search
        retriever_limit: Maximum number of chunks to retrieve

    Returns:
        Runnable RAG chain that takes a question and returns an answer
    """
    # Initialize components
    retriever = VectorRetrieverRunnable(restaurant_id, limit=retriever_limit)
    llm_chain = create_llm_chain()

    # Step 1: Retrieve relevant menu chunks
    retrieval_step = RunnableLambda(
        lambda x: {"question": x.get("question"), "documents": retriever.invoke({"query": x.get("question")})}
    ) | RunnableLambda(lambda x: {**x, "restaurant_name": x.get("restaurant_name", "Restaurant")})

    # Step 2: Format prompt with context
    prompt_formatting_step = RunnableLambda(_build_prompt_input)

    # Step 3: Generate answer with LLM
    generation_step = llm_chain

    # Combine all steps
    rag_chain = retrieval_step | prompt_formatting_step | generation_step

    return rag_chain
