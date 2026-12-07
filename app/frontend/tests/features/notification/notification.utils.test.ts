import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
    notificationDestination,
    notificationTabOf,
} from '@/features/notification/notification.utils';

test('maps each notification kind to its design tab', () => {
    for (const kind of [
        'DOCUMENT_REJECTED',
        'DOCUMENT_STATUS_CHANGED',
        'DOCUMENT_REPORTED',
    ])
        assert.equal(notificationTabOf(kind), 'moderation');
    assert.equal(notificationTabOf('SERVER_INVITATION'), 'invites');
    assert.equal(notificationTabOf('FORUM_POST_APPROVED'), 'forum');
    assert.equal(notificationTabOf('ADMIN_MESSAGE'), 'all');
    assert.equal(notificationTabOf('unknown'), 'all');
});

test('document moderation links to the documents tab with submissionId', () => {
    assert.equal(
        notificationDestination({
            kind: 'DOCUMENT_STATUS_CHANGED',
            relatedEntityId: 'submission',
        }),
        '/settings?tab=documents&submissionId=submission'
    );
    assert.equal(
        notificationDestination({
            kind: 'DOCUMENT_REJECTED',
            relatedEntityId: 'submission',
        }),
        '/settings?tab=documents&submissionId=submission'
    );
    assert.equal(
        notificationDestination({
            kind: 'DOCUMENT_REJECTED',
        }),
        '/settings?tab=documents'
    );
});
