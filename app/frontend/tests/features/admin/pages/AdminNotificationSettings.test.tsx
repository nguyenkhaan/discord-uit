import assert from 'node:assert/strict';
import { it } from 'node:test';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { AdminNotificationForm } from '@/features/admin/components/AdminNotificationForm';
import AdminSettingsPage from '@/features/admin/pages/AdminSettingsPage';

it('labels single-user notification fields with searchable recipient picker and shows the preview', () => {
    const html = renderToStaticMarkup(<QueryClientProvider client={new QueryClient()}><AdminNotificationForm /></QueryClientProvider>);
    for (const id of ['recipient-user-id', 'notification-content']) {
        assert.match(html, new RegExp(`<label[^>]*for="${id}"`));
    }
    assert.match(html, /Tìm người nhận theo tên hoặc email…/);
    assert.doesNotMatch(html, /UUID của người nhận/);
    assert.doesNotMatch(html, /notification-title/);
    assert.doesNotMatch(html, /Loại tài khoản/);
    assert.doesNotMatch(html, /Theo nhóm/);
    assert.match(html, /Sẽ gửi tới 1 người dùng/);
    assert.match(html, /Xem trước/);
});

it('shows the settings empty state and a link to overview', () => {
    const html = renderToStaticMarkup(<MemoryRouter><AdminSettingsPage /></MemoryRouter>);
    assert.match(html, /Chưa có cài đặt nào/);
    assert.match(html, /href="\/admin"[^>]*>Về Tổng quan/);
});
