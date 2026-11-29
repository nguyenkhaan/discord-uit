import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
    getAssignableDocumentStatuses,
    getCurrentDocumentStatus,
    getStatusChangeBlocker,
} from '@/features/admin/admin-document-status.utils';

const pendingSubmission = {
    visibilityStatus: 'HIDDEN' as const,
    submissionStatus: 'PENDING_REVIEW' as const,
    mediaStatus: 'READY' as const,
    collectionSlugs: ['course'],
};

const completeChange = {
    submission: pendingSubmission,
    target: 'APPROVED' as const,
    reason: 'Đạt yêu cầu',
    hasUnsavedTaxonomyChanges: false,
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

    it('accepts a complete change', () => {
        assert.equal(getStatusChangeBlocker(completeChange), null);
    });

    it('requires a target and a reason', () => {
        assert.notEqual(getStatusChangeBlocker({ ...completeChange, target: null }), null);
        assert.match(
            getStatusChangeBlocker({ ...completeChange, reason: '   ' }) ?? '',
            /lý do/
        );
    });

    it('requires saved collections before approval', () => {
        assert.match(
            getStatusChangeBlocker({
                ...completeChange,
                submission: { ...pendingSubmission, collectionSlugs: [] },
            }) ?? '',
            /collection/
        );
        assert.match(
            getStatusChangeBlocker({ ...completeChange, hasUnsavedTaxonomyChanges: true }) ?? '',
            /Lưu collection/
        );
    });

    it('allows rejecting an unverified file but not approving it', () => {
        const scanning = { ...pendingSubmission, mediaStatus: 'SCANNING' as const };
        assert.match(
            getStatusChangeBlocker({ ...completeChange, submission: scanning }) ?? '',
            /File chưa qua kiểm tra/
        );
        assert.equal(
            getStatusChangeBlocker({ ...completeChange, submission: scanning, target: 'REJECTED' }),
            null
        );
    });
});
