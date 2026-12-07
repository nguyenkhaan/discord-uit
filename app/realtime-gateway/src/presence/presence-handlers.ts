import type { Server, Socket } from "socket.io";

import type { BackendClient } from "../backend/backend-client";
import type { PresenceStore } from "./presence-store";

type PresenceBackendClient = Pick<BackendClient, "listMyServerIds">;

export function presenceServerRoomName(serverId: string): string {
    return `presence:server:${serverId}`;
}

export class PresenceBroadcaster {
    private readonly serverIdsByUser = new Map<string, Set<string>>();
    private readonly io: Server;

    constructor(io: Server) {
        this.io = io;
    }

    setUserServers(userId: string, serverIds: string[]): void {
        if (serverIds.length === 0) {
            return;
        }
        let known = this.serverIdsByUser.get(userId);
        if (!known) {
            known = new Set<string>();
            this.serverIdsByUser.set(userId, known);
        }
        for (const serverId of serverIds) {
            known.add(serverId);
        }
    }

    emitStatusChange(userId: string, online: boolean): void {
        const serverIds = this.serverIdsByUser.get(userId);
        if (!serverIds || serverIds.size === 0) {
            return;
        }
        const payload = { userId, online };
        for (const serverId of serverIds) {
            this.io
                .to(presenceServerRoomName(serverId))
                .emit("presence:changed", payload);
        }
        if (!online) {
            this.serverIdsByUser.delete(userId);
        }
    }
}

export function registerPresenceHandlers(
    socket: Socket,
    backendClient: PresenceBackendClient,
    presenceStore: PresenceStore,
    broadcaster: PresenceBroadcaster,
): void {
    const auth = socket.data.auth as
        | { userId: string; accessToken: string }
        | undefined;
    if (!auth?.userId || !auth?.accessToken) {
        return;
    }

    const { userId, accessToken } = auth;
    let disconnected = false;

    socket.once("disconnect", () => {
        disconnected = true;
        presenceStore.disconnect(userId, socket.id);
    });

    void (async () => {
        let serverIds: string[] = [];
        try {
            serverIds = await backendClient.listMyServerIds(accessToken);
        } catch (error) {
            console.warn(
                `[presence] Could not fetch servers for user ${userId}:`,
                error instanceof Error ? error.message : String(error),
            );
        }

        if (disconnected) {
            return;
        }

        broadcaster.setUserServers(userId, serverIds);
        for (const serverId of serverIds) {
            await socket.join(presenceServerRoomName(serverId));
        }
        if (disconnected) {
            return;
        }

        presenceStore.connect(userId, socket.id);
    })();
}
