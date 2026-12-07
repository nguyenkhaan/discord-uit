import type { PresenceRedisClient } from "./upstash-redis-client";

export const PRESENCE_KEY_PREFIX = "presence:user:";

export function presenceKeyOf(userId: string): string {
    return `${PRESENCE_KEY_PREFIX}${userId}`;
}

export type PresenceStatusChangeHandler = (
    userId: string,
    online: boolean,
) => void;

export type PresenceStoreOptions = {
    ttlSeconds?: number;
    heartbeatIntervalMs?: number;
    gracePeriodMs?: number;
    onStatusChange?: PresenceStatusChangeHandler;
};

/**
 * Tracks active Socket.IO connections per user, keeps presence keys alive in
 * Upstash Redis via periodic TTL refresh, and debounces disconnects with a short
 * grace period to avoid offline/online flicker during page reloads.
 */
export class PresenceStore {
    private readonly redis: PresenceRedisClient;
    private readonly ttlSeconds: number;
    private readonly heartbeatIntervalMs: number;
    private readonly gracePeriodMs: number;
    private readonly onStatusChange?: PresenceStatusChangeHandler;

    private readonly socketsByUser = new Map<string, Set<string>>();
    private readonly heartbeatTimers = new Map<
        string,
        ReturnType<typeof setInterval>
    >();
    private readonly offlineTimers = new Map<
        string,
        ReturnType<typeof setTimeout>
    >();

    constructor(
        redis: PresenceRedisClient,
        options: PresenceStoreOptions = {},
    ) {
        this.redis = redis;
        this.ttlSeconds = options.ttlSeconds ?? 60;
        this.heartbeatIntervalMs = options.heartbeatIntervalMs ?? 25_000;
        this.gracePeriodMs = options.gracePeriodMs ?? 8_000;
        this.onStatusChange = options.onStatusChange;
    }

    connect(userId: string, socketId: string): void {
        let sockets = this.socketsByUser.get(userId);
        const wasZeroSockets = !sockets || sockets.size === 0;
        if (!sockets) {
            sockets = new Set<string>();
            this.socketsByUser.set(userId, sockets);
        }
        sockets.add(socketId);

        const pendingOffline = this.offlineTimers.get(userId);
        if (pendingOffline !== undefined) {
            clearTimeout(pendingOffline);
            this.offlineTimers.delete(userId);
            void this.redis.setOnline(presenceKeyOf(userId), this.ttlSeconds);
            this.ensureHeartbeat(userId);
            return;
        }

        if (wasZeroSockets) {
            void this.redis.setOnline(presenceKeyOf(userId), this.ttlSeconds);
            this.ensureHeartbeat(userId);
            this.onStatusChange?.(userId, true);
        }
    }

    disconnect(userId: string, socketId: string): void {
        const sockets = this.socketsByUser.get(userId);
        if (!sockets) {
            return;
        }
        sockets.delete(socketId);
        if (sockets.size > 0) {
            return;
        }

        this.socketsByUser.delete(userId);
        this.clearHeartbeat(userId);

        const existingTimer = this.offlineTimers.get(userId);
        if (existingTimer !== undefined) {
            clearTimeout(existingTimer);
        }

        const timer = setTimeout(() => {
            this.offlineTimers.delete(userId);
            const current = this.socketsByUser.get(userId);
            if (current && current.size > 0) {
                return;
            }
            void this.redis.clearOnline(presenceKeyOf(userId));
            this.onStatusChange?.(userId, false);
        }, this.gracePeriodMs);

        this.offlineTimers.set(userId, timer);
    }

    isOnline(userId: string): boolean {
        const sockets = this.socketsByUser.get(userId);
        return (
            (sockets !== undefined && sockets.size > 0) ||
            this.offlineTimers.has(userId)
        );
    }

    dispose(): void {
        for (const timer of this.heartbeatTimers.values()) {
            clearInterval(timer);
        }
        for (const timer of this.offlineTimers.values()) {
            clearTimeout(timer);
        }
        this.heartbeatTimers.clear();
        this.offlineTimers.clear();
        this.socketsByUser.clear();
    }

    private ensureHeartbeat(userId: string): void {
        if (this.heartbeatTimers.has(userId)) {
            return;
        }
        const timer = setInterval(() => {
            const sockets = this.socketsByUser.get(userId);
            if (!sockets || sockets.size === 0) {
                this.clearHeartbeat(userId);
                return;
            }
            void this.redis.setOnline(presenceKeyOf(userId), this.ttlSeconds);
        }, this.heartbeatIntervalMs);
        this.heartbeatTimers.set(userId, timer);
    }

    private clearHeartbeat(userId: string): void {
        const timer = this.heartbeatTimers.get(userId);
        if (timer !== undefined) {
            clearInterval(timer);
            this.heartbeatTimers.delete(userId);
        }
    }
}
