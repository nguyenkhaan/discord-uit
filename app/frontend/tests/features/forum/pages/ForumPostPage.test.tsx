import assert from 'node:assert/strict';
import { it } from 'node:test';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { forumKeys } from '@/features/forum/forum.keys';
import ForumPostPage from '@/features/forum/pages/ForumPostPage';
function render(mine: boolean) {
    const client = new QueryClient();
    client.setQueryData(forumKeys.detail('abc'), {
        id: 'abc',
        title: 'Bài viết kiểm thử',
        content: JSON.stringify({
            type: 'doc',
            content: [
                {
                    type: 'paragraph',
                    content: [{ type: 'text', text: 'Nội dung bài' }],
                },
            ],
        }),
        mine,
        status: 'APPROVED',
        authorName: 'Minh',
        topics: ['react'],
    });
    client.setQueryData(forumKeys.comments('abc'), {
        comments: [],
        visibleCount: 0,
    });
    return renderToStaticMarkup(
        <QueryClientProvider client={client}>
            <MemoryRouter initialEntries={['/forum/abc']}>
                <Routes>
                    <Route path="/forum/:postId" element={<ForumPostPage />} />
                </Routes>
            </MemoryRouter>
        </QueryClientProvider>
    );
}
it('shows post, accessible comment and author actions only for owner', () => {
    const owner = render(true),
        visitor = render(false);
    assert.match(owner, /Bài viết kiểm thử/);
    assert.match(owner, /<label[^>]*for=/);
    assert.match(owner, /href="\/forum\/abc\/edit"/);
    assert.doesNotMatch(visitor, /href="\/forum\/abc\/edit"/);
    assert.match(owner, /max-w-\[1440px\]/);
});
