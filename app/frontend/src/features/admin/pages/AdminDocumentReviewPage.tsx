import {
    AlertTriangle,
    ArrowLeft,
    ChevronLeft,
    ChevronRight,
    FileText,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { renderAsync } from 'docx-preview';

import { Button } from '@/components/common/Button';
import { Skeleton } from '@/components/common/Skeleton';
import { UserAvatar } from '@/components/common/UserAvatar';
import { AdminBadge } from '@/features/admin/components/AdminBadge';
import { AdminDocumentEditPanel } from '@/features/admin/components/AdminDocumentEditPanel';
import {
    formatAdminAge,
    formatAdminDate,
    formatAdminTime,
} from '@/features/admin/admin.utils';
import {
    DOCUMENT_STATUS_LABELS,
    getCurrentDocumentStatus,
    getDocumentStatusTone,
} from '@/features/admin/admin-document-status.utils';
import { formatFileSize } from '@/features/documents/document.format';
import {
    useAdminDocumentClassificationQuery,
    useAdminDocumentPreviewQuery,
    useAdminSubmissionsQuery,
} from '@/features/documents/document.hooks';
import {
    useAdminCollectionsQuery,
    useAdminTagsQuery,
} from '@/features/taxonomy/taxonomy.hooks';
import type { DocumentPreview } from '@/features/documents/document.type';
import type { ReactNode } from 'react';

const PAGE_FRAME_CLASS =
    'h-full min-h-[640px] w-full max-w-[1040px] overflow-hidden rounded bg-white shadow-e3';

function MetadataRow({ label, value }: { label: string; value: ReactNode }) {
    return (
        <div className="flex items-center gap-4 border-b border-rule py-[7px] text-label last:border-b-0">
            <span className="shrink-0 text-faint">{label}</span>
            <span className="ml-auto min-w-0 truncate text-right text-strong">
                {value}
            </span>
        </div>
    );
}

function TextPreview({ url }: { url: string }) {
    const [content, setContent] = useState('');
    const [error, setError] = useState(false);
    useEffect(() => {
        let active = true;
        void fetch(url)
            .then((response) => {
                if (!response.ok) throw new Error('preview failed');
                return response.text();
            })
            .then((value) => {
                if (active) setContent(value);
            })
            .catch(() => {
                if (active) setError(true);
            });
        return () => {
            active = false;
        };
    }, [url]);
    return error ? (
        <p className="p-6 text-label text-neg">Không đọc được nội dung TXT.</p>
    ) : (
        <pre className="min-h-full whitespace-pre-wrap p-10 text-left text-body leading-6 text-[#1F2937]">
            {content}
        </pre>
    );
}

function DocumentViewer({ preview }: { preview: DocumentPreview }) {
    const containerRef = useRef<HTMLDivElement>(null);
    const extension = preview.fileName.split('.').pop()?.toLowerCase();
    useEffect(() => {
        if (extension !== 'docx' || !containerRef.current) return;
        const container = containerRef.current;
        container.replaceChildren();
        let active = true;
        void fetch(preview.previewUrl)
            .then((response) => {
                if (!response.ok) throw new Error('preview failed');
                return response.blob();
            })
            .then((blob) => {
                if (active) {
                    return renderAsync(blob, container, undefined, {
                        breakPages: true,
                        inWrapper: true,
                    });
                }
                return undefined;
            })
            .catch(() => {
                if (active) container.textContent = 'Không thể hiển thị DOCX.';
            });
        return () => {
            active = false;
            container.replaceChildren();
        };
    }, [extension, preview.previewUrl]);

    if (extension === 'pdf') {
        return (
            <iframe
                className="block h-full min-h-[640px] w-full border-0"
                src={preview.previewUrl}
                title={`Xem trước ${preview.fileName}`}
            />
        );
    }
    if (extension === 'docx') {
        return (
            <div
                className="h-full overflow-auto bg-white px-11 py-10 text-[#1F2937]"
                ref={containerRef}
            />
        );
    }
    if (extension === 'txt') {
        return (
            <div className="h-full overflow-auto bg-white">
                <TextPreview key={preview.previewUrl} url={preview.previewUrl} />
            </div>
        );
    }
    return (
        <div className="grid h-full min-h-[640px] place-items-center p-8 text-center">
            <div>
                <FileText
                    aria-hidden="true"
                    className="mx-auto text-[#9CA3AF]"
                    size={44}
                    strokeWidth={1.4}
                />
                <p className="mt-4 text-label text-[#4B5563]">
                    Định dạng này chưa có trình xem trực tiếp.
                </p>
            </div>
        </div>
    );
}

function PreviewPane({ preview }: { preview: DocumentPreview | undefined }) {
    return (
        <div className="flex min-h-[62vh] min-w-0 flex-1 justify-center overflow-auto bg-sunken p-6 xl:min-h-0">
            {preview ? (
                <div className={PAGE_FRAME_CLASS}>
                    <DocumentViewer preview={preview} />
                </div>
            ) : (
                <div className="grid w-full place-items-center text-label text-muted">
                    Đang tải preview…
                </div>
            )}
        </div>
    );
}

function NotFound() {
    return (
        <section className="grid min-h-[60vh] place-items-center p-12 text-center">
            <div>
                <FileText
                    aria-hidden="true"
                    className="mx-auto text-faint"
                    size={40}
                    strokeWidth={1.4}
                />
                <h1 className="mt-4 text-title text-strong">
                    Không tìm thấy tài liệu
                </h1>
                <Link
                    className="mt-5 inline-flex items-center gap-1.5 text-label text-accent-ink hover:underline"
                    to="/admin/documents/list"
                >
                    <ArrowLeft aria-hidden="true" size={14} strokeWidth={1.6} />
                    Quay lại danh sách
                </Link>
            </div>
        </section>
    );
}

export default function AdminDocumentReviewPage() {
    const { documentId } = useParams<{ documentId: string }>();
    const navigate = useNavigate();
    const submissionsQuery = useAdminSubmissionsQuery();
    const collectionsQuery = useAdminCollectionsQuery();
    const tagsQuery = useAdminTagsQuery();
    const submission = submissionsQuery.data?.find(
        (item) =>
            item.submissionId === documentId || item.documentId === documentId
    );
    const classificationQuery = useAdminDocumentClassificationQuery(
        submission?.submissionId,
        submission?.submissionStatus === 'PENDING_PROCESSING'
    );
    const classificationStatus = classificationQuery.data?.status;
    const refreshAdminQueue = submissionsQuery.refetch;
    useEffect(() => {
        if (classificationStatus !== undefined) void refreshAdminQueue();
    }, [classificationStatus, refreshAdminQueue]);
    const previewQuery = useAdminDocumentPreviewQuery(submission?.submissionId);
    const reviewQueue = useMemo(
        () =>
            (submissionsQuery.data ?? []).filter(
                (item) =>
                    item.submissionStatus === 'PENDING_REVIEW' &&
                    item.visibilityStatus !== 'REMOVED'
            ),
        [submissionsQuery.data]
    );
    const queueIndex = reviewQueue.findIndex(
        (item) => item.submissionId === submission?.submissionId
    );

    if (submissionsQuery.isLoading) {
        return (
            <div
                aria-label="Đang tải tài liệu"
                className="flex min-h-[70vh] flex-col gap-4 p-6 xl:flex-row"
                role="status"
            >
                <Skeleton className="min-h-[60vh] flex-1" />
                <Skeleton className="h-[60vh] w-full xl:w-[420px]" />
            </div>
        );
    }
    if (submissionsQuery.isError) {
        return (
            <section
                className="grid min-h-[60vh] place-items-center p-10 text-center"
                role="alert"
            >
                <div>
                    <AlertTriangle
                        aria-hidden="true"
                        className="mx-auto text-neg"
                        size={32}
                        strokeWidth={1.6}
                    />
                    <p className="mt-3 text-label text-neg">
                        Không tải được thông tin tài liệu.
                    </p>
                    <Button
                        className="mt-4"
                        onClick={() => void submissionsQuery.refetch()}
                        variant="secondary"
                    >
                        Thử lại
                    </Button>
                </div>
            </section>
        );
    }
    if (!submission) return <NotFound />;

    const currentSubmission = submission;
    const currentStatus = getCurrentDocumentStatus(currentSubmission);
    const statusAge = formatAdminAge(currentSubmission.submittedAt);
    const nextPending =
        queueIndex >= 0 ? reviewQueue[queueIndex + 1] : reviewQueue[0];
    const queueLabel =
        queueIndex >= 0
            ? `${queueIndex + 1} / ${reviewQueue.length}`
            : reviewQueue.length > 0
              ? `Còn ${reviewQueue.length} chờ duyệt`
              : '0 / 0';
    const submitter = currentSubmission.submittedBy ?? 'Không xác định';

    return (
        <div className="-my-6 flex min-h-[calc(100dvh-3.5rem)] w-full flex-col overflow-hidden bg-surface lg:my-0 lg:rounded-2xl lg:border lg:border-card lg:shadow-e1 xl:h-[calc(100dvh-5rem)] xl:min-h-0">
            <header className="flex min-h-[52px] shrink-0 flex-wrap items-center gap-3 border-b border-line px-5 py-2 md:px-6">
                <Link
                    className="inline-flex items-center gap-1.5 text-caption text-muted hover:text-strong"
                    to="/admin/documents/list?status=PENDING_REVIEW"
                >
                    <ArrowLeft aria-hidden="true" size={14} strokeWidth={1.6} />
                    Hàng đợi
                </Link>
                <h1 className="min-w-0 flex-1 truncate text-label font-semibold text-strong">
                    {currentSubmission.title}
                </h1>
                <AdminBadge tone={getDocumentStatusTone(currentStatus)}>
                    {DOCUMENT_STATUS_LABELS[currentStatus]}
                    {statusAge && currentStatus === 'PENDING_REVIEW'
                        ? ` · ${statusAge}`
                        : ''}
                </AdminBadge>
                <div className="flex items-center gap-2">
                    <span className="text-caption whitespace-nowrap text-faint tabular-nums">
                        {queueLabel}
                    </span>
                    <Button
                        aria-label="Tài liệu trước trong hàng đợi"
                        disabled={queueIndex <= 0}
                        onClick={() =>
                            navigate(
                                `/admin/documents/${reviewQueue[queueIndex - 1]?.submissionId}`
                            )
                        }
                        size="icon"
                        variant="secondary"
                    >
                        <ChevronLeft
                            aria-hidden="true"
                            size={14}
                            strokeWidth={1.6}
                        />
                    </Button>
                    <Button
                        aria-label={
                            queueIndex >= 0
                                ? 'Tài liệu tiếp theo trong hàng đợi'
                                : 'Mở tài liệu chờ duyệt tiếp theo'
                        }
                        disabled={!nextPending}
                        onClick={() =>
                            nextPending &&
                            navigate(
                                `/admin/documents/${nextPending.submissionId}`
                            )
                        }
                        size="icon"
                        variant="secondary"
                    >
                        <ChevronRight
                            aria-hidden="true"
                            size={14}
                            strokeWidth={1.6}
                        />
                    </Button>
                </div>
            </header>

            <div className="flex min-h-0 flex-1 flex-col xl:flex-row">
                {previewQuery.isLoading ? (
                    <div className="grid min-h-[62vh] flex-1 place-items-center bg-sunken p-6 xl:min-h-0">
                        <Skeleton className="h-full min-h-[640px] w-full max-w-[1040px]" />
                    </div>
                ) : previewQuery.isError ? (
                    <div className="grid min-h-[62vh] flex-1 place-items-center bg-sunken p-8 text-center xl:min-h-0">
                        <p className="text-label text-neg" role="alert">
                            Không tạo được preview URL.
                        </p>
                    </div>
                ) : (
                    <PreviewPane preview={previewQuery.data} />
                )}

                <aside className="flex w-full shrink-0 flex-col gap-4 overflow-y-auto border-t border-line bg-surface px-6 py-5 xl:w-[420px] xl:border-t-0 xl:border-l">
                    <div className="flex flex-col">
                        <MetadataRow
                            label="Người gửi"
                            value={
                                <span className="inline-flex items-center gap-1.5 align-middle">
                                    <UserAvatar name={submitter} size={18} />
                                    <span className="min-w-0 truncate">
                                        {submitter}
                                    </span>
                                </span>
                            }
                        />
                        <MetadataRow
                            label="Tên file"
                            value={
                                <span className="font-mono text-caption">
                                    {currentSubmission.fileName}
                                </span>
                            }
                        />
                        <MetadataRow
                            label="Kích thước · Số trang"
                            value={
                                <span
                                    className="tabular-nums"
                                    title="API chưa trả số trang"
                                >
                                    {formatFileSize(
                                        currentSubmission.sizeBytes
                                    )}{' '}
                                    · —
                                </span>
                            }
                        />
                        <MetadataRow
                            label="Thời gian gửi"
                            value={`${formatAdminDate(currentSubmission.submittedAt)} ${formatAdminTime(currentSubmission.submittedAt)}`}
                        />
                    </div>

                    <AdminDocumentEditPanel
                        key={currentSubmission.submissionId}
                        classification={classificationQuery.data}
                        collections={collectionsQuery.data?.items ?? []}
                        isClassificationError={classificationQuery.isError}
                        isClassificationLoading={classificationQuery.isLoading}
                        isTaxonomyError={
                            collectionsQuery.isError || tagsQuery.isError
                        }
                        isTaxonomyLoading={
                            collectionsQuery.isLoading || tagsQuery.isLoading
                        }
                        onRetryClassification={() =>
                            void classificationQuery.refetch()
                        }
                        onRetryTaxonomy={() => {
                            void collectionsQuery.refetch();
                            void tagsQuery.refetch();
                        }}
                        submission={currentSubmission}
                        tags={tagsQuery.data?.items ?? []}
                    />
                </aside>
            </div>
        </div>
    );
}
