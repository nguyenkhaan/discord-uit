import { MessagesSquare } from 'lucide-react';
import type { ReactNode } from 'react';

import { Button } from '@/components/common/Button';
import { EmptyState } from '@/components/common/EmptyState';
import { Notice } from '@/components/common/Notice';
import { Skeleton } from '@/components/common/Skeleton';

interface ForumListStatesProps {
    isLoading: boolean;
    isError: boolean;
    isEmpty: boolean;
    emptyMessage: string;
    emptyAction?: ReactNode;
    onRetry: () => void;
    hasMore: boolean;
    isLoadingMore: boolean;
    onLoadMore: () => void;
    children: ReactNode;
}

/** Hàng bài viết giả khi đang tải, giữ đúng nhịp của `.frow`. */
function ForumPostSkeleton() {
    return (
        <div className="border-b border-line p-4">
            <div className="flex items-center gap-2">
                <Skeleton className="size-6 rounded-full" />
                <Skeleton className="h-3.5 w-40" />
            </div>
            <Skeleton className="mt-3 h-5 w-3/4" />
            <Skeleton className="mt-2 h-4 w-full" />
            <div className="mt-3 flex gap-2">
                <Skeleton className="h-9 w-16 rounded-full" />
                <Skeleton className="h-9 w-16 rounded-full" />
                <Skeleton className="h-9 w-24 rounded-full" />
            </div>
        </div>
    );
}

/** Khung danh sách bài: đang tải, lỗi, trống và nút tải thêm. */
export function ForumListStates({
    isLoading,
    isError,
    isEmpty,
    emptyMessage,
    emptyAction,
    onRetry,
    hasMore,
    isLoadingMore,
    onLoadMore,
    children,
}: ForumListStatesProps) {
    if (isLoading) {
        return (
            <div aria-busy="true" aria-label="Đang tải bài viết">
                {[0, 1, 2].map((key) => (
                    <ForumPostSkeleton key={key} />
                ))}
            </div>
        );
    }

    if (isError) {
        return (
            <Notice tone="neg" className="items-center justify-between">
                <span>Không tải được danh sách bài viết.</span>
                <Button onClick={onRetry} size="sm" variant="secondary">
                    Thử lại
                </Button>
            </Notice>
        );
    }

    return (
        <>
            {isEmpty ? (
                <EmptyState
                    icon={
                        <MessagesSquare
                            size={28}
                            strokeWidth={1.6}
                            aria-hidden="true"
                        />
                    }
                    title={emptyMessage}
                    action={emptyAction}
                />
            ) : (
                <div className="flex flex-col">{children}</div>
            )}
            {hasMore && (
                <div className="mt-4 flex justify-center">
                    <Button
                        disabled={isLoadingMore}
                        onClick={onLoadMore}
                        variant="secondary"
                    >
                        {isLoadingMore ? 'Đang tải…' : 'Xem thêm'}
                    </Button>
                </div>
            )}
        </>
    );
}
