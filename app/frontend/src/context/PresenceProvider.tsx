import { useQueryClient } from '@tanstack/react-query';
import { useEffect, type ReactNode } from 'react';

import { getRealtimeSocket } from '@/api/socket';
import { useAuth } from '@/context/useAuth';
import { dashboardKeys } from '@/features/dashboard/dashboard.keys';
import { serverKeys } from '@/features/server/server.keys';
import type { ServerMemberResponse } from '@/features/server/server.type';

interface PresenceChangedEvent {
    userId: string;
    online: boolean;
}

const PRESENCE_CHANGED_EVENT = 'presence:changed';

/**
 * Maintains the shared Socket.IO connection for the entire authenticated session
 * (covering AppShell, CallRoomPage, InviteJoinPage, and AdminLayout) and keeps
 * cached presence state in sync with `presence:changed` events from the gateway.
 */
export function PresenceProvider({ children }: { children: ReactNode }) {
    const { isAuthenticated } = useAuth();
    const queryClient = useQueryClient();

    useEffect(() => {
        const socket = getRealtimeSocket();

        if (!isAuthenticated) {
            if (socket.connected) {
                socket.disconnect();
            }
            return;
        }

        function handlePresenceChanged(event: PresenceChangedEvent) {
            if (!event?.userId || typeof event.online !== 'boolean') return;

            queryClient.setQueriesData<ServerMemberResponse[]>(
                {
                    predicate: (query) => {
                        const key = query.queryKey;
                        return (
                            Array.isArray(key) &&
                            key[0] === 'servers' &&
                            key[1] === 'detail' &&
                            key[3] === 'members'
                        );
                    },
                },
                (current) => {
                    if (!current) return current;
                    let changed = false;
                    const next = current.map((member) => {
                        if (
                            member.userId === event.userId &&
                            Boolean(member.online) !== event.online
                        ) {
                            changed = true;
                            return { ...member, online: event.online };
                        }
                        return member;
                    });
                    return changed ? next : current;
                }
            );

            void queryClient.invalidateQueries({
                queryKey: dashboardKeys.overview(),
            });
            void queryClient.invalidateQueries({
                queryKey: serverKeys.details(),
            });
        }

        socket.on(PRESENCE_CHANGED_EVENT, handlePresenceChanged);
        if (!socket.connected) {
            socket.connect();
        }

        return () => {
            socket.off(PRESENCE_CHANGED_EVENT, handlePresenceChanged);
        };
    }, [isAuthenticated, queryClient]);

    return children;
}
