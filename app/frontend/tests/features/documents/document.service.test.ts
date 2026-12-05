import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';

import { privateClient } from '@/api/client';
import {
    reviewAdminSubmission,
    updateAdminDocument,
    validateDocumentFile,
} from '@/features/documents/document.service';

const originalPrivatePatch = privateClient.patch;
const originalPrivatePost = privateClient.post;

afterEach(() => {
    privateClient.patch = originalPrivatePatch;
    privateClient.post = originalPrivatePost;
});

describe('document upload validation', () => {
    it('accepts supported files within the storage limit', () => {
        const file = new File(['%PDF-1.7'], 'notes.pdf', {
            type: 'application/pdf',
        });

        assert.equal(validateDocumentFile(file), null);
    });

    it('rejects unsupported extensions and oversized files', () => {
        const unsupported = new File(['binary'], 'notes.exe', {
            type: 'application/octet-stream',
        });
        const oversized = new File(
            [new Uint8Array(5 * 1024 * 1024 + 1)],
            'notes.pdf',
            {
                type: 'application/pdf',
            }
        );

        assert.match(validateDocumentFile(unsupported) ?? '', /PDF/);
        assert.match(validateDocumentFile(oversized) ?? '', /5 MB/);
    });
});

describe('admin document update service', () => {
    it('sends taxonomy and status change in one patch', async () => {
        const calls: unknown[][] = [];
        privateClient.patch = (async (...arguments_: unknown[]) => {
            calls.push(arguments_);
            return { data: { submissionId: 'submission-id' } };
        }) as typeof privateClient.patch;

        const response = await updateAdminDocument({
            submissionId: 'submission-id',
            taxonomy: {
                collectionSlugs: ['ai-research'],
                tagSlugs: ['machine-learning'],
            },
            statusChange: { status: 'APPROVED', reason: 'Đạt yêu cầu' },
        });

        assert.deepEqual(response, { submissionId: 'submission-id' });
        assert.deepEqual(calls, [
            [
                '/admin/documents/submissions/submission-id',
                {
                    collectionSlugs: ['ai-research'],
                    tagSlugs: ['machine-learning'],
                    status: 'APPROVED',
                    reason: 'Đạt yêu cầu',
                },
            ],
        ]);
    });

    it('omits taxonomy when only the status changes', async () => {
        const calls: unknown[][] = [];
        privateClient.patch = (async (...arguments_: unknown[]) => {
            calls.push(arguments_);
            return { data: {} };
        }) as typeof privateClient.patch;

        await updateAdminDocument({
            submissionId: 'submission-id',
            statusChange: { status: 'REJECTED', reason: 'Trùng lặp' },
        });

        assert.deepEqual(calls[0]?.[1], {
            status: 'REJECTED',
            reason: 'Trùng lặp',
        });
    });
});

describe('admin document review service', () => {
    it('sends the decision and rejection reason to the review endpoint', async () => {
        const calls: unknown[][] = [];
        privateClient.post = (async (...arguments_: unknown[]) => {
            calls.push(arguments_);
            return { data: {} };
        }) as typeof privateClient.post;

        await reviewAdminSubmission({
            submissionId: 'submission-id',
            decision: 'REJECTED',
            rejectionReason: 'Thiếu nguồn tham khảo.',
        });

        assert.deepEqual(calls, [
            [
                '/admin/documents/submissions/submission-id/review',
                {
                    decision: 'REJECTED',
                    rejectionReason: 'Thiếu nguồn tham khảo.',
                },
            ],
        ]);
    });
});
