import { UserAvatar } from '@/components/common/UserAvatar';
import { formatForumTime } from '@/features/forum/forum.utils';

interface ForumAuthorProps {
    name: string | undefined;
    anonymous: boolean | undefined;
    createdAt: string | undefined;
}

/** Tác giả và thời gian đăng; bài ẩn danh chỉ hiện biệt danh với avatar "?". */
export function ForumAuthor({ name, anonymous, createdAt }: ForumAuthorProps) {
    const displayName = name || 'Thành viên';

    return (
        <p className="flex min-w-0 items-center gap-2 text-label text-faint">
            <UserAvatar
                name={displayName}
                size={28}
                anonymous={anonymous}
                className={anonymous ? 'text-caption' : undefined}
            />
            <span className="truncate font-semibold text-strong">
                {displayName}
            </span>
            {anonymous && (
                <span className="inline-flex h-5 shrink-0 items-center rounded-full bg-raised px-2 text-caption font-semibold text-muted">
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
