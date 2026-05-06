import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core import config
from app.db import init_sql_db
from app.routes import admin_router, auth_router, chat_router, health_router, owner_router

app = FastAPI(title=config.settings.app_name, version=config.settings.app_version)


def _reload_langsmith_settings() -> None:
    """Reload LangSmith settings from environment variables."""
    # Re-read from os.environ to pick up env vars loaded by Docker Compose
    config.settings.langsmith_api_key = os.getenv("LANGSMITH_API_KEY", "")
    config.settings.langsmith_endpoint = os.getenv("LANGSMITH_ENDPOINT", "https://api.smith.langchain.com")
    config.settings.langsmith_project = os.getenv("LANGSMITH_PROJECT", "menumind-rag")
    config.settings.langsmith_enabled = os.getenv("MENUMIND_LANGSMITH_ENABLED", "true").lower() == "true"


def _initialize_langsmith() -> None:
    """Initialize LangSmith tracing if enabled."""
    _reload_langsmith_settings()
    
    if not config.settings.langsmith_enabled:
        print("LangSmith tracing is disabled")
        return

    if not config.settings.langsmith_api_key:
        print("Warning: LangSmith enabled but LANGSMITH_API_KEY not set")
        return

    # Set environment variables for LangSmith
    os.environ["LANGSMITH_TRACING_V2"] = "true"
    os.environ["LANGSMITH_API_KEY"] = config.settings.langsmith_api_key
    os.environ["LANGSMITH_ENDPOINT"] = config.settings.langsmith_endpoint
    os.environ["LANGSMITH_PROJECT"] = config.settings.langsmith_project

    print(f"LangSmith tracing initialized for project '{config.settings.langsmith_project}' at {config.settings.langsmith_endpoint}")


@app.on_event("startup")
def startup() -> None:
    init_sql_db()
    _initialize_langsmith()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(health_router.router)
app.include_router(auth_router.router)
app.include_router(admin_router.router)
app.include_router(owner_router.router)
app.include_router(chat_router.router)
