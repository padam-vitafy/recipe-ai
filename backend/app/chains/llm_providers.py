"""LLM provider factory with fallback chain for multi-provider support."""

from typing import Any

from langchain_core.language_models import BaseLanguageModel
from langchain_core.runnables import Runnable, RunnableLambda, RunnableConfig
from langchain_openai import ChatOpenAI
from langchain_google_genai import ChatGoogleGenerativeAI

from app.core.config import settings


def _create_openai_llm() -> BaseLanguageModel | None:
    """Create OpenAI LLM if API key is configured."""
    if not settings.openai_api_key:
        return None

    try:
        return ChatOpenAI(
            api_key=settings.openai_api_key,
            base_url=settings.openai_base_url,
            model=settings.llm_model or "gpt-3.5-turbo",
            temperature=settings.llm_temperature,
            max_tokens=settings.llm_max_output_tokens,
            request_timeout=settings.llm_timeout_seconds,
        )
    except Exception as e:
        print(f"Failed to initialize OpenAI LLM: {str(e)}")
        return None


def _create_gemini_llm() -> BaseLanguageModel | None:
    """Create Google Gemini LLM if API key is configured."""
    if not settings.gemini_api_key:
        return None

    try:
        return ChatGoogleGenerativeAI(
            api_key=settings.gemini_api_key,
            model=settings.llm_model or "gemini-pro",
            temperature=settings.llm_temperature,
            max_output_tokens=settings.llm_max_output_tokens,
            timeout=settings.llm_timeout_seconds,
        )
    except Exception as e:
        print(f"Failed to initialize Gemini LLM: {str(e)}")
        return None


def _local_fallback(input: Any) -> str:
    """
    Fallback response generator for local/disabled LLM providers.

    Args:
        input: Dictionary with 'question' and optionally 'context'

    Returns:
        Template-based response string
    """
    question = input.get("question", "your question") if isinstance(input, dict) else str(input)

    return (
        f"I appreciate your question about '{question}'. "
        "To get the best answer, please ask the restaurant staff directly, "
        "as I don't have access to real-time menu information right now."
    )


class LLMFallbackChain(Runnable):
    """Runnable that tries multiple LLM providers with automatic fallback."""

    def __init__(self):
        """Initialize with available LLM providers in priority order."""
        super().__init__()
        self.providers: list[BaseLanguageModel] = []

        # Try to initialize providers in order of preference
        if settings.llm_provider in ["openai", "auto"]:
            openai_llm = _create_openai_llm()
            if openai_llm:
                self.providers.append(openai_llm)
                print("OpenAI LLM initialized successfully")

        if settings.llm_provider in ["gemini", "auto"]:
            gemini_llm = _create_gemini_llm()
            if gemini_llm:
                self.providers.append(gemini_llm)
                print("Gemini LLM initialized successfully")

    def invoke(
        self,
        input: Any,
        config: RunnableConfig | None = None,
    ) -> str:
        """
        Generate response by trying providers in order.

        Args:
            input: Dictionary with 'question', 'context', and optionally 'system_prompt'
            config: Optional runnable configuration

        Returns:
            Generated answer string
        """
        if not self.providers:
            print("No LLM providers available, using fallback response")
            return _local_fallback(input)

        # Build message list from input
        system_prompt = input.get("system_prompt", "You are a helpful assistant.")
        question = input.get("question", "")
        context = input.get("context", "")

        messages = []
        if system_prompt:
            messages.append({"role": "system", "content": system_prompt})

        # Combine context and question
        user_content = question
        if context:
            user_content = f"Context:\n{context}\n\nQuestion: {question}"

        messages.append({"role": "user", "content": user_content})

        # Try each provider in order
        last_error = None
        for provider in self.providers:
            try:
                print(f"Attempting LLM generation with provider: {provider.__class__.__name__}")

                # Use invoke method for compatibility with BaseLanguageModel
                response = provider.invoke(messages)

                # Extract content from response
                if hasattr(response, "content"):
                    return response.content
                else:
                    return str(response)

            except Exception as e:
                last_error = e
                print(f"Provider {provider.__class__.__name__} failed: {str(e)}")
                continue

        # All providers failed, use fallback
        print(f"All LLM providers failed. Last error: {str(last_error)}. Using fallback response.")
        return _local_fallback(input)

    async def ainvoke(
        self,
        input: Any,
        config: RunnableConfig | None = None,
    ) -> str:
        """
        Async version of invoke.

        Args:
            input: Dictionary with 'question', 'context', and optionally 'system_prompt'
            config: Optional runnable configuration

        Returns:
            Generated answer string
        """
        if not self.providers:
            print("No LLM providers available, using fallback response")
            return _local_fallback(input)

        system_prompt = input.get("system_prompt", "You are a helpful assistant.")
        question = input.get("question", "")
        context = input.get("context", "")

        messages = []
        if system_prompt:
            messages.append({"role": "system", "content": system_prompt})

        user_content = question
        if context:
            user_content = f"Context:\n{context}\n\nQuestion: {question}"

        messages.append({"role": "user", "content": user_content})

        last_error = None
        for provider in self.providers:
            try:
                print(f"Attempting async LLM generation with provider: {provider.__class__.__name__}")
                response = await provider.ainvoke(messages)

                if hasattr(response, "content"):
                    return response.content
                else:
                    return str(response)

            except Exception as e:
                last_error = e
                print(f"Provider {provider.__class__.__name__} failed: {str(e)}")
                continue

        print(f"All LLM providers failed. Last error: {str(last_error)}. Using fallback response.")
        return _local_fallback(input)

    @property
    def InputType(self):
        """Input type for this runnable."""
        return dict

    @property
    def OutputType(self):
        """Output type for this runnable."""
        return str


def create_llm_chain() -> Runnable:
    """
    Factory function to create the LLM chain with fallback support.

    Returns:
        LLM chain runnable ready for use in RAG pipeline
    """
    return LLMFallbackChain()
