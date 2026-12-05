import assert from 'node:assert/strict';
import { test } from 'node:test';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToStaticMarkup } from 'react-dom/server';
import { ModalPanel } from '@/components/common/Modal';
import { ServerInviteTabs } from '@/features/server/components/ServerInviteModal';

test('invite dialog has direct and link invitation tabs', () => {
    const html = renderToStaticMarkup(
        <QueryClientProvider client={new QueryClient()}>
            <ModalPanel title="Mời vào server">
                <ServerInviteTabs serverId="123" />
            </ModalPanel>
        </QueryClientProvider>
    );
    assert.match(html, /role="dialog"/);
    assert.equal((html.match(/role="tab"/g) ?? []).length, 2);
    assert.match(html, /Mời trực tiếp/);
    assert.match(html, /Link mời/);
});

test('custom modal header keeps the dialog labelled and shows a floating close button', () => {
    const html = renderToStaticMarkup(
        <ModalPanel
            title="Mời vào server"
            onClose={() => {}}
            renderHeader={(titleId) => <h2 id={titleId}>Mời vào Nhóm 7</h2>}
            bodyClassName="p-0"
        >
            nội dung
        </ModalPanel>
    );
    const labelledBy = html.match(/aria-labelledby="([^"]+)"/)?.[1];
    assert.ok(labelledBy);
    assert.match(
        html,
        new RegExp(`<h2 id="${labelledBy}">Mời vào Nhóm 7</h2>`)
    );
    assert.match(html, /aria-label="Đóng"/);
    assert.doesNotMatch(html, /<header/);
});

test('direct invite tab searches by email and summarises the active invite link', () => {
    const html = renderToStaticMarkup(
        <QueryClientProvider client={new QueryClient()}>
            <ServerInviteTabs serverId="123" />
        </QueryClientProvider>
    );
    assert.match(html, /placeholder="Tìm theo email tài khoản…"/);
    assert.match(html, /Chưa có link mời đang hoạt động/);
    assert.match(html, /aria-label="Mở tab link mời"/);
});
