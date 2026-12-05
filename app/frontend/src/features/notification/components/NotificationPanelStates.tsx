import { Inbox, RefreshCw } from 'lucide-react';

import { Button } from '@/components/common/Button';

export function NotificationLoadingState() {
    return (
        <div aria-label="Đang tải thông báo" role="status">
            {[0, 1, 2].map((item) => (
                <div
                    className="animate-pulse border-b border-rule bg-surface px-3 py-3 last:border-b-0"
                    key={item}
                >
                    <div className="flex gap-2.5">
                        <div className="size-5 rounded bg-raised" />
                        <div className="flex-1 space-y-2">
                            <div className="h-3 w-2/5 rounded bg-raised" />
                            <div className="h-3 w-full rounded bg-raised" />
                            <div className="h-3 w-3/4 rounded bg-raised" />
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}

export function NotificationErrorState({ onRetry }: { onRetry: () => void }) {
    return (
        <div
            className="grid place-items-center px-5 py-8 text-center"
            role="alert"
        >
            <RefreshCw className="size-8 text-muted" />
            <p className="mt-3 font-semibold text-strong">
                Không thể tải thông báo
            </p>
            <p className="mt-1 text-label text-muted">
                Kiểm tra kết nối rồi thử lại.
            </p>
            <Button
                className="mt-4"
                onClick={onRetry}
                size="md"
                variant="secondary"
            >
                Thử lại
            </Button>
        </div>
    );
}

export function NotificationEmptyState() {
    return (
        <div
            className="grid place-items-center px-5 py-8 text-center"
            role="status"
        >
            <span className="grid size-10 place-items-center rounded-lg border border-rule bg-surface text-muted">
                <Inbox className="size-5" strokeWidth={1.6} />
            </span>
            <p className="mt-3 font-semibold text-strong">Chưa có thông báo</p>
            <p className="mt-1 max-w-60 text-label text-muted">
                Cập nhật về máy chủ, tài liệu và diễn đàn sẽ xuất hiện tại đây.
            </p>
        </div>
    );
}
