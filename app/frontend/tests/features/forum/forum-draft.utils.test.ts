import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
    buildForumDraftKey,
    hasForumContentText,
    hasMeaningfulDraft,
    parseForumDraft,
} from '@/features/forum/forum-draft.utils';
import { removeRecentForumPost } from '@/features/forum/forum-feed.utils';

describe('forum draft utilities', () => {
    it('builds scoped keys by userId and post target', () => {
        assert.equal(
            buildForumDraftKey('user-1'),
            'uitc-forum-draft:user-1:new'
        );
        assert.equal(
            buildForumDraftKey('user-1', 'post-9'),
            'uitc-forum-draft:user-1:post-9'
        );
        assert.equal(buildForumDraftKey(undefined), 'uitc-forum-draft:guest:new');
    });

    it('parses valid drafts and ignores corrupted payloads', () => {
        const raw = JSON.stringify({
            title: 'Ghi chú ôn thi',
            content: {
                type: 'doc',
                content: [
                    {
                        type: 'paragraph',
                        content: [{ type: 'text', text: 'Nội dung nháp' }],
                    },
                ],
            },
            topics: ['toan', 123],
            anonymous: true,
            savedAt: '2026-12-05T10:00:00.000Z',
        });

        const parsed = parseForumDraft(raw);
        assert.ok(parsed);
        assert.equal(parsed.title, 'Ghi chú ôn thi');
        assert.deepEqual(parsed.topics, ['toan']);
        assert.equal(parsed.anonymous, true);
        assert.equal(hasForumContentText(parsed.content), true);

        assert.equal(parseForumDraft(null), null);
        assert.equal(parseForumDraft('{broken'), null);
        assert.equal(parseForumDraft(JSON.stringify({ title: 'missing' })), null);
    });

    it('detects meaningful drafts and text inside Tiptap JSON', () => {
        assert.equal(
            hasForumContentText({
                type: 'doc',
                content: [{ type: 'paragraph', content: [{ type: 'text', text: '   ' }] }],
            }),
            false
        );
        assert.equal(
            hasMeaningfulDraft({ title: '   ', hasText: false, topics: [] }),
            false
        );
        assert.equal(
            hasMeaningfulDraft({ title: '', hasText: false, topics: ['csdl'] }),
            true
        );
    });

    it('removes a deleted or inaccessible post from recent forum history', () => {
        const list = [
            { id: '1', title: 'Bài 1', anonymous: false },
            { id: '2', title: 'Bài 2', anonymous: true },
        ];
        assert.deepEqual(removeRecentForumPost(list, '1'), [
            { id: '2', title: 'Bài 2', anonymous: true },
        ]);
    });
});
