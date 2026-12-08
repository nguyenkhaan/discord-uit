FROM python:3.12.15-slim-bookworm
COPY --from=ghcr.io/astral-sh/uv:0.13.11 /uv /usr/local/bin/uv
WORKDIR /app
ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    UV_PYTHON_DOWNLOADS=never \
    HOST=0.0.0.0 \
    PORT=5050 \
    CACHE_PATH=/app/cache/catalogue_embeddings.json

RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates libgomp1 \
    && rm -rf /var/lib/apt/lists/* \
    && groupadd --gid 10001 app \
    && useradd --uid 10001 --gid app --create-home app \
    && mkdir -p /app/cache \
    && chown -R app:app /app
USER app
COPY --chown=app:app pyproject.toml uv.lock ./
RUN uv sync --frozen --no-dev --no-install-project --no-cache
COPY --chown=app:app main.py ./
COPY --chown=app:app src ./src
# Download the configured OCR models during build, before the first document arrives.
RUN /app/.venv/bin/python -c "from src.agentic.rapid_ocr_worker import create_ocr_engine; create_ocr_engine(1)"
EXPOSE 5050
CMD ["/app/.venv/bin/python", "main.py"]
