import { Pill } from '@/components/common/Pill';
import { FORUM_POST_STATUS_META } from '@/features/forum/forum.status';
import type { ForumPostStatus } from '@/features/forum/forum.type';
export function ForumPostStatusBadge({
    status,
    className,
}: {
    status: ForumPostStatus;
    className?: string;
}) {
    return (
        <Pill
            className={className}
            tone={
                status === 'APPROVED'
                    ? 'pos'
                    : status === 'REJECTED'
                      ? 'neg'
                      : status === 'PENDING_REVIEW'
                        ? 'warn'
                        : 'neutral'
            }
        >
            {FORUM_POST_STATUS_META[status].label}
        </Pill>
    );
}
