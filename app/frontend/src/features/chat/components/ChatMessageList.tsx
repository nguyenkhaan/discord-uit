import { LoaderCircle, MessagesSquare } from 'lucide-react';
import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';

import { Button } from '@/components/common/Button';
import { Skeleton } from '@/components/common/Skeleton';
import { ChatDayDivider } from '@/features/chat/components/ChatDayDivider';
import { ChatMessageItem } from '@/features/chat/components/ChatMessageItem';
import type { ServerChat } from '@/features/chat/chat.hooks';
import type { ChatMessageView } from '@/features/chat/chat.type';
import {
    buildChatTimeline,
    getMessageActions,
} from '@/features/chat/chat.utils';

/** Khoảng cách tới đáy để tự cuộn */
const STICK_TO_BOTTOM_PX = 120;

interface ChatMessageListProps {
    serverId: string;
    messages: ChatMessageView[];
    history: ServerChat['history'];
    currentUserId?: string;
    getSenderName: (userId: string) => string;
    getSenderAvatar?: (userId: string) => string | null | undefined;
    onRetry: (clientRequestId: string) => void;
    onReply: (message: ChatMessageView) => void;
    isServerOwner: boolean;
    isOwnerUser: (userId: string) => boolean;
    onEdit: (message: ChatMessageView) => void;
    onRecall: (message: ChatMessageView) => void;
}

