import assert from 'node:assert/strict';
import { test } from 'node:test';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthContext, type AuthContextValue } from '@/context/auth-context';
import { forumKeys } from '@/features/forum/forum.keys';
import ForumPostEditorPage from '@/features/forum/pages/ForumPostEditorPage';

const auth: AuthContextValue = {
    user: null,
    isAuthenticated: false,
    isInitializing: false,
    isLoggingIn: false,
    login: async () => {},
    logout: async () => {},
    logoutAll: async () => {},
    refreshUser: async () => {},
};

function render(edit = false) {
    const client = new QueryClient();
    if (edit)
        client.setQueryData(forumKeys.detail('abc'), {
            id: 'abc',
            title: 'Tiêu đề đã lưu',
            mine: true,
            status: 'APPROVED',
            content: JSON.stringify({ type: 'doc', content: [] }),
            topics: ['react'],
            anonymous: true,
        });
    return renderToStaticMarkup(
        <AuthContext.Provider value={auth}>
            <QueryClientProvider client={client}>
                <MemoryRouter
                    initialEntries={[edit ? '/forum/abc/edit' : '/forum/new']}
                >
                    <Routes>
                        <Route
                            path="/forum/new"
                            element={<ForumPostEditorPage />}
                        />
                        <Route
                            path="/forum/:postId/edit"
                            element={<ForumPostEditorPage />}
                        />
                    </Routes>
                </MemoryRouter>
            </QueryClientProvider>
        </AuthContext.Provider>
    );
}

test('create form offers publishing, image upload, topics and anonymous switch', () => {
    const html = render();
    assert.match(html, /Gửi duyệt/);
    assert.match(html, /Thêm ảnh bìa/);
    assert.match(html, /aria-label="Chọn ảnh bìa"/);
    assert.match(html, /Thêm chủ đề…/);
    assert.match(html, /role="switch"/);
    assert.match(html, /max-w-\[1440px\]/);
    assert.match(html, /Nháp tự động lưu trên thiết bị này/);
    assert.doesNotMatch(html, /Chưa hỗ trợ lưu nháp/);
});

test('edit form prefills the title and locks anonymity', () => {
    const html = render(true);
    assert.match(html, /value="Tiêu đề đã lưu"/);
    assert.match(html, /role="switch"[^>]*disabled|disabled[^>]*role="switch"/);
});
