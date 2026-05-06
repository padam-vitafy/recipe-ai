import os

from pydantic import BaseModel


class Settings(BaseModel):
    app_name: str = "MenuMind API"
    app_version: str = "0.1.0"
    secret_key: str = os.getenv("MENUMIND_SECRET_KEY", "change-me-in-production")
    access_token_expire_minutes: int = int(os.getenv("MENUMIND_ACCESS_TOKEN_EXPIRE_MINUTES", "120"))
    algorithm: str = "HS256"
    qdrant_url: str = os.getenv("MENUMIND_QDRANT_URL", "http://localhost:6333")
    qdrant_collection_prefix: str = os.getenv("MENUMIND_QDRANT_COLLECTION_PREFIX", "menu")
    vector_size: int = int(os.getenv("MENUMIND_VECTOR_SIZE", "64"))
    frontend_base_url: str = os.getenv("MENUMIND_FRONTEND_BASE_URL", "http://localhost:5173")
    redis_url: str = os.getenv("MENUMIND_REDIS_URL", "redis://localhost:6379/0")
    database_url: str = os.getenv("MENUMIND_DATABASE_URL", "sqlite:///./menumind.db")
    chat_rate_limit_max_requests: int = int(os.getenv("MENUMIND_CHAT_RATE_LIMIT_MAX_REQUESTS", "30"))
    chat_rate_limit_window_seconds: int = int(os.getenv("MENUMIND_CHAT_RATE_LIMIT_WINDOW_SECONDS", "60"))
    chat_cache_ttl_seconds: int = int(os.getenv("MENUMIND_CHAT_CACHE_TTL_SECONDS", "120"))
    menu_upload_max_bytes: int = int(os.getenv("MENUMIND_MENU_UPLOAD_MAX_BYTES", str(2 * 1024 * 1024)))
    menu_max_chunks: int = int(os.getenv("MENUMIND_MENU_MAX_CHUNKS", "600"))
    owner_free_enabled: bool = os.getenv("MENUMIND_OWNER_FREE_ENABLED", "true").lower() == "true"
    owner_free_max_restaurants: int = int(os.getenv("MENUMIND_OWNER_FREE_MAX_RESTAURANTS", "1"))
    owner_free_max_menu_versions: int = int(os.getenv("MENUMIND_OWNER_FREE_MAX_MENU_VERSIONS", "1"))
    llm_provider: str = os.getenv("MENUMIND_LLM_PROVIDER", "local")
    llm_model: str = os.getenv("MENUMIND_LLM_MODEL", "local")
    llm_temperature: float = float(os.getenv("MENUMIND_LLM_TEMPERATURE", "0.4"))
    llm_max_output_tokens: int = int(os.getenv("MENUMIND_LLM_MAX_OUTPUT_TOKENS", "400"))
    llm_timeout_seconds: int = int(os.getenv("MENUMIND_LLM_TIMEOUT_SECONDS", "30"))
    openai_api_key: str = os.getenv("MENUMIND_OPENAI_API_KEY", "")
    openai_base_url: str = os.getenv("MENUMIND_OPENAI_BASE_URL", "https://api.openai.com/v1")
    gemini_api_key: str = os.getenv("MENUMIND_GEMINI_API_KEY", "")
    gemini_base_url: str = os.getenv("MENUMIND_GEMINI_BASE_URL", "https://generativelanguage.googleapis.com/v1beta")
    langsmith_enabled: bool = os.getenv("MENUMIND_LANGSMITH_ENABLED", "true").lower() == "true"
    langsmith_api_key: str = os.getenv("LANGSMITH_API_KEY", "")
    langsmith_endpoint: str = os.getenv("LANGSMITH_ENDPOINT", "https://api.smith.langchain.com")
    langsmith_project: str = os.getenv("LANGSMITH_PROJECT", "menumind-rag")
    langsmith_tracing_sample_rate: float = float(os.getenv("LANGSMITH_TRACING_SAMPLE_RATE", "1.0"))

    class Config:
        env_file = ".env"


settings = Settings()
