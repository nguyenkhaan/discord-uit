import { LoaderCircle, Play, RefreshCw, Sparkles, Square } from 'lucide-react';

import { Button } from '@/components/common/Button';
import { Skeleton } from '@/components/common/Skeleton';
import { AdminBadge } from '@/features/admin/components/AdminBadge';
import {
    getClassificationStatusLabel,
    getClassificationStatusTone,
} from '@/features/admin/admin-document-classification.utils';
import {
    useCancelAdminDocumentClassificationMutation,
    useTriggerAdminDocumentClassificationMutation,
} from '@/features/documents/document.hooks';
import type {
    AdminDocumentClassification,
    ClassificationSuggestion,
    MediaStatus,
} from '@/features/documents/document.type';
import { getApiErrorMessage } from '@/lib/api-error';
import { showToast } from '@/lib/toast';
import { cn } from '@/lib/utils';

/** Tên hiển thị của gợi ý theo slug; thiếu tên thì dùng chính slug. */
export type SuggestionLabeller = (slug: string) => string;

function SuggestionRow({
    label,
    suggestions,
    format,
    emptyLabel = '—',
}: {
    label: string;
    suggestions: ClassificationSuggestion[];
    format: SuggestionLabeller;
    emptyLabel?: string;
}) {
    const [top] = suggestions;
    return (
        <div className="flex items-center gap-2 text-caption">
            <span className="w-[76px] shrink-0 text-faint">{label}</span>
            <span
                className={cn(
                    'min-w-0 flex-1 truncate',
                    top ? 'text-strong' : 'text-faint'
                )}
                title={suggestions.map((item) => format(item.slug)).join(' ')}
            >
                {suggestions.length === 0
                    ? emptyLabel
                    : suggestions.map((item) => format(item.slug)).join(' ')}
            </span>
            {top && (
                <span className="shrink-0 text-faint tabular-nums">
                    {Math.round(top.confidence * 100)}%
                </span>
            )}
        </div>
    );
}

function ClassificationActionButton({
    submissionId,
    hasPreviousRun,
    isInProgress,
    canStart,
}: {
    submissionId: string;
    hasPreviousRun: boolean;
    isInProgress: boolean;
    canStart: boolean;
}) {
    const triggerMutation = useTriggerAdminDocumentClassificationMutation();
    const cancelMutation = useCancelAdminDocumentClassificationMutation();

    if (isInProgress) {
        return (
            <Button
                disabled={cancelMutation.isPending}
                onClick={() =>
                    cancelMutation.mutate(submissionId, {
                        onSuccess: () => showToast('Đã dừng tác vụ phân loại.'),
                        onError: () =>
                            showToast('Không thể dừng tác vụ phân loại.'),
                    })
                }
                size="sm"
                variant="danger"
            >
                {cancelMutation.isPending ? (
                    <LoaderCircle
                        aria-hidden="true"
                        className="animate-spin motion-reduce:animate-none"
                        size={14}
                        strokeWidth={1.6}
                    />
                ) : (
                    <Square aria-hidden="true" size={12} strokeWidth={1.6} />
                )}
                {cancelMutation.isPending ? 'Đang dừng…' : 'Dừng'}
            </Button>
        );
    }

    const StartIcon = hasPreviousRun ? RefreshCw : Play;
    return (
        <Button
            disabled={!canStart || triggerMutation.isPending}
            onClick={() =>
                triggerMutation.mutate(submissionId, {
                    onSuccess: () => showToast('Đã bắt đầu phân loại bằng AI.'),
                    onError: (error) =>
                        showToast(
                            getApiErrorMessage(
                                error,
                                {
                                    409: 'Không thể phân loại lại: file chưa sẵn sàng hoặc đã hết số lần chạy cho phép.',
                                },
                                'Không thể bắt đầu phân loại. Hãy tải lại trạng thái rồi thử lại.'
                            )
                        ),
                })
            }
            size="sm"
            variant="secondary"
        >
            {triggerMutation.isPending ? (
                <LoaderCircle
                    aria-hidden="true"
                    className="animate-spin motion-reduce:animate-none"
                    size={14}
                    strokeWidth={1.6}
                />
            ) : (
                <StartIcon aria-hidden="true" size={14} strokeWidth={1.6} />
            )}
            {triggerMutation.isPending
                ? 'Đang bắt đầu…'
                : hasPreviousRun
                  ? 'Phân loại lại'
                  : 'Phân loại'}
        </Button>
    );
}

