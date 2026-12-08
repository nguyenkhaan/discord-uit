FROM oven/bun:1.4.4-slim AS base
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates \
    && rm -rf /var/lib/apt/lists/*

FROM base AS dependencies
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile --production

FROM base
COPY --from=dependencies --chown=bun:bun /app/node_modules ./node_modules
COPY --chown=bun:bun package.json main.ts ./
COPY --chown=bun:bun src ./src
USER bun
EXPOSE 10000
CMD ["bun", "run", "main.ts"]
