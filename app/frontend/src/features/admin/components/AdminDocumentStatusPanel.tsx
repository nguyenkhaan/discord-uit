import { AlertTriangle, Save, ShieldCheck } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/common/Button';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { SelectBox } from '@/components/common/SelectBox';
import { AdminBadge } from '@/features/admin/components/AdminBadge';
import {
    DOCUMENT_STATUS_DESCRIPTIONS,
    DOCUMENT_STATUS_LABELS,
    getAssignableDocumentStatuses,
    getCurrentDocumentStatus,
    getDocumentStatusTone,
    getStatusChangeBlocker,
} from '@/features/admin/admin-document-status.utils';
import { useUpdateAdminDocumentStatusMutation } from '@/features/documents/document.hooks';
import type {
    DocumentAdminStatus,
    DocumentSubmission,
} from '@/features/documents/document.type';
import { getApiErrorMessage } from '@/lib/api-error';
import { showToast } from '@/lib/toast';

interface StatusDraft {
    submissionId: string;
    target: DocumentAdminStatus | null;
    reason: string;
}

export function AdminDocumentStatusPanel({
    submission,
    hasUnsavedTaxonomyChanges,
}: {
    submission: DocumentSubmission;
    hasUnsavedTaxonomyChanges: boolean;
}) {
    const statusMutation = useUpdateAdminDocumentStatusMutation();
    const [draft, setDraft] = useState<StatusDraft | null>(null);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);

    const currentDraft =
        draft?.submissionId === submission.submissionId
            ? draft
            : { submissionId: submission.submissionId, target: null, reason: '' };
    const currentStatus = getCurrentDocumentStatus(submission);
    const blocker = getStatusChangeBlocker({
        submission,
        target: currentDraft.target,
        reason: currentDraft.reason,
        hasUnsavedTaxonomyChanges,
    });
    const options = getAssignableDocumentStatuses(currentStatus).map(
        (status) => ({
            value: status,
            label: DOCUMENT_STATUS_LABELS[status],
            description: DOCUMENT_STATUS_DESCRIPTIONS[status],
        })
    );
    const isDestructive =
        currentDraft.target === 'REJECTED' || currentDraft.target === 'REMOVED';

    function updateDraft(changes: Partial<Omit<StatusDraft, 'submissionId'>>) {
        setDraft({ ...currentDraft, ...changes });
    }

    async function confirmStatusChange() {
        if (!currentDraft.target || blocker) return;
        try {
            await statusMutation.mutateAsync({
                submissionId: submission.submissionId,
                status: currentDraft.target,
                reason: currentDraft.reason.trim(),
            });
            setIsConfirmOpen(false);
            setDraft(null);
            showToast('Đã cập nhật trạng thái và gửi thông báo cho người gửi.');
        } catch (error) {
            setIsConfirmOpen(false);
            showToast(
                getApiErrorMessage(
                    error,
                    {
                        400: 'Thông tin chưa hợp lệ. Kiểm tra collection và lý do thay đổi.',
                        409: 'Trạng thái tài liệu vừa thay đổi hoặc đã có bản gửi mới. Hãy tải lại trang.',
                    },
                    'Không thể cập nhật trạng thái. Vui lòng thử lại.'
                )
            );
        }
    }

    return (
        <section
            aria-labelledby="document-status-heading"
            className="rounded-2xl bg-surface p-5 shadow-soft"
        >
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                    <ShieldCheck
                        aria-hidden="true"
                        className="mt-0.5 size-5 shrink-0 text-brand"
                    />
                    <div>
                        <h2
                            className="font-bold text-heading"
                            id="document-status-heading"
                        >
                            Trạng thái tài liệu
                        </h2>
                        <p className="mt-1 text-xs text-muted">
                            Người gửi sẽ nhận thông báo kèm lý do thay đổi.
                        </p>
                    </div>
                </div>
                <AdminBadge tone={getDocumentStatusTone(currentStatus)} withDot>
                    {DOCUMENT_STATUS_LABELS[currentStatus]}
                </AdminBadge>
            </div>

            <div className="mt-4 space-y-4">
                <SelectBox
                    id="document-status-target"
                    label="Trạng thái mới"
                    onChange={(value) =>
                        updateDraft({
                            target: value as DocumentAdminStatus | null,
                        })
                    }
                    options={options}
                    placeholder="Chọn trạng thái mới"
                    value={currentDraft.target}
                />
                <div>
                    <label
                        className="mb-2 block text-sm font-medium text-foreground-secondary"
                        htmlFor="document-status-reason"
                    >
                        Lý do thay đổi
                    </label>
                    <textarea
                        className="min-h-24 w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-foreground outline-none transition-colors placeholder:text-placeholder focus:border-brand focus:ring-3 focus:ring-focus/20"
                        id="document-status-reason"
                        maxLength={2000}
                        onChange={(event) =>
                            updateDraft({ reason: event.target.value })
                        }
                        placeholder="Ví dụ: Tài liệu trùng nội dung với tài liệu đã có trong thư viện"
                        value={currentDraft.reason}
                    />
                </div>
                {currentDraft.target && blocker && (
                    <p className="flex gap-2 text-sm text-feedback-warning">
                        <AlertTriangle
                            aria-hidden="true"
                            className="mt-0.5 size-4 shrink-0"
                        />
                        {blocker}
                    </p>
                )}
                <Button
                    className="w-full"
                    disabled={Boolean(blocker) || statusMutation.isPending}
                    onClick={() => setIsConfirmOpen(true)}
                    size="compact"
                >
                    <Save aria-hidden="true" className="size-4" />
                    Lưu thay đổi
                </Button>
            </div>

            <ConfirmDialog
                confirmLabel="Lưu thay đổi"
                description={
                    currentDraft.target
                        ? `Chuyển từ “${DOCUMENT_STATUS_LABELS[currentStatus]}” sang “${DOCUMENT_STATUS_LABELS[currentDraft.target]}”. Người gửi sẽ nhận thông báo với lý do: ${currentDraft.reason.trim()}`
                        : ''
                }
                isOpen={isConfirmOpen}
                isPending={statusMutation.isPending}
                onClose={() => setIsConfirmOpen(false)}
                onConfirm={() => void confirmStatusChange()}
                title="Xác nhận thay đổi trạng thái?"
                tone={isDestructive ? 'danger' : 'primary'}
            />
        </section>
    );
}
