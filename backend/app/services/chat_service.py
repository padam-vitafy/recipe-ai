import asyncio
import hashlib

from redis.exceptions import RedisError
from langsmith import traceable, Client

from app.core.config import settings
from app.db.redis_store import get_redis_sync_client
from app.db.redis_store import get_redis_client
from app.repositories import restaurant_repository
from app.schemas.chat_schema import ChatInfo
from app.schemas.restaurant_schema import Restaurant
from app.chains.rag_chain import create_rag_chain

# Initialize LangSmith client for feedback collection
_langsmith_client = None

def _get_langsmith_client():
    """Get or initialize LangSmith client."""
    global _langsmith_client
    if _langsmith_client is None and settings.langsmith_enabled and settings.langsmith_api_key:
        _langsmith_client = Client()
    return _langsmith_client


def process_chat_info(restaurant_id: str) -> tuple[Restaurant, ChatInfo] | None:
    restaurant = restaurant_repository.get_restaurant_by_id(restaurant_id)
    if not restaurant:
        return None

    indexed_chunks = restaurant_repository.get_menu_chunk_count(restaurant_id)
    rag_ready = restaurant_repository.is_menu_uploaded(restaurant_id) and indexed_chunks > 0
    return restaurant, ChatInfo(
        name=restaurant.name,
        accent_color=restaurant.accent_color,
        rag_ready=rag_ready,
        indexed_chunks=indexed_chunks,
    )


def process_record_qr_scan(restaurant_id: str, client_ip: str) -> bool:
    restaurant = restaurant_repository.get_restaurant_by_id(restaurant_id)
    if not restaurant or restaurant.status != "active":
        return False

    redis_client = get_redis_sync_client()
    dedupe_key = _scan_dedupe_key(restaurant_id, client_ip)
    try:
        # Count at most once per visitor per 10 minutes.
        first_seen = redis_client.set(dedupe_key, "1", ex=600, nx=True)
        if not first_seen:
            return True
    except RedisError:
        # If Redis is unavailable, continue and count scan to avoid losing events.
        pass

    restaurant_repository.record_qr_scan(restaurant_id)
    return True


@traceable(name="process_chat", tags=["chat", "rag", "streaming"])
async def process_chat_stream(restaurant_id: str, message: str):
    """
    Process chat message and stream response.
    
    This function:
    1. Records the chat in database
    2. Checks Redis cache for duplicate questions (with LangSmith tracing)
    3. If cache miss: retrieves menu chunks, generates answer with LangChain RAG, caches result
    4. Streams response word-by-word to client
    
    LangSmith traces the entire flow including cache hits/misses, retrieval, and generation latencies.
    """
    restaurant = restaurant_repository.increment_chat_count(restaurant_id)
    if not restaurant:
        return

    restaurant_repository.record_question(restaurant_id, message)

    cache_key = _build_chat_cache_key(restaurant_id, message)
    cached_answer = await _read_cached_answer(cache_key)
    if cached_answer:
        # Log cache hit in LangSmith trace
        print(f"Cache hit for restaurant {restaurant_id}: {message[:50]}...")
        for chunk in cached_answer.split(" "):
            yield f"data: {chunk} \n\n"
            await asyncio.sleep(0.01)
        return

    # Cache miss - generate answer using RAG chain with LangSmith tracing
    answer = await _generate_answer_with_rag(restaurant_id, restaurant.name, message)
    
    # Cache the answer for future identical questions
    await _write_cached_answer(cache_key, answer)
    
    # Stream response word-by-word
    for chunk in answer.split(" "):
        yield f"data: {chunk} \n\n"
        await asyncio.sleep(0.05)


@traceable(name="generate_answer", tags=["rag", "chat"])
async def _generate_answer_with_rag(restaurant_id: str, restaurant_name: str, message: str) -> str:
    """
    Generate answer using LangChain RAG chain.
    
    This function is traced by LangSmith and captures:
    - Input: message
    - Vector retrieval latency and chunk count
    - LLM generation latency and token usage
    - Provider selection (including fallback attempts)
    - Output: final answer
    
    Args:
        restaurant_id: Restaurant ID for vector filtering
        restaurant_name: Restaurant name for context
        message: User question
    
    Returns:
        Generated answer string
    """
    indexed_chunks = restaurant_repository.get_menu_chunk_count(restaurant_id)
    
    if indexed_chunks == 0:
        return (
            "I couldn't find any indexed menu details for this restaurant yet. "
            "Please upload the menu PDF first, then I can answer from the menu context."
        )
    
    # Determine context limit based on indexed chunks
    context_limit = 8 if indexed_chunks > 8 else max(indexed_chunks, 3)
    
    # Create RAG chain for this restaurant
    rag_chain = create_rag_chain(restaurant_id, retriever_limit=context_limit)
    
    try:
        # Invoke RAG chain
        answer = rag_chain.invoke({
            "question": message,
            "restaurant_name": restaurant_name,
        })
        
        print(f"Generated answer for restaurant {restaurant_id}: {answer[:100]}...")
        return answer
        
    except Exception as e:
        print(f"Error generating answer with RAG chain: {str(e)}")
        return (
            "I apologize, but I encountered an error while processing your question. "
            "Please try again or contact the restaurant staff for assistance."
        )


def _build_chat_cache_key(restaurant_id: str, message: str) -> str:
    digest = hashlib.sha256(f"{restaurant_id}:{message.strip().lower()}".encode("utf-8")).hexdigest()
    return f"cache:chat:{restaurant_id}:{digest}"


def _scan_dedupe_key(restaurant_id: str, client_ip: str) -> str:
    return f"scan:dedupe:{restaurant_id}:{client_ip}"


async def _read_cached_answer(cache_key: str) -> str | None:
    redis_client = get_redis_client()
    try:
        value = await redis_client.get(cache_key)
        return value or None
    except RedisError:
        return None


async def _write_cached_answer(cache_key: str, answer: str) -> None:
    redis_client = get_redis_client()
    try:
        await redis_client.setex(cache_key, settings.chat_cache_ttl_seconds, answer)
    except RedisError:
        return


async def process_feedback(restaurant_id: str, feedback) -> None:
    """
    Process user feedback and send to LangSmith for evaluation.
    
    This links user ratings and comments to specific traces via run_id,
    enabling quality evaluation and prompt optimization.
    
    Args:
        restaurant_id: Restaurant ID
        feedback: FeedbackRequest with run_id, rating, and optional comment
    """
    with traceable(name="submit_feedback", tags=["feedback", "evaluation"]):
        try:
            from langsmith import Client
            
            # Only process if LangSmith is enabled
            if not settings.langsmith_enabled or not settings.langsmith_api_key:
                print("LangSmith not configured, skipping feedback submission")
                return
            
            # Initialize LangSmith client
            client = Client(api_key=settings.langsmith_api_key)
            
            # Create feedback in LangSmith
            # This creates a dataset entry linked to the run for evaluation
            client.create_feedback(
                run_id=feedback.run_id,
                key="user_rating",
                score=feedback.rating / 5.0,  # Convert 1-5 to 0-1 scale
                comment=feedback.comment,
            )
            
            print(f"Feedback submitted to LangSmith for run {feedback.run_id}: rating={feedback.rating}")
            
        except ImportError:
            print("LangSmith client not available, skipping feedback")
        except Exception as e:
            print(f"Error submitting feedback to LangSmith: {str(e)}")
            # Don't raise - feedback submission should not break the API
