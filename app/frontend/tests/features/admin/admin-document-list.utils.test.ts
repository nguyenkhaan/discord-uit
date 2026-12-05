import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
    countDocumentListTab,
    isLongPending,
    matchesDocumentListTab,
    parseDocumentListTab,
} from '@/features/admin/admin-document-list.utils';
import { isFullWidthAdminPath } from '@/features/admin/admin-layout.utils';
import type { DocumentSubmission } from '@/features/documents/document.type';

function submission(
    overrides: Partial<DocumentSubmission>
): DocumentSubmission {
    return {
        documentId: 'd1',
        submissionId: 's1',
        title: 'Tài liệu',
        description: null,
        slug: 'tai-lieu',
        fileName: 'tai-lieu.pdf',
        mimeType: 'application/pdf',
        sizeBytes: 1024,
        collectionSlugs: [],
        tagSlugs: [],
        submittedBy: 'An',
        visibilityStatus: 'HIDDEN',
        mediaStatus: 'READY',
        submissionStatus: 'PENDING_REVIEW',
        submittedAt: '2026-12-01T00:00:00Z',
        ...overrides,
    } as DocumentSubmission;
}

test('parseDocumentListTab falls back to ALL for unknown values', () => {
    assert.equal(parseDocumentListTab('APPROVED'), 'APPROVED');
    assert.equal(parseDocumentListTab('WHATEVER'), 'ALL');
    assert.equal(parseDocumentListTab(null), 'ALL');
});

test('removed submissions only belong to the removed tab', () => {
    const removed = submission({
        visibilityStatus: 'REMOVED',
        submissionStatus: 'APPROVED',
    });
    assert.equal(matchesDocumentListTab(removed, 'REMOVED'), true);
    assert.equal(matchesDocumentListTab(removed, 'APPROVED'), false);
    assert.equal(matchesDocumentListTab(removed, 'ALL'), true);
});

test('countDocumentListTab counts each status tab', () => {
    const items = [
        submission({ submissionStatus: 'PENDING_REVIEW' }),
        submission({ submissionStatus: 'APPROVED' }),
        submission({ visibilityStatus: 'REMOVED' }),
    ];
    assert.equal(countDocumentListTab(items, 'ALL'), 3);
    assert.equal(countDocumentListTab(items, 'PENDING_REVIEW'), 1);
    assert.equal(countDocumentListTab(items, 'REMOVED'), 1);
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
