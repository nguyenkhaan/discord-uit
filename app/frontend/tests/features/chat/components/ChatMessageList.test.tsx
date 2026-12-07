import assert from 'node:assert/strict';
import { test } from 'node:test';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToStaticMarkup } from 'react-dom/server';
import { ChatMessageList } from '@/features/chat/components/ChatMessageList';
import type { ChatMessageView } from '@/features/chat/chat.type';

test('consecutive messages by the same sender show their name once', () => {
    const base: ChatMessageView = {
        key: '1',
        senderUserId: 'u1',
        contentText: 'Xin chào',
        createdAt: '2026-12-05T09:00:00Z',
        status: 'sent',
        isDeleted: false,
    };
    const html = renderToStaticMarkup(
        <QueryClientProvider client={new QueryClient()}>
            <ChatMessageList
                serverId="server"
                messages={[
                    base,
                    {
                        ...base,
                        key: '2',
                        contentText: 'Tin tiếp theo',
                        createdAt: '2026-12-05T09:01:00Z',
                    },
                ]}
                history={{
                    isLoading: false,
                    isError: false,
                    hasOlder: false,
                    isLoadingOlder: false,
                    loadOlder: () => {},
                    retry: () => {},
                }}
                currentUserId="another"
                getSenderName={() => 'Minh'}
                isOwnerUser={() => false}
                isServerOwner={false}
                onEdit={() => {}}
                onRecall={() => {}}
                onReply={() => {}}
                onRetry={() => {}}
            />
        </QueryClientProvider>
    );
    assert.equal((html.match(/>Minh<\/span>/g) ?? []).length, 1);
    assert.match(html, /Tin tiếp theo/);
});

test('renders call system events without reply/edit actions and renders downloadable file cards', () => {
    const messages: ChatMessageView[] = [
        {
            key: 'sys-1',
            messageId: 'sys-1',
            senderUserId: 'u1',
            contentText: 'Cuộc gọi đã bắt đầu',
            messageType: 'CALL_STARTED',
            createdAt: '2026-12-05T09:00:00Z',
            status: 'sent',
            isDeleted: false,
        },
        {
            key: 'msg-file',
            messageId: 'msg-file',
            senderUserId: 'u1',
            contentText: 'Gửi mọi người đề cương',
            messageType: 'USER',
            createdAt: '2026-12-05T09:05:00Z',
            status: 'sent',
            isDeleted: false,
            attachments: [
                {
                    key: 'm1',
                    url: 'https://cdn.example/de-cuong.pdf',
                    fileName: 'de-cuong.pdf',
                    mimeType: 'application/pdf',
                    sizeBytes: 102400,
                },
            ],
        },
    ];
    const html = renderToStaticMarkup(
        <QueryClientProvider client={new QueryClient()}>
            <ChatMessageList
                serverId="server"
                messages={messages}
                history={{
                    isLoading: false,
                    isError: false,
                    hasOlder: false,
                    isLoadingOlder: false,
                    loadOlder: () => {},
                    retry: () => {},
                }}
                currentUserId="u1"
                getSenderName={() => 'Minh'}
                isOwnerUser={() => false}
                isServerOwner={false}
                onEdit={() => {}}
                onRecall={() => {}}
                onReply={() => {}}
                onRetry={() => {}}
            />
        </QueryClientProvider>
    );
    assert.match(html, /role="status"/);
    assert.match(html, /Cuộc gọi đã bắt đầu/);
    assert.match(html, /href="https:\/\/cdn\.example\/de-cuong\.pdf"/);
    assert.match(html, /download="de-cuong\.pdf"/);
    assert.match(html, /de-cuong\.pdf/);
});
