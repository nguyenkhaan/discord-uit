import { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { EmptyState } from '@/components/common/EmptyState';
import { Pill } from '@/components/common/Pill';
import { Skeleton } from '@/components/common/Skeleton';
import { DocumentThumb } from '@/features/documents/components/DocumentThumb';
import { useMySubmissionsQuery } from '@/features/documents/document.hooks';
import { cn } from '@/lib/utils';

export function MyDocumentsTab() {
    const query = useMySubmissionsQuery();
    const [params] = useSearchParams();
    const highlightedId = params.get('submissionId');

    useEffect(() => {
        if (!highlightedId || !query.data?.length) return;
        const element = document.getElementById(
            `my-submission-${highlightedId}`
        );
        element?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, [highlightedId, query.data]);

    if (query.isPending) return <Skeleton className="h-32" />;
    if (query.isError)
        return (
            <div role="alert" className="text-neg">
                Không tải được tài liệu.{' '}
                <button
                    type="button"
                    onClick={() => void query.refetch()}
                    className="underline"
                >
                    Thử lại
                </button>
            </div>
        );
    if (!query.data.length)
        return (
            <EmptyState
                title="Chưa có tài liệu"
                description="Tài liệu bạn gửi sẽ xuất hiện tại đây."
                action={
                    <Link
                        className="text-label font-semibold text-accent-ink"
                        to="/documents/upload"
                    >
                        Tải tài liệu lên
                    </Link>
                }
            />
        );
    return (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {query.data.map((item) => {
                const isHighlighted =
                    Boolean(highlightedId) &&
                    item.submissionId === highlightedId;
                return (
                    <article
                        key={item.submissionId}
                        id={
                            item.submissionId
                                ? `my-submission-${item.submissionId}`
                                : undefined
                        }
                        data-highlighted={isHighlighted ? 'true' : undefined}
                        className={cn(
                            'flex gap-3 rounded-xl border bg-surface p-4 transition-colors',
                            isHighlighted
                                ? 'border-accent bg-accent-soft/40 ring-2 ring-accent-soft'
                                : 'border-line'
                        )}
                    >
                    <DocumentThumb
                        fileName={item.fileName}
                        title={item.title}
                        label=""
                        className="w-16 shrink-0"
                    />
                    <div className="min-w-0">
                        <h2 className="font-semibold text-strong">
                            {item.visibilityStatus === 'PUBLIC' && item.slug ? (
                                <Link
                                    className="hover:text-accent-ink"
                                    to={`/documents/${item.slug}`}
                                >
                                    {item.title}
                                </Link>
                            ) : (
                                item.title
                            )}
                        </h2>
                        <Pill
                            tone={
                                item.visibilityStatus === 'REMOVED'
                                    ? 'neg'
                                    : item.submissionStatus === 'APPROVED'
                                      ? 'pos'
                                      : item.submissionStatus === 'REJECTED'
                                        ? 'neg'
                                        : 'warn'
                            }
                        >
                            {item.visibilityStatus === 'REMOVED'
                                ? 'Đã gỡ'
                                : item.submissionStatus === 'APPROVED'
                                  ? 'Đã duyệt'
                                  : item.submissionStatus === 'REJECTED'
                                    ? 'Bị từ chối'
                                    : 'Chờ duyệt'}
                        </Pill>
                        {item.rejectionReason && (
                            <p className="mt-2 text-caption text-muted">
                                {item.rejectionReason}
                            </p>
                        )}
                        {item.submissionStatus === 'REJECTED' && (
                            <Link
                                className="mt-2 block text-label font-semibold text-accent-ink"
                                to="/documents/upload"
                            >
                                Gửi lại tài liệu
                            </Link>
                        )}
                    </div>
                </article>
                );
            })}
        </div>
    );
}
