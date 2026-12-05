import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';

import { ForumPostCard } from '@/features/forum/components/ForumPostCard';
import { ForumReactionButtons } from '@/features/forum/components/ForumReactionButtons';
import type { ForumPostSummary } from '@/features/forum/forum.type';

function renderCard(post: ForumPostSummary) {
    return renderToStaticMarkup(
        <QueryClientProvider client={new QueryClient()}>
            <MemoryRouter>
                <ForumPostCard post={post} />
            </MemoryRouter>
        </QueryClientProvider>
    );
}

describe('ForumPostCard', () => {
    it('links the whole row to the post and shows topics and comment count', () => {
        const html = renderCard({
            id: 'p1',
            title: 'Lộ trình tự học React',
            excerpt: 'Tổng hợp tài nguyên miễn phí',
            topics: ['react'],
            authorName: 'Nguyễn Minh Anh',
            commentCount: 31,
        });
        assert.match(html, /href="\/forum\/p1"/);
        assert.match(html, /href="\/forum\/p1#binh-luan"/);
        assert.match(html, /· #react/);
        assert.match(html, /aria-label="31 bình luận"/);
        assert.match(html, /line-clamp-2/);
        assert.match(html, /aria-label="Báo cáo" title="Báo cáo bài viết"/);
        assert.doesNotMatch(html, /disabled=""[^>]*aria-label="Báo cáo"/);
        assert.doesNotMatch(html, /Của bạn/);
    });

    it('shows only the alias and a question-mark avatar for anonymous posts', () => {
        const html = renderCard({
            id: 'p2',
            title: 'Áp lực deadline cuối kỳ',
            anonymous: true,
            authorName: 'Cú Đêm #12',
            authorAvatarUrl: 'https://cdn.example/should-hide.png',
        });
        assert.match(html, /Cú Đêm #12/);
        assert.match(html, />\?</);
        assert.doesNotMatch(html, /title="Cú Đêm #12"/);
        assert.doesNotMatch(html, /should-hide\.png/);
    });

    it('shows author avatar for non-anonymous posts', () => {
        const html = renderCard({
            id: 'p-avatar',
            title: 'Bài có avatar',
            authorName: 'Lan',
            authorAvatarUrl: 'https://cdn.example/lan.png',
        });
        assert.match(html, /src="https:\/\/cdn\.example\/lan\.png"/);
    });

    it('marks the reader’s own post', () => {
        const html = renderCard({ id: 'p3', title: 'Bài của tôi', mine: true });
        assert.match(html, /Của bạn/);
    });

    it('renders interactive reaction buttons with net score from summary', () => {
        const html = renderCard({
            id: 'p4',
            title: 'Bài có bình chọn',
            reactions: { likeCount: 7, dislikeCount: 2, myReaction: 'LIKE' },
        });
        assert.match(html, /aria-label="Thích \(7\)" aria-pressed="true"/);
        assert.match(html, /aria-label="Không thích \(2\)" aria-pressed="false"/);
        assert.match(html, />5</);
    });

    it('shows a real cover only when the post has one', () => {
        const top = renderCard({ id: 'cover', title: 'Bài có ảnh', coverImageUrl: 'https://signed.example/cover', coverPosition: 'top' });
        assert.match(top, /src="https:\/\/signed.example\/cover"/);
        assert.match(top, /object-top/);
        assert.match(renderCard({ id: 'cover-center', title: 'Mặc định', coverImageUrl: 'https://signed.example/cover', coverPosition: 'center' }), /object-center/);
        assert.match(renderCard({ id: 'cover-bottom', title: 'Ảnh cuối', coverImageUrl: 'https://signed.example/cover', coverPosition: 'bottom' }), /object-bottom/);
        assert.doesNotMatch(renderCard({ id: 'plain', title: 'Bài thường' }), /<img/);
    });
});

describe('ForumReactionButtons', () => {
    it('presses the chosen vote and shows the net score', () => {
        const html = renderToStaticMarkup(
            <ForumReactionButtons
                summary={{ likeCount: 90, dislikeCount: 4, myReaction: 'LIKE' }}
                onChange={() => undefined}
            />
        );
        assert.match(html, /aria-label="Thích \(90\)" aria-pressed="true"/);
        assert.match(
            html,
            /aria-label="Không thích \(4\)" aria-pressed="false"/
        );
        assert.match(html, />86</);
        assert.match(html, /bg-accent-soft/);
    });

    it('stays neutral without a reaction', () => {
        const html = renderToStaticMarkup(
            <ForumReactionButtons onChange={() => undefined} />
        );
        assert.equal((html.match(/aria-pressed="true"/g) ?? []).length, 0);
        assert.match(html, />0</);
    });
});
