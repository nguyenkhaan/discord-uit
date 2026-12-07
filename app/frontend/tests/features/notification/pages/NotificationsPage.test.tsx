import assert from 'node:assert/strict';
import { test } from 'node:test';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import NotificationsPage from '@/features/notification/pages/NotificationsPage';
import { notificationKeys } from '@/features/notification/notification.hooks';
import { serverKeys } from '@/features/server/server.keys';

function render(notifications: object[] = [], tab = 'all', unreadCount = 3) {
    const client = new QueryClient();
    client.setQueryData(notificationKeys.list({ page: 0, size: 20, tab }), {
        notifications,
        totalPages: 1,
    });
    client.setQueryData(notificationKeys.unreadCount(), { unreadCount });
    client.setQueryData(serverKeys.myInvites(), [
        { inviteId: 'invite', status: 'PENDING' },
    ]);
    return renderToStaticMarkup(
        <QueryClientProvider client={client}>
            <MemoryRouter initialEntries={[`/notifications?tab=${tab}`]}>
                <NotificationsPage />
            </MemoryRouter>
        </QueryClientProvider>
    );
}
test('shows five tabs, enabled mark-all-read, actor metadata and real thumbnails', () => {
    const html = render([
        {
            id: '1',
            kind: 'SERVER_INVITATION',
            actorName: 'Nguyễn Minh',
            actorAvatarUrl: 'https://cdn.example/minh.png',
            thumbnailUrl: 'https://cdn.example/server.png',
            content: 'Lời mời nhóm',
            relatedEntityId: 'invite',
        },
        {
            id: '2',
            kind: 'DOCUMENT_REJECTED',
            actorName: 'Hệ thống',
            content: 'Tài liệu bị từ chối',
            relatedEntityId: 'sub-99',
        },
    ]);
    assert.equal((html.match(/role="tab"/g) ?? []).length, 5);
    for (const label of [
        'Tất cả',
        'Chưa đọc · 3',
        'Lời mời',
        'Duyệt nội dung',
        'Diễn đàn',
        'Chấp nhận',
        'Từ chối',
        'Nguyễn Minh',
    ])
        assert.ok(html.includes(label), label);
    assert.match(html, /Thông báo chưa đọc/);
    assert.match(html, /src="https:\/\/cdn\.example\/minh\.png"/);
    assert.match(html, /src="https:\/\/cdn\.example\/server\.png"/);
    assert.match(
        html,
        /href="\/settings\?tab=documents&amp;submissionId=sub-99"/
    );
    assert.doesNotMatch(html, /Chưa hỗ trợ đánh dấu tất cả đã đọc/);
});
test('queries server by selected tab and shows empty state when server returns none', () => {
    const html = render([], 'forum');
    assert.match(html, /Chưa có thông báo/);
});

test('distinguishes read and unread notifications', () => {
    const html = render([
        { id: 'a', kind: 'ADMIN_MESSAGE', content: 'Mới' },
        {
            id: 'b',
            kind: 'ADMIN_MESSAGE',
            content: 'Cũ',
            readAt: '2026-12-05T09:00:00Z',
        },
    ]);
    assert.match(html, /aria-label="Thông báo chưa đọc"/);
    assert.match(html, /aria-label="Thông báo đã đọc"/);
});
