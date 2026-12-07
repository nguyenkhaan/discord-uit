import { afterEach, describe, expect, it } from "bun:test";

import {
    PresenceStore,
    presenceKeyOf,
} from "../src/presence/presence-store";
import type { PresenceRedisClient } from "../src/presence/upstash-redis-client";

class FakePresenceRedis implements PresenceRedisClient {
    readonly calls: Array<{
        op: "set" | "del";
        key: string;
        ttlSeconds?: number;
    }> = [];

    async setOnline(key: string, ttlSeconds: number): Promise<void> {
        this.calls.push({ op: "set", key, ttlSeconds });
    }

    async clearOnline(key: string): Promise<void> {
        this.calls.push({ op: "del", key });
    }
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

describe("PresenceStore", () => {
    let store: PresenceStore | null = null;

    afterEach(() => {
        store?.dispose();
        store = null;
    });

    it("transitions 0->1 online once, keeps multi-tab 2->1 online, and goes offline after grace period", async () => {
        const redis = new FakePresenceRedis();
        const events: Array<{ userId: string; online: boolean }> = [];
        store = new PresenceStore(redis, {
            ttlSeconds: 60,
            heartbeatIntervalMs: 500,
            gracePeriodMs: 40,
            onStatusChange: (userId, online) => events.push({ userId, online }),
        });

        store.connect("u1", "s1");
        store.connect("u1", "s2");

        expect(store.isOnline("u1")).toBe(true);
        expect(events).toEqual([{ userId: "u1", online: true }]);
        expect(redis.calls).toEqual([
            { op: "set", key: presenceKeyOf("u1"), ttlSeconds: 60 },
        ]);

        // Closing one tab leaves the second tab online
        store.disconnect("u1", "s1");
        await wait(60);
        expect(store.isOnline("u1")).toBe(true);
        expect(events).toEqual([{ userId: "u1", online: true }]);

        // Closing last tab waits grace period before clearing Redis & emitting offline
        store.disconnect("u1", "s2");
        expect(store.isOnline("u1")).toBe(true);
        expect(events).toEqual([{ userId: "u1", online: true }]);

        await wait(65);
        expect(store.isOnline("u1")).toBe(false);
        expect(events).toEqual([
            { userId: "u1", online: true },
            { userId: "u1", online: false },
        ]);
        expect(redis.calls.at(-1)).toEqual({
            op: "del",
            key: presenceKeyOf("u1"),
        });
    });

    it("does not flicker offline when user reconnects within the grace period", async () => {
        const redis = new FakePresenceRedis();
        const events: Array<{ userId: string; online: boolean }> = [];
        store = new PresenceStore(redis, {
            ttlSeconds: 60,
            heartbeatIntervalMs: 500,
            gracePeriodMs: 60,
            onStatusChange: (userId, online) => events.push({ userId, online }),
        });

        store.connect("u1", "s1");
        store.disconnect("u1", "s1");
        await wait(20);
        store.connect("u1", "s2");
        await wait(70);

        expect(store.isOnline("u1")).toBe(true);
        expect(events).toEqual([{ userId: "u1", online: true }]);
        expect(redis.calls.filter((call) => call.op === "del")).toHaveLength(0);
    });

    it("refreshes Redis TTL periodically while connected", async () => {
        const redis = new FakePresenceRedis();
        store = new PresenceStore(redis, {
            ttlSeconds: 60,
            heartbeatIntervalMs: 25,
            gracePeriodMs: 50,
        });

        store.connect("u1", "s1");
        await wait(70);

        const sets = redis.calls.filter((call) => call.op === "set");
        expect(sets.length).toBeGreaterThanOrEqual(2);
    });
});
