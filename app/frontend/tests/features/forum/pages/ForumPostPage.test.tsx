import assert from 'node:assert/strict';
import { it } from 'node:test';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthContext, type AuthContextValue } from '@/context/auth-context';
import { forumKeys } from '@/features/forum/forum.keys';
import ForumPostPage from '@/features/forum/pages/ForumPostPage';
const auth: AuthContextValue = {
    user: null,
    isAuthenticated: true,
    isInitializing: false,
    isLoggingIn: false,
    login: async () => undefined,
    logout: async () => undefined,
    logoutAll: async () => undefined,
    refreshUser: async () => undefined,
};

function render(mine: boolean, coverImageUrl?: string, position?: string) {
    const client = new QueryClient();
    client.setQueryData(forumKeys.detail('abc'), {
        id: 'abc',
        title: 'Bài viết kiểm thử',
        content: JSON.stringify({
            type: 'doc',
            attrs: position ? { coverPosition: position } : undefined,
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
        coverImageUrl,
    });
    client.setQueryData(forumKeys.comments('abc'), {
        comments: [],
        visibleCount: 0,
    });
    return renderToStaticMarkup(
        <AuthContext.Provider value={auth}>
            <QueryClientProvider client={client}>
                <MemoryRouter initialEntries={['/forum/abc']}>
                    <Routes>
                        <Route
                            path="/forum/:postId"
                            element={<ForumPostPage />}
                        />
                    </Routes>
                </MemoryRouter>
            </QueryClientProvider>
        </AuthContext.Provider>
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
    assert.match(owner, /Cùng chủ đề/);
    assert.doesNotMatch(owner, /Ảnh bìa bài viết/);
});

it('shows the cover at the editor height and keeps its saved position', () => {
    const html = render(false, 'https://signed.example/cover', 'bottom');
    assert.match(html, /h-\[300px\]/);
    assert.match(html, /object-bottom/);
    assert.doesNotMatch(html, /Vị trí ảnh bìa/);
});
