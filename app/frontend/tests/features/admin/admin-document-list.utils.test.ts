import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
    countForDocumentListTab,
    isLongPending,
    parseDocumentListTab,
} from '@/features/admin/admin-document-list.utils';
import { isFullWidthAdminPath } from '@/features/admin/admin-layout.utils';

test('parseDocumentListTab falls back to ALL for unknown values', () => {
    assert.equal(parseDocumentListTab('APPROVED'), 'APPROVED');
    assert.equal(parseDocumentListTab('WHATEVER'), 'ALL');
    assert.equal(parseDocumentListTab(null), 'ALL');
});

test('countForDocumentListTab reads the server count of each tab', () => {
    const counts = {
        all: 9,
        pendingProcessing: 1,
        pendingReview: 4,
        approved: 2,
        rejected: 0,
        removed: 2,
    };
    assert.equal(countForDocumentListTab(counts, 'ALL'), 9);
    assert.equal(countForDocumentListTab(counts, 'PENDING_PROCESSING'), 1);
    assert.equal(countForDocumentListTab(counts, 'PENDING_REVIEW'), 4);
    assert.equal(countForDocumentListTab(counts, 'APPROVED'), 2);
    assert.equal(countForDocumentListTab(counts, 'REJECTED'), 0);
    assert.equal(countForDocumentListTab(counts, 'REMOVED'), 2);
    assert.equal(countForDocumentListTab(undefined, 'ALL'), undefined);
});

test('isLongPending flags reviews waiting three days or more', () => {
    const now = Date.parse('2026-12-05T00:00:00Z');
    assert.equal(
        isLongPending(
            {
                submissionStatus: 'PENDING_REVIEW',
                submittedAt: '2026-12-01T00:00:00Z',
            },
            now
        ),
        true
    );
    assert.equal(
        isLongPending(
            {
                submissionStatus: 'PENDING_REVIEW',
                submittedAt: '2026-12-04T00:00:00Z',
            },
            now
        ),
        false
    );
    assert.equal(
        isLongPending(
            {
                submissionStatus: 'APPROVED',
                submittedAt: '2026-12-01T00:00:00Z',
            },
            now
        ),
        false
    );
});

test('document review and reports pages run full width', () => {
    assert.equal(isFullWidthAdminPath('/admin/reports'), true);
    assert.equal(isFullWidthAdminPath('/admin/documents/abc-123'), true);
    assert.equal(isFullWidthAdminPath('/admin/documents/list'), false);
    assert.equal(isFullWidthAdminPath('/admin/documents'), false);
});
