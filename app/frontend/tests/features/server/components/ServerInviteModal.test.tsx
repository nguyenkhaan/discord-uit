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
