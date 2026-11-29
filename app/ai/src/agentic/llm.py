import asyncio
import logging
from collections.abc import Iterable

import httpx
from src.agentic.output_schema import ClassificationRecommendations
from src.agentic.tools import build_classification_messages
from src.config.setting import Settings
from src.content.file_probe import ContentProcessingError

PROVIDER_BASE_URLS = {
    "groq": "https://api.groq.com/openai/v1",
    "openrouter": "https://openrouter.ai/api/v1",
    "openai": "https://api.openai.com/v1",
}

# Key prefixes issued by each built-in provider; used to catch a key pasted for the wrong provider.
PROVIDER_KEY_PREFIXES = {
    "groq": "gsk_",
    "openrouter": "sk-or-",
}

MAX_LOGGED_ERROR_BODY_CHARS = 500

logger = logging.getLogger(__name__)


class ClassificationLLMClient:
    def __init__(
        self,
        settings: Settings,
        http_client: httpx.AsyncClient | None = None,
    ) -> None:
        self._settings = settings
        self._http_client = http_client

    async def recommend(
        self,
        document_text: str,
        collection_slugs: Iterable[str],
        tag_slugs: Iterable[str],
    ) -> ClassificationRecommendations:
        provider = self._settings.llm_provider.strip().lower()
        api_key = self._settings.api_key
        if not api_key and provider == "groq":
            api_key = self._settings.groq_api_key
        if not api_key or not api_key.strip():
            raise ContentProcessingError(
                "LLM_NOT_CONFIGURED",
                "The classification model API key is not configured.",
            )
        api_key = api_key.strip()
        _ensure_key_matches_provider(self._settings, provider, api_key)
        endpoint = _chat_completions_url(self._settings, provider)

        allowed_collections = sorted(set(collection_slugs))
        allowed_tags = sorted(set(tag_slugs))
        if not allowed_collections and not allowed_tags:
            return ClassificationRecommendations(collection_suggestions=[], tag_suggestions=[])

        messages = build_classification_messages(
            document_text=document_text[: self._settings.llm_max_input_chars],
            collection_slugs=allowed_collections,
            tag_slugs=allowed_tags,
        )
        request_body = {
            "model": self._settings.llm_model,
            "messages": messages,
            "temperature": 0,
        }
        if self._settings.llm_json_mode:
            request_body["response_format"] = {"type": "json_object"}
        owns_client = self._http_client is None
        client = self._http_client or httpx.AsyncClient(
            timeout=self._settings.llm_timeout_seconds,
            trust_env=False,
        )
        try:
            async with asyncio.timeout(self._settings.llm_timeout_seconds):
                response = await client.post(
                    endpoint,
                    headers={"Authorization": f"Bearer {api_key}"},
                    json=request_body,
                )
        except (httpx.TimeoutException, TimeoutError):
            raise ContentProcessingError(
                "LLM_TIMEOUT",
                "Document classification exceeded the model time limit.",
                retryable=True,
            ) from None
        except httpx.HTTPError:
            raise ContentProcessingError(
                "LLM_UNAVAILABLE",
                "The classification model is temporarily unavailable.",
                retryable=True,
            ) from None
        finally:
            if owns_client:
                await client.aclose()

        if response.is_error:
            logger.warning(
                "Classification LLM request failed: provider=%s model=%s status=%s body=%s",
                provider,
                self._settings.llm_model,
                response.status_code,
                response.text[:MAX_LOGGED_ERROR_BODY_CHARS],
            )
            retryable = response.status_code == 429 or response.status_code >= 500
            safe_message = (
                "The classification model is temporarily unavailable."
                if retryable
                else "The classification model rejected the request."
            )
            raise ContentProcessingError(
                "LLM_PROVIDER_ERROR",
                safe_message,
                retryable=retryable,
            )

        try:
            content = response.json()["choices"][0]["message"]["content"]
            if not isinstance(content, str):
                raise ValueError
            result = ClassificationRecommendations.model_validate_json(content)
            result.validate_taxonomy(
                collection_slugs=set(allowed_collections),
                tag_slugs=set(allowed_tags),
            )
        except (KeyError, IndexError, TypeError, ValueError):
            raise ContentProcessingError(
                "INVALID_CLASSIFICATION_OUTPUT",
                "The classification model returned an invalid structured result.",
                retryable=True,
            ) from None
        return result


def _ensure_key_matches_provider(settings: Settings, provider: str, api_key: str) -> None:
    if settings.llm_base_url:
        return
    expected_prefix = PROVIDER_KEY_PREFIXES.get(provider)
    if expected_prefix and not api_key.startswith(expected_prefix):
        raise ContentProcessingError(
            "LLM_NOT_CONFIGURED",
            f"API_KEY does not match LLM_PROVIDER={provider} (expected prefix '{expected_prefix}').",
        )


def _chat_completions_url(settings: Settings, provider: str) -> str:
    base_url = settings.llm_base_url or PROVIDER_BASE_URLS.get(provider)
    if not base_url:
        raise ContentProcessingError(
            "LLM_PROVIDER_UNSUPPORTED",
            "Set LLM_BASE_URL for this OpenAI-compatible provider.",
        )
    endpoint = base_url.rstrip("/")
    if endpoint.endswith("/chat/completions"):
        return endpoint
    return f"{endpoint}/chat/completions"


# Preserve the previous import while callers migrate to the provider-neutral name.
GroqClassificationClient = ClassificationLLMClient
