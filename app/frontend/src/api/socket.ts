import { io, type Socket } from 'socket.io-client';

import { publicClient } from '@/api/client';
import type { components } from '@/contract/api-contract';

const DEFAULT_REALTIME_URL = 'http://localhost:4001';

/** Path Socket.IO của gateway */
export const REALTIME_SOCKET_PATH = '/api/realtime/socket.io';

const realtimeUrl = String(
    import.meta.env.VITE_REALTIME_URL ?? DEFAULT_REALTIME_URL
).replace(/\/+$/, '');

let realtimeSocket: Socket | null = null;

/** Lấy kết nối Socket.IO dùng chung. */
export function getRealtimeSocket(): Socket {
    realtimeSocket ??= io(realtimeUrl, {
        path: REALTIME_SOCKET_PATH,
        withCredentials: true,
        // Backend cookies are host-only and cannot be sent to a separate gateway host.
        auth: async (callback) => {
            try {
                const { data } = await publicClient.post<
                    components['schemas']['LoginResponse']
                >('/auth/refresh');
                callback({ accessToken: data.accessToken });
            } catch {
                callback({});
            }
        },
        autoConnect: false,
    });
    return realtimeSocket;
}
