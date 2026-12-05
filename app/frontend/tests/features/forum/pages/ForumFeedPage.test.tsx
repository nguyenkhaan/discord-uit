import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';

import { forumKeys } from '@/features/forum/forum.keys';
import type {
    ForumPostFilter,
    ForumPostSummary,
} from '@/features/forum/forum.type';
import ForumFeedPage from '@/features/forum/pages/ForumFeedPage';

const POSTS: ForumPostSummary[] = [
    { id: 'p1', title: 'Kinh nghiệm qua môn CS106', commentCount: 24 },
    { id: 'p2', title: 'Cấu hình CORS Spring Boot', commentCount: 0 },
];

function renderFeed(
    url: string,
    filter: ForumPostFilter,
    popularTopics: Array<{ topic?: string; postCount?: number }> = [
        { topic: 'react', postCount: 9 },
        { topic: 'cs106', postCount: 4 },
    ]
) {
    const client = new QueryClient();
    client.setQueryData(forumKeys.list(filter), {
        pages: [{ items: POSTS, page: 0, totalPages: 1, totalElements: 2 }],
        pageParams: [0],
    });
    client.setQueryData(forumKeys.popularTopics(), popularTopics);
    return renderToStaticMarkup(
        <QueryClientProvider client={client}>
            <MemoryRouter initialEntries={[url]}>
                <ForumFeedPage />
            </MemoryRouter>
        </QueryClientProvider>
    );
}

describe('ForumFeedPage', () => {
    it('renders the header, topic chips, three tabs and the post list', () => {
        const html = renderFeed('/forum', {
            q: '',
            sort: 'NEWEST',
            topics: [],
        });
        assert.match(html, /<h1[^>]*>Diễn đàn<\/h1>/);
        assert.match(html, /href="\/forum\/new"/);
        assert.match(html, /aria-pressed="true"[^>]*>Tất cả</);
        assert.match(html, />#react</);
        assert.match(html, />#cs106</);
        const tabs = ['Mới nhất', 'Sôi nổi', 'Chưa có trả lời'].map((label) =>
            html.indexOf(label)
        );
        assert.ok(tabs.every((position) => position >= 0));
        assert.equal((html.match(/role="tab"/g) ?? []).length, 3);
        assert.match(html, /aria-selected="true"[^>]*>.*?Mới nhất/);
        assert.match(html, /href="\/forum\/p1"/);
        assert.match(html, /href="\/forum\/p2"/);
        assert.match(html, /Bài của tôi/);
        assert.match(html, /Bài viết gần đây/);
    });

    it('shows only unanswered posts on that tab', () => {
        const html = renderFeed('/forum?tab=unanswered', {
            q: '',
            sort: 'NEWEST',
            topics: [],
        });
        assert.doesNotMatch(html, /href="\/forum\/p1"/);
        assert.match(html, /href="\/forum\/p2"/);
    });

    it('highlights the selected topic and shows the search term', () => {
        const html = renderFeed('/forum?topic=react&q=cors', {
            q: 'cors',
            sort: 'NEWEST',
            topics: ['react'],
        });
        assert.match(html, /aria-pressed="true"[^>]*>#react</);
        assert.match(html, /aria-pressed="false"[^>]*>Tất cả</);
        assert.match(html, /Kết quả cho/);
        assert.match(html, /aria-label="Xoá từ khoá tìm kiếm"/);
    });

    it('does not create a duplicate chip when selecting a mixed-case popular topic', () => {
        const html = renderFeed(
            '/forum?topic=CS106',
            {
                q: '',
                sort: 'NEWEST',
                topics: ['cs106'],
            },
            [
                { topic: 'React', postCount: 9 },
                { topic: 'CS106', postCount: 4 },
            ]
        );
        assert.equal((html.match(/#cs106/gi) ?? []).length, 1);
        assert.match(html, /aria-pressed="true"[^>]*>#cs106</);
        assert.match(html, /aria-pressed="false"[^>]*>#react</);
    });
});
