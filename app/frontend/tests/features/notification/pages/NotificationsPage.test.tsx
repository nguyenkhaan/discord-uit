import assert from 'node:assert/strict';
import { test } from 'node:test';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import NotificationsPage from '@/features/notification/pages/NotificationsPage';
import { notificationKeys } from '@/features/notification/notification.hooks';
import { serverKeys } from '@/features/server/server.keys';

function render(notifications: object[] = [], tab = 'all') {
    const client = new QueryClient();
    client.setQueryData(notificationKeys.list({ page: 0, size: 20 }), {
        notifications,
        totalPages: 1,
    });
    client.setQueryData(notificationKeys.unreadCount(), { unreadCount: 3 });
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
test('shows five tabs and unread count, with invitations', () => {
    const html = render([
        {
            id: '1',
            kind: 'SERVER_INVITATION',
            content: 'Lời mời nhóm',
            relatedEntityId: 'invite',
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
    ])
        assert.ok(html.includes(label), label);
    assert.match(html, /Thông báo chưa đọc/);
});
test('filters notifications by selected tab and shows empty state', () => {
    const html = render(
        [{ id: '1', kind: 'ADMIN_MESSAGE', content: 'Tin quản trị' }],
        'forum'
    );
    assert.doesNotMatch(html, /Tin quản trị/);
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
