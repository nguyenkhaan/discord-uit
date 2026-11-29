import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
    getAssignableDocumentStatuses,
    getCurrentDocumentStatus,
    getDocumentEditBlocker,
} from '@/features/admin/admin-document-status.utils';

const pendingSubmission = {
    visibilityStatus: 'HIDDEN' as const,
    submissionStatus: 'PENDING_REVIEW' as const,
    mediaStatus: 'READY' as const,
};

const approval = {
    submission: pendingSubmission,
    collectionSlugs: ['course'],
    hasTaxonomyChanges: false,
    target: 'APPROVED' as const,
    reason: 'Đạt yêu cầu',
};

describe('admin document status utilities', () => {
    it('treats a removed document as removed regardless of submission status', () => {
        assert.equal(
            getCurrentDocumentStatus({
                visibilityStatus: 'REMOVED',
                submissionStatus: 'APPROVED',
            }),
            'REMOVED'
        );
        assert.equal(getCurrentDocumentStatus(pendingSubmission), 'PENDING_REVIEW');
    });

    it('offers every status except the current one', () => {
        assert.deepEqual(getAssignableDocumentStatuses('APPROVED'), [
            'PENDING_REVIEW',
            'REJECTED',
            'REMOVED',
        ]);
        assert.equal(getAssignableDocumentStatuses('PENDING_PROCESSING').length, 4);
    });
});

describe('getDocumentEditBlocker', () => {
    it('accepts a complete approval', () => {
        assert.equal(getDocumentEditBlocker(approval), null);
    });

    it('requires at least one change', () => {
        assert.match(
            getDocumentEditBlocker({ ...approval, target: null }) ?? '',
            /Chưa có thay đổi/
        );
    });

    it('accepts a taxonomy-only change without a reason', () => {
        assert.equal(
            getDocumentEditBlocker({
                ...approval,
                target: null,
                reason: '',
                hasTaxonomyChanges: true,
            }),
            null
        );
    });

    it('requires a reason when the status changes', () => {
        assert.match(getDocumentEditBlocker({ ...approval, reason: ' ' }) ?? '', /lý do/);
    });

    it('checks collections selected in the form for documents that will be public', () => {
        assert.match(
            getDocumentEditBlocker({ ...approval, collectionSlugs: [] }) ?? '',
            /collection/
        );
        assert.match(
            getDocumentEditBlocker({
                ...approval,
                submission: { ...pendingSubmission, submissionStatus: 'APPROVED', visibilityStatus: 'PUBLIC' },
                target: null,
                hasTaxonomyChanges: true,
                collectionSlugs: [],
            }) ?? '',
            /collection/
        );
    });

    it('allows rejecting an unverified file but not approving it', () => {
        const scanning = { ...pendingSubmission, mediaStatus: 'SCANNING' as const };
        assert.match(
            getDocumentEditBlocker({ ...approval, submission: scanning }) ?? '',
            /File chưa qua kiểm tra/
        );
        assert.equal(
            getDocumentEditBlocker({ ...approval, submission: scanning, target: 'REJECTED' }),
            null
        );
    });
});
