import { VenetianMask } from 'lucide-react';

import { UserAvatar } from '@/components/common/UserAvatar';
import { formatForumTime } from '@/features/forum/forum.utils';

interface ForumAuthorProps {
    name: string | undefined;
    anonymous: boolean | undefined;
    createdAt: string | undefined;
}

/** Tác giả và thời gian đăng; ẩn danh hiện mặt nạ và biệt danh trong bài */
export function ForumAuthor({ name, anonymous, createdAt }: ForumAuthorProps) {
    const displayName = name || 'Thành viên';

    return (
        <p className="flex min-w-0 items-center gap-2 text-sm text-muted">
            {anonymous ? (
                <span
                    aria-hidden="true"
                    className="grid size-8 shrink-0 place-items-center rounded-full bg-heading text-on-brand"
                >
                    <VenetianMask className="size-4" />
                </span>
            ) : (
                <UserAvatar name={displayName} size="sm" />
            )}
            <span className="truncate font-semibold text-foreground-secondary">
                {displayName}
            </span>
            {anonymous && (
                <span className="shrink-0 rounded bg-surface-subtle px-1.5 py-0.5 text-xs text-muted">
                    Ẩn danh
                </span>
            )}
            {createdAt && (
                <>
                    <span aria-hidden="true">·</span>
                    <time className="shrink-0" dateTime={createdAt}>
                        {formatForumTime(createdAt)}
                    </time>
                </>
            )}
        </p>
    );
}
