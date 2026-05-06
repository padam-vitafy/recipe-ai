# LangSmith RAG Tracing Implementation

## Overview
MenuMind now has **end-to-end LangSmith observability** across the entire RAG pipeline, from menu ingestion through retrieval to LLM generation.

## Tracing Architecture

### 1. **Ingestion Pipeline** 
Traces the complete menu upload and vectorization flow:

#### `@traceable(name="upload_menu", tags=["ingestion", "menu", "rag"])`
- **Location**: `backend/app/services/owner_service.py::process_upload_menu()`
- **Captures**:
  - PDF file processing (bytes → text)
  - Menu extraction and chunking
  - Vector database indexing
  - Database metadata updates
  - Total chunks created and indexed

#### `@traceable(name="extract_pdf_text", tags=["ingestion", "pdf"])`
- **Location**: `backend/app/services/owner_service.py::_extract_pdf_text()`
- **Captures**:
  - PDF parsing latency
  - Page count
  - Text extraction errors/fallbacks

#### `@traceable(name="extract_menu_chunks", tags=["ingestion", "chunking", "rag"])`
- **Location**: `backend/app/services/owner_service.py::_extract_menu_chunks()`
- **Captures**:
  - Menu structure parsing (categories, dishes, details)
  - Semantic chunking strategy
  - Chunk count and structure

---

### 2. **Retrieval Pipeline**
Traces vector search and context retrieval:

#### `@traceable(name="fetch_relevant_chunks", tags=["retrieval", "vector_db", "rag"])`
- **Location**: `backend/app/repositories/vector_repository.py::fetch_relevant_chunks()`
- **Captures**:
  - Vector search query
  - Retrieval latency
  - Number of chunks returned
  - Relevance scores
  - Restaurant ID filtering

#### `@traceable(name="insert_menu_chunks", tags=["ingestion", "vector_db"])`
- **Location**: `backend/app/repositories/vector_repository.py::insert_menu_chunks()`
- **Captures**:
  - Vector database upsert operations
  - Chunk indexing latency
  - Total vectors stored

---

### 3. **Chat/Retrieval-Augmented Generation Pipeline**
Traces the full chat request from cache through RAG:

#### `@traceable(name="process_chat", tags=["chat", "rag", "streaming"])`
- **Location**: `backend/app/services/chat_service.py::process_chat_stream()`
- **Top-level trace** capturing:
  - User question input
  - Cache hit/miss (Redis)
  - Full RAG invocation (on cache miss)
  - Response streaming metadata

#### `@traceable(name="generate_answer", tags=["rag", "chat"])`
- **Location**: `backend/app/services/chat_service.py::_generate_answer_with_rag()`
- **Nested under**: `process_chat`
- **Captures**:
  - Question + restaurant context
  - Menu chunk count validation
  - RAG chain creation
  - LLM invocation (nested spans via LangChain)
  - LLM provider selection (OpenAI → Gemini → fallback)
  - Token usage and latencies
  - Final answer output

---

### 4. **Feedback & Evaluation**
Traces user feedback submission:

#### `with traceable(name="submit_feedback", tags=["feedback", "evaluation"])`
- **Location**: `backend/app/services/chat_service.py::process_feedback()`
- **Captures**:
  - User rating (1-5 scale → 0-1 normalized)
  - User comments
  - Run ID linking to original trace
  - LangSmith dataset creation

---

### 5. **Administrative Operations**
Traces system-level operations:

#### `@traceable(name="reset_restaurant", tags=["admin", "management"])`
- **Location**: `backend/app/services/admin_service.py::process_reset_restaurant()`
- **Captures**:
  - Menu reset operations (vector DB cleanup)
  - Analytics reset
  - Restaurant state changes

---

## Trace Tree Example

```
process_chat (restaurant_id, message)
├── [cache check]
└── generate_answer (on cache miss)
    ├── fetch_relevant_chunks
    │   └── vector_db.search_menu_chunks()
    ├── create_rag_chain
    │   ├── VectorRetrieverRunnable.invoke()
    │   │   └── fetch_relevant_chunks
    │   ├── _format_context_from_docs()
    │   └── LLMFallbackChain.invoke()
    │       ├── _create_openai_llm() [or Gemini fallback]
    │       └── generate_text()
    └── [cache write]
```

---

## Configuration

### Environment Variables (in `backend/.env`)
```bash
MENUMIND_LANGSMITH_ENABLED=true
LANGSMITH_API_KEY=<your_langsmith_api_key>
LANGSMITH_ENDPOINT=https://api.smith.langchain.com
LANGSMITH_PROJECT=MenuMind Backend
LANGSMITH_TRACING_SAMPLE_RATE=1.0
```

