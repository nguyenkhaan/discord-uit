export interface PresenceRedisClient {
    setOnline(key: string, ttlSeconds: number): Promise<void>;
    clearOnline(key: string): Promise<void>;
}

const DEFAULT_TIMEOUT_MS = 2500;

export class UpstashRedisClient implements PresenceRedisClient {
    private readonly restUrl: string;
    private readonly restToken: string;
    private readonly timeoutMs: number;

    constructor(
        restUrl: string,
        restToken: string,
        timeoutMs: number = DEFAULT_TIMEOUT_MS,
    ) {
        this.restUrl = restUrl.replace(/\/+$/, "");
        this.restToken = restToken;
        this.timeoutMs = timeoutMs;
    }

    async setOnline(key: string, ttlSeconds: number): Promise<void> {
        await this.execute(["SET", key, "1", "EX", ttlSeconds]);
    }

    async clearOnline(key: string): Promise<void> {
        await this.execute(["DEL", key]);
    }

    private async execute(command: Array<string | number>): Promise<void> {
        try {
            const response = await fetch(this.restUrl, {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${this.restToken}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(command),
                signal: AbortSignal.timeout(this.timeoutMs),
            });
            if (!response.ok) {
                console.warn(
                    `[presence] Upstash command ${command[0]} failed with HTTP ${response.status}`,
                );
            }
        } catch (error) {
            console.warn(
                `[presence] Upstash command ${command[0]} failed:`,
                error instanceof Error ? error.message : String(error),
            );
        }
    }
}

export class NoopPresenceRedisClient implements PresenceRedisClient {
    async setOnline(): Promise<void> {}
    async clearOnline(): Promise<void> {}
}
