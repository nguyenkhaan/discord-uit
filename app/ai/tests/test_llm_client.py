import json
import logging
import unittest

import httpx

from src.agentic.llm import ClassificationLLMClient
from src.config.setting import Settings
from src.content.file_probe import ContentProcessingError

VALID_CONTENT = json.dumps({"collection_suggestions": [], "tag_suggestions": []})


def _settings(**overrides: object) -> Settings:
    values: dict[str, object] = {
        "llm_provider": "openrouter",
        "api_key": "sk-or-v1-test",
        "llm_model": "test-model",
    }
    values.update(overrides)
    return Settings(_env_file=None, **values)


class ClassificationLLMClientTests(unittest.IsolatedAsyncioTestCase):
    async def _recommend(
        self,
        settings: Settings,
        handler,
    ) -> list[httpx.Request]:
        requests: list[httpx.Request] = []

        async def recording_handler(request: httpx.Request) -> httpx.Response:
            requests.append(request)
            return await handler(request)

        client = httpx.AsyncClient(transport=httpx.MockTransport(recording_handler))
        try:
            await ClassificationLLMClient(settings, http_client=client).recommend(
                "document text", ["cloud-computing"], ["java"]
            )
        finally:
            await client.aclose()
        return requests

    async def test_rejects_key_that_does_not_belong_to_openrouter(self) -> None:
        async def handler(request: httpx.Request) -> httpx.Response:
            raise AssertionError("no request should be sent")

        with self.assertRaises(ContentProcessingError) as raised:
            await self._recommend(_settings(api_key="AQ.google-style-key"), handler)

        self.assertEqual(raised.exception.code, "LLM_NOT_CONFIGURED")
        self.assertIn("openrouter", str(raised.exception.args).lower())

    async def test_rejects_key_that_does_not_belong_to_groq(self) -> None:
        async def handler(request: httpx.Request) -> httpx.Response:
            raise AssertionError("no request should be sent")

        with self.assertRaises(ContentProcessingError) as raised:
            await self._recommend(
                _settings(llm_provider="groq", api_key="sk-or-v1-test"), handler
            )

        self.assertEqual(raised.exception.code, "LLM_NOT_CONFIGURED")

    async def test_custom_base_url_skips_key_prefix_check(self) -> None:
        async def handler(request: httpx.Request) -> httpx.Response:
            return httpx.Response(
                200, json={"choices": [{"message": {"content": VALID_CONTENT}}]}
            )

        requests = await self._recommend(
            _settings(api_key="any-key", llm_base_url="http://llm.local/v1"), handler
        )

        self.assertEqual(str(requests[0].url), "http://llm.local/v1/chat/completions")

    async def test_custom_base_url_still_requests_json_mode(self) -> None:
        async def handler(request: httpx.Request) -> httpx.Response:
            return httpx.Response(
                200, json={"choices": [{"message": {"content": VALID_CONTENT}}]}
            )

        requests = await self._recommend(
            _settings(llm_base_url="http://llm.local/v1"), handler
        )

        body = json.loads(requests[0].content)
        self.assertEqual(body["response_format"], {"type": "json_object"})

    async def test_json_mode_can_be_disabled(self) -> None:
        async def handler(request: httpx.Request) -> httpx.Response:
            return httpx.Response(
                200, json={"choices": [{"message": {"content": VALID_CONTENT}}]}
            )

        requests = await self._recommend(_settings(llm_json_mode=False), handler)

        self.assertNotIn("response_format", json.loads(requests[0].content))

    async def test_provider_error_logs_status_and_body_without_api_key(self) -> None:
        async def handler(request: httpx.Request) -> httpx.Response:
            return httpx.Response(
                401, json={"error": {"message": "Missing Authentication header"}}
            )

        with self.assertLogs("src.agentic.llm", level=logging.WARNING) as captured:
            with self.assertRaises(ContentProcessingError) as raised:
                await self._recommend(_settings(), handler)

        self.assertEqual(raised.exception.code, "LLM_PROVIDER_ERROR")
        self.assertFalse(raised.exception.retryable)
        log_output = "\n".join(captured.output)
        self.assertIn("401", log_output)
        self.assertIn("Missing Authentication header", log_output)
        self.assertNotIn("sk-or-v1-test", log_output)


if __name__ == "__main__":
    unittest.main()
