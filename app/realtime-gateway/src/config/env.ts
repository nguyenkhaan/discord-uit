export type GatewayConfig = {
    port: number;
    springBaseUrl: string;
    gatewayServiceToken: string;
    frontendOrigins: string[];
    socketIoPath: string;
    jwtIssuer: string;
    jwtAudience: string;
    jwtJwksUrl: string;
    chatRateLimitMaxMessages: number;
    chatRateLimitWindowMs: number;
    upstashRedisRestUrl?: string;
    upstashRedisRestToken?: string;
};

function readRequired(name: string): string {
    const value = Bun.env[name]?.trim();

    if (!value) {
        throw new Error(`${name} is required`);
    }

    return value;
}

function readHttpUrl(name: string): string {
    const value = readRequired(name);

    try {
        const url = new URL(value);

        if (url.protocol !== "http:" && url.protocol !== "https:") {
            throw new Error();
        }

        return url.toString().replace(/\/+$/, "");
    } catch {
        throw new Error(`${name} must be a valid HTTP or HTTPS URL`);
    }
}

function readFrontendOrigins(): string[] {
    return readRequired("FRONTEND_ORIGIN")
        .split(",")
        .map((value) => {
            try {
                const url = new URL(value.trim());
                if (
                    (url.protocol !== "http:" && url.protocol !== "https:") ||
                    url.username ||
                    url.password ||
                    url.pathname !== "/" ||
                    url.search ||
                    url.hash
                ) {
                    throw new Error();
                }
                return url.origin;
            } catch {
                throw new Error(
                    "FRONTEND_ORIGIN must contain comma-separated HTTP or HTTPS origins without paths or credentials",
                );
            }
        });
}

function readPort(): number {
    const port = Number(readRequired("PORT"));

    if (!Number.isInteger(port) || port <= 1 || port >= 65_535) {
        throw new Error("PORT must be between 2 and 65534");
    }

    return port;
}

function readGatewayServiceToken(): string {
    const token = Bun.env.GATEWAY_SERVICE_TOKEN;

    if (!token?.trim()) {
        throw new Error("GATEWAY_SERVICE_TOKEN is required");
    }

    if (token.length < 32) {
        throw new Error(
            "GATEWAY_SERVICE_TOKEN must contain at least 32 characters",
        );
    }

    return token;
}

function readOptionalUpstashConfig(): {
    upstashRedisRestUrl?: string;
    upstashRedisRestToken?: string;
} {
    const rawUrl = Bun.env.UPSTASH_REDIS_REST_URL?.trim();
    const rawToken = Bun.env.UPSTASH_REDIS_REST_TOKEN?.trim();

    if (!rawUrl && !rawToken) {
        return {};
    }
    if (!rawUrl || !rawToken) {
        throw new Error(
            "Both UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN must be set together",
        );
    }

    return {
        upstashRedisRestUrl: readHttpUrl("UPSTASH_REDIS_REST_URL"),
        upstashRedisRestToken: rawToken,
    };
}

export function loadEnv(): GatewayConfig {
    return {
        port: readPort(),
        springBaseUrl: readHttpUrl("SPRING_BASE_URL"),
        gatewayServiceToken: readGatewayServiceToken(),
        frontendOrigins: readFrontendOrigins(),
        socketIoPath: readRequired("SOCKET_IO_PATH"),
        jwtIssuer: readRequired("JWT_ISSUER"),
        jwtAudience: readRequired("JWT_AUDIENCE"),
        jwtJwksUrl: readHttpUrl("JWT_JWKS_URL"),
        chatRateLimitMaxMessages: 5,
        chatRateLimitWindowMs: 10_000,
        ...readOptionalUpstashConfig(),
    };
}