/** Thẻ "Gợi ý phân loại" của M06: kết quả AI và nút áp dụng vào phân loại cuối cùng. */
export function AdminDocumentClassificationPanel({
    submissionId,
    mediaStatus,
    classification,
    isLoading,
    isError,
    onRetryLoad,
    onApply,
    formatCollection,
    formatTag,
}: {
    submissionId: string;
    mediaStatus: MediaStatus;
    classification: AdminDocumentClassification | undefined;
    isLoading: boolean;
    isError: boolean;
    onRetryLoad: () => void;
    /** Ghi gợi ý vào form phân loại cuối cùng; không có nghĩa là chưa thể áp dụng. */
    onApply?: () => void;
    formatCollection: SuggestionLabeller;
    formatTag: SuggestionLabeller;
}) {
    if (isLoading) {
        return (
            <section
                aria-label="Gợi ý phân loại"
                className="rounded-lg border border-line bg-raised px-3.5 py-3"
                role="status"
            >
                <Skeleton className="h-4 w-32" />
                <Skeleton className="mt-2.5 h-3.5 w-full" />
                <Skeleton className="mt-2 h-3.5 w-4/5" />
            </section>
        );
    }

    if (!classification) {
        return (
            <section
                aria-label="Gợi ý phân loại"
                className="flex items-center gap-2 rounded-lg border border-line bg-raised px-3.5 py-3"
            >
                <p className="flex-1 text-caption text-neg" role="alert">
                    Không tải được trạng thái phân loại.
                </p>
                <Button onClick={onRetryLoad} size="sm" variant="secondary">
                    Thử lại
                </Button>
            </section>
        );
    }

    const isInProgress =
        classification.status === 'QUEUED' ||
        classification.status === 'RUNNING';
    const isFileReady = mediaStatus === 'READY';
    const hasSuggestions =
        classification.collectionSuggestions.length > 0 ||
        classification.tagSuggestions.length > 0;
    const hasFailed =
        classification.status === 'FAILED' ||
        classification.status === 'DEAD_LETTER';

    return (
        <section
            aria-labelledby={`classification-${submissionId}`}
            className="flex flex-col gap-2 rounded-lg border border-line bg-raised px-3.5 py-3"
        >
            <div className="flex items-center gap-1.5">
                <Sparkles
                    aria-hidden="true"
                    className="shrink-0 text-accent-ink"
                    size={14}
                    strokeWidth={1.6}
                />
                <h2
                    className="flex-1 text-label font-semibold text-strong"
                    id={`classification-${submissionId}`}
                >
                    Gợi ý phân loại
                </h2>
                {onApply && hasSuggestions && (
                    <Button onClick={onApply} size="sm" variant="secondary">
                        Áp dụng
                    </Button>
                )}
                <ClassificationActionButton
                    canStart={isFileReady}
                    hasPreviousRun={classification.status !== null}
                    isInProgress={isInProgress}
                    submissionId={submissionId}
                />
            </div>

            <SuggestionRow
                format={formatCollection}
                label="Collection"
                suggestions={classification.collectionSuggestions}
            />
            <SuggestionRow
                format={formatTag}
                label="Tags"
                suggestions={classification.tagSuggestions}
            />

            {(!hasSuggestions || isInProgress || hasFailed || isError) && (
                <div className="flex flex-wrap items-center gap-2 border-t border-rule pt-2">
                    <AdminBadge
                        tone={getClassificationStatusTone(
                            classification.status
                        )}
                        withDot={!isInProgress}
                    >
                        {isInProgress && (
                            <LoaderCircle
                                aria-hidden="true"
                                className="animate-spin motion-reduce:animate-none"
                                size={12}
                                strokeWidth={1.6}
                            />
                        )}
                        {getClassificationStatusLabel(classification.status)}
                    </AdminBadge>
                    {hasFailed && (
                        <p className="min-w-0 flex-1 text-caption text-neg">
                            {classification.failureMessage ??
                                'Không thể xử lý tài liệu.'}
                        </p>
                    )}
                    {!isFileReady && !isInProgress && (
                        <p className="min-w-0 flex-1 text-caption text-faint">
                            File chưa qua kiểm tra nên chưa thể phân loại.
                        </p>
                    )}
                    {isError && (
                        <p
                            className="min-w-0 flex-1 text-caption text-neg"
                            role="alert"
                        >
                            Không làm mới được trạng thái phân loại.
                        </p>
                    )}
                </div>
            )}
        </section>
    );
}