**Note:** Get your API key from [LangSmith Console](https://smith.langchain.com). Never commit real API keys to version control.

### Code Configuration (in `backend/app/core/config.py`)
```python
langsmith_enabled: bool = os.getenv("MENUMIND_LANGSMITH_ENABLED", "true").lower() == "true"
langsmith_api_key: str = os.getenv("LANGSMITH_API_KEY", "")
langsmith_endpoint: str = os.getenv("LANGSMITH_ENDPOINT", "https://api.smith.langchain.com")
langsmith_project: str = os.getenv("LANGSMITH_PROJECT", "menumind-rag")
langsmith_tracing_sample_rate: float = float(os.getenv("LANGSMITH_TRACING_SAMPLE_RATE", "1.0"))
```

### Initialization (in `backend/app/main.py`)
```python
def _reload_langsmith_settings() -> None:
    """Reload LangSmith settings from environment variables."""
    config.settings.langsmith_api_key = os.getenv("LANGSMITH_API_KEY", "")
    config.settings.langsmith_endpoint = os.getenv("LANGSMITH_ENDPOINT", "https://api.smith.langchain.com")
    config.settings.langsmith_project = os.getenv("LANGSMITH_PROJECT", "menumind-rag")
    config.settings.langsmith_enabled = os.getenv("MENUMIND_LANGSMITH_ENABLED", "true").lower() == "true"

@app.on_event("startup")
def startup() -> None:
    init_sql_db()
    _initialize_langsmith()
```

---

## Viewing Traces

1. **Navigate to LangSmith Dashboard**:
   - URL: https://smith.langchain.com/projects/menumind-rag

2. **Trace Types in Dashboard**:
   - `upload_menu`: Menu ingestion operations
   - `extract_pdf_text`: PDF processing
   - `extract_menu_chunks`: Semantic chunking
   - `fetch_relevant_chunks`: Vector retrieval
   - `process_chat`: Chat requests
   - `generate_answer`: RAG execution
   - `submit_feedback`: User evaluations

3. **Metrics Captured**:
   - **Latencies**: Request duration, per-stage breakdown
   - **Token Usage**: LLM input/output tokens
   - **Errors**: Exceptions, fallbacks, retries
   - **Cache Hits**: Redis cache performance
   - **Vector Scores**: Relevance of retrieved chunks
   - **Provider Selection**: Which LLM was used (OpenAI vs Gemini)

---

## Data Flow Visualization

```
User Question
    ↓
[Redis Cache Check]
    ├─→ HIT: Return cached answer
    └─→ MISS: Proceed to RAG
         ↓
    [Vector Retrieval] ← @traceable("fetch_relevant_chunks")
         ↓ (chunks returned)
    [LLM Chain] ← @traceable("generate_answer")
         ├─→ Format context from chunks
         └─→ Call LLM (OpenAI → Gemini → Fallback)
         ↓ (generated answer)
    [Cache Write]
         ↓
    [Stream to Client]
         ↓
    [Optional: User Feedback] ← @traceable("submit_feedback")
```

---

## Integration with LangChain

All traces automatically capture nested LangChain operations:
- **LangChain Runnables**: Each `.invoke()` creates a nested span
- **LLM Calls**: OpenAI/Gemini API calls are captured with token usage
- **Vector Store**: Qdrant operations are traced
- **Tool Calls**: Any tool invocations are nested under parent traces

---

## Best Practices

1. **Always Pass `run_id` to Feedback**: The `run_id` from traces is used to link user ratings to specific runs
2. **Monitor Latencies**: Set up alerts for slow retrieval (>2s) or LLM generation (>10s)
3. **Track Token Usage**: Monitor token consumption to optimize costs
4. **Evaluate Quality**: Use submitted ratings to identify problematic questions/menus
5. **Analyze Errors**: Review failed traces to improve error handling

---

## Troubleshooting

### Traces Not Appearing
1. Verify `LANGSMITH_API_KEY` is set: `docker exec project-backend-1 python -c "from app.core.config import settings; print(bool(settings.langsmith_api_key))"`
2. Check endpoint connectivity: `curl https://api.smith.langchain.com/health`
3. Verify project name exists in LangSmith: https://smith.langchain.com/projects

### Missing Nested Spans
- Ensure @traceable decorators are applied to helper functions
- Check that LangChain operations are using the decorated chain/runnable

### Performance Impact
- Set `LANGSMITH_TRACING_SAMPLE_RATE` to 0.1 or lower for high-volume deployments
- Use LangSmith's built-in filtering to reduce storage costs
