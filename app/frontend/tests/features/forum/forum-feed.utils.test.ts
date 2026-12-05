import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
    addRecentForumPost,
    buildForumTopicChips,
    countMyForumPosts,
    filterForumFeedPosts,
    forumFeedTabSort,
    MAX_RECENT_FORUM_POSTS,
    parseForumFeedTab,
    parseForumTopicParams,
    parseRecentForumPosts,
    toggleForumTopic,
    toRecentForumPost,
    type RecentForumPost,
} from '@/features/forum/forum-feed.utils';

const recent = (id: string): RecentForumPost => ({
    id,
    title: `Bài ${id}`,
    anonymous: false,
});

describe('forum feed tabs', () => {
    it('falls back to newest for missing or unknown values', () => {
        assert.equal(parseForumFeedTab(null), 'newest');
        assert.equal(parseForumFeedTab('trending'), 'newest');
        assert.equal(parseForumFeedTab('hot'), 'hot');
        assert.equal(parseForumFeedTab('unanswered'), 'unanswered');
    });

    it('maps tabs to the API sort order', () => {
        assert.equal(forumFeedTabSort('newest'), 'NEWEST');
        assert.equal(forumFeedTabSort('hot'), 'TOP');
        assert.equal(forumFeedTabSort('unanswered'), 'NEWEST');
    });

    it('keeps only posts without comments on the unanswered tab', () => {
        const posts = [
            { id: 'a', commentCount: 0 },
            { id: 'b', commentCount: 3 },
            { id: 'c' },
        ];
        assert.deepEqual(
            filterForumFeedPosts(posts, 'unanswered').map((post) => post.id),
            ['a', 'c']
        );
        assert.equal(filterForumFeedPosts(posts, 'hot').length, 3);
    });
});

describe('countMyForumPosts', () => {
    it('counts approved, pending and rejected posts and ignores others', () => {
        assert.deepEqual(
            countMyForumPosts([
                { status: 'APPROVED' },
                { status: 'APPROVED' },
                { status: 'PENDING_REVIEW' },
                { status: 'REJECTED' },
                { status: 'REMOVED' },
                {},
            ]),
            { APPROVED: 2, PENDING_REVIEW: 1, REJECTED: 1 }
        );
    });
});

describe('recent forum posts', () => {
    it('treats broken or foreign storage as empty', () => {
        assert.deepEqual(parseRecentForumPosts(null), []);
        assert.deepEqual(parseRecentForumPosts('{oops'), []);
        assert.deepEqual(parseRecentForumPosts('{"id":"a"}'), []);
        assert.deepEqual(
            parseRecentForumPosts(
                JSON.stringify([recent('a'), { id: 1 }, 'x'])
            ),
            [recent('a')]
        );
    });

    it('moves the viewed post to the front without duplicates and caps the list', () => {
        const list = ['a', 'b', 'c', 'd'].map(recent);
        const next = addRecentForumPost(list, recent('c'));
        assert.deepEqual(
            next.map((post) => post.id),
            ['c', 'a', 'b', 'd']
        );
        const capped = addRecentForumPost(list, recent('e'));
        assert.equal(capped.length, MAX_RECENT_FORUM_POSTS);
        assert.equal(capped[0].id, 'e');
        assert.ok(!capped.some((post) => post.id === 'd'));
    });

    it('only remembers approved posts and keeps the anonymous alias', () => {
        assert.deepEqual(
            toRecentForumPost({
                id: 'p1',
                title: 'Áp lực deadline',
                topics: ['tam-su', 'khac'],
                anonymous: true,
                authorName: 'Cú Đêm #12',
                status: 'APPROVED',
            }),
            {
                id: 'p1',
                title: 'Áp lực deadline',
                topic: 'tam-su',
                authorName: 'Cú Đêm #12',
                anonymous: true,
            }
        );
        assert.equal(
            toRecentForumPost({
                id: 'p2',
                title: 'x',
                status: 'PENDING_REVIEW',
            }),
            null
        );
        assert.equal(toRecentForumPost({ title: 'không có id' }), null);
    });
});

describe('forum topic filter chips', () => {
    it('normalizes and deduplicates topic URL params', () => {
        assert.deepEqual(
            parseForumTopicParams([
                'React',
                '  react ',
                'Spring  Boot',
                'CS106',
                'cs106',
                '',
                'ne\u0301t',
            ]),
            ['react', 'spring boot', 'cs106', 'nét']
        );
    });

    it('does not create duplicate chips when selecting unnormalized popular topics', () => {
        const popular = [
            { topic: 'React', postCount: 9 },
            { topic: 'CS106', postCount: 4 },
            { topic: 'react', postCount: 2 },
            { topic: 'Đồ  Án', postCount: 1 },
        ];
        assert.deepEqual(
            buildForumTopicChips(popular, ['react', 'cs106', 'đồ án'], 6),
            ['react', 'cs106', 'đồ án']
        );
        assert.deepEqual(
            buildForumTopicChips(popular, ['React', 'custom'], 6),
            ['react', 'cs106', 'đồ án', 'custom']
        );
    });

    it('toggles topics case-insensitively without duplicating', () => {
        assert.deepEqual(toggleForumTopic([], 'CS106'), ['cs106']);
        assert.deepEqual(toggleForumTopic(['cs106'], 'CS106'), []);
        assert.deepEqual(toggleForumTopic(['cs106', 'cs106'], 'React'), [
            'cs106',
            'react',
        ]);
    });
});
