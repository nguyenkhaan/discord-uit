import { useId, useState } from 'react';

import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import { Notice } from '@/components/common/Notice';
import { useCreateReportMutation } from '@/features/report/report.hooks';
import {
    REPORT_REASON_OPTIONS,
    type ReportTargetType,
} from '@/features/report/report.type';
import { getApiErrorMessage } from '@/lib/api-error';
import { showToast } from '@/lib/toast';

interface ReportDialogProps {
    isOpen: boolean;
    targetType: ReportTargetType;
    targetId: string;
    targetLabel?: string;
    onClose: () => void;
}

export function ReportDialog({
    isOpen,
    targetType,
    targetId,
    targetLabel,
    onClose,
}: ReportDialogProps) {
    const descId = useId();
    const [reason, setReason] = useState<string>(REPORT_REASON_OPTIONS[0].value);
    const [description, setDescription] = useState('');
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const mutation = useCreateReportMutation();

    function handleClose() {
        if (mutation.isPending) return;
        setErrorMessage(null);
        setDescription('');
        setReason(REPORT_REASON_OPTIONS[0].value);
        onClose();
    }

    function handleSubmit() {
        setErrorMessage(null);
        mutation.mutate(
            {
                targetType,
                targetId,
                reason,
                description: description.trim() || undefined,
            },
            {
                onSuccess: () => {
                    showToast('Đã gửi báo cáo vi phạm tới quản trị viên.');
                    handleClose();
                },
                onError: (error) => {
                    setErrorMessage(
                        getApiErrorMessage(
                            error,
                            {
                                404: 'Nội dung này không còn tồn tại.',
                                409: 'Bạn đã báo cáo nội dung này và báo cáo đang chờ xử lý.',
                            },
                            'Không thể gửi báo cáo. Vui lòng thử lại.'
                        )
                    );
                },
            }
        );
    }

    return (
        <Modal
            isOpen={isOpen}
            onClose={handleClose}
            title="Báo cáo vi phạm"
            description={
                targetLabel
                    ? `Báo cáo nội dung: ${targetLabel}`
                    : 'Chọn lý do báo cáo để quản trị viên xem xét.'
            }
            footer={
                <>
                    <Button
                        variant="ghost"
                        onClick={handleClose}
                        disabled={mutation.isPending}
                    >
                        Hủy
                    </Button>
                    <Button
                        variant="danger"
                        onClick={handleSubmit}
                        disabled={mutation.isPending}
                    >
                        {mutation.isPending ? 'Đang gửi…' : 'Gửi báo cáo'}
                    </Button>
                </>
            }
        >
            <div className="space-y-4">
                <fieldset className="space-y-2">
                    <legend className="text-label font-semibold text-strong">
                        Lý do báo cáo
                    </legend>
                    <div className="flex flex-col gap-1.5">
                        {REPORT_REASON_OPTIONS.map((option) => (
                            <label
                                key={option.value}
                                className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-line bg-surface px-3 py-2 text-label text-default transition-colors hover:bg-hovered"
                            >
                                <input
                                    type="radio"
                                    name="report-reason"
                                    value={option.value}
                                    checked={reason === option.value}
                                    onChange={() => setReason(option.value)}
                                    className="accent-[var(--accent)]"
                                />
                                <span>{option.label}</span>
                            </label>
                        ))}
                    </div>
                </fieldset>
                <div>
                    <label
                        htmlFor={descId}
                        className="mb-1.5 block text-label font-semibold text-strong"
                    >
                        Mô tả chi tiết (không bắt buộc)
                    </label>
                    <textarea
                        id={descId}
                        value={description}
                        onChange={(event) => setDescription(event.target.value)}
                        maxLength={2000}
                        rows={3}
                        placeholder="Cung cấp thêm thông tin giúp quản trị viên xử lý nhanh hơn…"
                        className="w-full rounded-lg border border-control bg-surface px-3 py-2 text-label text-default placeholder:text-faint focus-visible:outline-2 focus-visible:outline-accent"
                    />
                </div>
                {errorMessage && <Notice tone="neg">{errorMessage}</Notice>}
            </div>
        </Modal>
    );
}