export function ChatMessageList({
    serverId,
    messages,
    history,
    currentUserId,
    getSenderName,
    getSenderAvatar,
    onRetry,
    onReply,
    isServerOwner,
    isOwnerUser,
    onEdit,
    onRecall,
}: ChatMessageListProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const contentRef = useRef<HTMLDivElement>(null);
    const topSentinelRef = useRef<HTMLDivElement>(null);
    const isNearBottomRef = useRef(true);
    const firstKeyRef = useRef<string | undefined>(undefined);
    const scrollHeightRef = useRef(0);
    const timeline = useMemo(() => buildChatTimeline(messages), [messages]);
    const firstKey = messages[0]?.key;
    const lastMessage = messages.at(-1);
    const { hasOlder, isLoadingOlder, loadOlder } = history;

    function handleScroll() {
        const element = containerRef.current;
        if (!element) return;
        isNearBottomRef.current =
            element.scrollHeight - element.scrollTop - element.clientHeight <
            STICK_TO_BOTTOM_PX;
    }

    // Giữ vị trí cuộn khi tải tin cũ
    useLayoutEffect(() => {
        const element = containerRef.current;
        if (!element) return;
        const isPrepend =
            firstKeyRef.current !== undefined &&
            firstKeyRef.current !== firstKey;
        if (isPrepend && !isNearBottomRef.current) {
            element.scrollTop += element.scrollHeight - scrollHeightRef.current;
        }
        firstKeyRef.current = firstKey;
        scrollHeightRef.current = element.scrollHeight;
    }, [firstKey, messages]);

    // Tự cuộn xuống khi có tin mới
    useLayoutEffect(() => {
        const element = containerRef.current;
        if (!element || !lastMessage) return;
        const isOwnNewMessage =
            lastMessage.senderUserId === currentUserId &&
            lastMessage.status === 'sending';
        if (isNearBottomRef.current || isOwnNewMessage) {
            element.scrollTop = element.scrollHeight;
            scrollHeightRef.current = element.scrollHeight;
        }
    }, [lastMessage, currentUserId]);

    // Nội dung cao lên (reaction, ảnh tải xong...) khi đang ở đáy thì bám đáy
    const hasMessages = messages.length > 0;
    useEffect(() => {
        const container = containerRef.current;
        const content = contentRef.current;
        if (!container || !content || typeof ResizeObserver === 'undefined') {
            return;
        }
        const observer = new ResizeObserver(() => {
            if (isNearBottomRef.current) {
                container.scrollTop = container.scrollHeight;
                scrollHeightRef.current = container.scrollHeight;
            }
        });
        observer.observe(content);
        return () => observer.disconnect();
    }, [history.isLoading, hasMessages]);

    // Cuộn lên đầu thì tải tin cũ
    useEffect(() => {
        const root = containerRef.current;
        const sentinel = topSentinelRef.current;
        if (!root || !sentinel || !hasOlder) return;
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry?.isIntersecting) loadOlder();
            },
            { root, rootMargin: '200px 0px 0px 0px' }
        );
        observer.observe(sentinel);
        return () => observer.disconnect();
    }, [hasOlder, loadOlder]);

    if (history.isLoading) {
        return (
            <div
                aria-busy="true"
                aria-label="Đang tải tin nhắn"
                className="flex min-h-0 flex-1 flex-col justify-end gap-4 px-6 py-4"
            >
                {[0, 1, 2].map((key) => (
                    <div className="flex gap-3" key={key}>
                        <Skeleton className="size-9 rounded-full" />
                        <div className="flex flex-1 flex-col gap-2">
                            <Skeleton className="h-3 w-32" />
                            <Skeleton className="h-3 w-3/4" />
                        </div>
                    </div>
                ))}
            </div>
        );
    }

    return (
        <div
            aria-label="Tin nhắn"
            aria-live="polite"
            className="min-h-0 flex-1 overflow-y-auto py-2"
            onScroll={handleScroll}
            ref={containerRef}
            role="log"
        >
            {history.isError && (
                <div className="mx-6 mb-3 flex items-center justify-between gap-3 rounded-lg bg-neg-bg px-3 py-2.5 text-label text-neg">
                    <span>Không tải được tin nhắn cũ.</span>
                    <Button onClick={history.retry} size="md" variant="ghost">
                        Thử lại
                    </Button>
                </div>
            )}

            {hasOlder && (
                <div className="flex justify-center py-2" ref={topSentinelRef}>
                    <Button
                        disabled={isLoadingOlder}
                        onClick={loadOlder}
                        size="md"
                        variant="ghost"
                    >
                        {isLoadingOlder && (
                            <LoaderCircle
                                aria-hidden="true"
                                className="size-4 animate-spin"
                            />
                        )}
                        {isLoadingOlder ? 'Đang tải...' : 'Tải tin nhắn cũ hơn'}
                    </Button>
                </div>
            )}

            {!hasOlder && messages.length > 0 && !history.isError && (
                <p className="py-3 text-center text-caption text-muted">
                    Đây là đầu cuộc trò chuyện.
                </p>
            )}

            {messages.length === 0 && !history.isError ? (
                <div className="flex h-full flex-col items-center justify-center px-6 text-center">
                    <span className="grid size-14 place-items-center rounded-2xl bg-accent-soft text-accent-ink">
                        <MessagesSquare aria-hidden="true" className="size-7" />
                    </span>
                    <p className="mt-3 font-semibold text-strong">
                        Chưa có tin nhắn nào
                    </p>
                    <p className="mt-1 max-w-sm text-label text-muted">
                        Gửi lời chào để bắt đầu cuộc trò chuyện với mọi người
                        trong server.
                    </p>
                </div>
            ) : (
                <div ref={contentRef}>
                    {timeline.map((item) =>
                        item.kind === 'day' ? (
                            <ChatDayDivider key={item.key} label={item.label} />
                        ) : (
                            <ChatMessageItem
                                isGroupStart={item.isGroupStart}
                                isOwn={item.message.senderUserId === currentUserId}
                                key={item.key}
                                message={item.message}
                                onReply={onReply}
                                onRetry={onRetry}
                                replySenderName={
                                    item.message.replyTo &&
                                    getSenderName(item.message.replyTo.senderUserId)
                                }
                                senderAvatarUrl={getSenderAvatar?.(
                                    item.message.senderUserId
                                )}
                                senderName={getSenderName(
                                    item.message.senderUserId
                                )}
                                serverId={serverId}
                                actions={getMessageActions(item.message, {
                                    isOwn:
                                        item.message.senderUserId === currentUserId,
                                    isServerOwner,
                                    isSenderOwner: isOwnerUser(
                                        item.message.senderUserId
                                    ),
                                })}
                                onEdit={onEdit}
                                onRecall={onRecall}
                            />
                        )
                    )}
                </div>
            )}
        </div>
    );
}
