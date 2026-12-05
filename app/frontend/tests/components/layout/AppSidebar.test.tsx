import assert from 'node:assert/strict';
import { it } from 'node:test';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { AppSidebar } from '@/components/layout/AppSidebar';
import { serverKeys } from '@/features/server/server.keys';
import { dashboardKeys } from '@/features/dashboard/dashboard.keys';
import { forumKeys } from '@/features/forum/forum.keys';
function render(servers: object[]) {
    const client = new QueryClient();
    client.setQueryData(serverKeys.list(), servers);
    client.setQueryData(dashboardKeys.overview(), { callingServerIds: ['a'] });
    client.setQueryData(forumKeys.popularTopics(), [
        { topic: 'c++', postCount: 1 },
    ]);
    return renderToStaticMarkup(
        <QueryClientProvider client={client}>
            <MemoryRouter initialEntries={['/documents']}>
                <AppSidebar onCreateServer={() => {}} />
            </MemoryRouter>
        </QueryClientProvider>
    );
}
it('shows live servers, truncates names and links topics safely', () => {
    const html = render([
        { id: 'a', name: 'D'.repeat(120) },
        { id: 'b', name: 'Khác' },
    ]);
    assert.match(html, /class="[^"]*truncate[^"]*"[^>]*>D{120}/);
    assert.equal((html.match(/>LIVE</g) ?? []).length, 1);
    assert.match(html, /href="\/forum\?topic=c%2B%2B"/);
    assert.match(html, /Chủ đề phổ biến/);
    assert.doesNotMatch(html, /Chủ đề theo dõi/);
    assert.match(html, /aria-current="page"/);
    assert.match(render([]), /Tạo server/);
});
