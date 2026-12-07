import { Phone } from 'lucide-react';
import { Link } from 'react-router-dom';

import { buttonVariants } from '@/components/common/buttonVariants';
import { Card } from '@/components/common/Card';
import { EmptyState } from '@/components/common/EmptyState';
import { Pill } from '@/components/common/Pill';
import { PlaceholderPic } from '@/components/common/PlaceholderPic';
import { Skeleton } from '@/components/common/Skeleton';
import { useCallDuration } from '@/features/call/hooks/useCallDuration';
import type { HomeActiveCall } from '@/features/dashboard/dashboard.type';
import { DocumentThumb } from '@/features/documents/components/DocumentThumb';
import type { DocumentSubmission } from '@/features/documents/document.type';
import type { MyForumPost } from '@/features/forum/forum.type';
import type { ServerResponse } from '@/features/server/server.type';
import { cn } from '@/lib/utils';

/** Thẻ server đang có cuộc gọi (U01 aside). */
export function HomeLiveCallCard({
    server,
    activeCall,
}: {
    server: ServerResponse;
    activeCall?: HomeActiveCall;
}) {
    const seed = server.id ?? server.name ?? 'server';
    const duration = useCallDuration(activeCall?.startedAt);
    const callSummary =
        activeCall?.participantCount != null
            ? `${activeCall.participantCount} người đang gọi${duration ? ` · ${duration}` : ''}`
            : duration
              ? `Đang có cuộc gọi · ${duration}`
              : 'Đang có cuộc gọi';
    return (
        <Card padding="none" className="overflow-hidden">
            <PlaceholderPic seed={seed} className="h-[110px] w-full" />
            <div className="-mt-6 px-4 pb-4">
                <div className="flex items-end">
                    {server.groupImageUrl ? (
                        <img
                            alt=""
                            src={server.groupImageUrl}
                            className="relative box-content size-12 rounded-[13px] border-4 border-surface object-cover"
                        />
                    ) : (
                        <PlaceholderPic
                            seed={seed}
                            variant="server"
                            className="relative box-content size-12 rounded-[13px] border-4 border-surface"
                        />
                    )}
                    <span className="mb-1 ml-auto inline-flex h-5 items-center rounded-[5px] bg-neg-fill px-[7px] text-[10.5px] font-extrabold tracking-[.04em] text-white">
                        LIVE
                    </span>
                </div>
                <p className="mt-2 truncate font-semibold text-strong">
                    {server.name}
                </p>
                <p className="text-caption text-faint tabular-nums">
                    {callSummary}
                </p>
                <div className="mt-3 flex">
                    <Link
                        to={`/servers/${server.id}/call`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={buttonVariants({
                            size: 'sm',
                            shape: 'pill',
                            className: 'ml-auto',
                        })}
                    >
                        <Phone size={14} strokeWidth={1.6} aria-hidden="true" />
                        Tham gia
                    </Link>
                </div>
            </div>
        </Card>
    );
}

const SUBMISSION_STATUS = {
    APPROVED: { tone: 'pos', label: 'Đã duyệt' },
    REJECTED: { tone: 'neg', label: 'Bị từ chối' },
} as const;

function submissionStatus(status: DocumentSubmission['submissionStatus']) {
    return status === 'APPROVED' || status === 'REJECTED'
        ? SUBMISSION_STATUS[status]
        : ({ tone: 'warn', label: 'Chờ duyệt' } as const);
}

function postStatusLine(post: MyForumPost) {
    if (post.status === 'REJECTED' || post.status === 'REMOVED') {
        const label = post.status === 'REMOVED' ? 'Đã bị gỡ' : 'Bị từ chối';
        return {
            text: post.moderationReason
                ? `${label} · ${post.moderationReason}`
                : label,
            tone: 'text-neg',
        };
    }
    return post.status === 'APPROVED'
        ? { text: 'Đã duyệt', tone: 'text-pos' }
        : { text: 'Chờ duyệt', tone: 'text-warn' };
}

/** "Nội dung của tôi": tài liệu đã gửi và bài viết, kèm trạng thái duyệt. */
export function HomeMyContent({
    submissions,
    posts,
    isPending,
    isError,
}: {
    submissions: DocumentSubmission[];
    posts: MyForumPost[];
    isPending: boolean;
    isError: boolean;
}) {
    return (
        <section aria-labelledby="home-my-content">
            <h2
                id="home-my-content"
                className="mb-3 text-section font-semibold text-strong"
            >
                Nội dung của tôi
            </h2>
            {isPending ? (
                <div className="flex flex-col gap-3">
                    {[0, 1, 2].map((key) => (
                        <div key={key} className="flex items-center gap-3">
                            <Skeleton className="h-[53px] w-10" />
                            <Skeleton className="h-4 flex-1" />
                        </div>
                    ))}
                </div>
            ) : isError ? (
                <p className="text-label text-neg">
                    Không thể tải nội dung của bạn.
                </p>
            ) : submissions.length === 0 && posts.length === 0 ? (
                <EmptyState title="Chưa có nội dung" />
            ) : (
                <ul>
                    {submissions.slice(0, 3).map((item) => {
                        const status = submissionStatus(item.submissionStatus);
                        return (
                            <li
                                key={item.submissionId ?? item.documentId}
                                className="flex items-center gap-3 py-2"
                            >
                                <DocumentThumb
                                    fileName={item.fileName}
                                    title={item.title}
                                    label=""
                                    className="w-10"
                                />
                                <span className="line-clamp-2 min-w-0 flex-1 text-caption font-medium text-strong">
                                    {item.title}
                                </span>
                                <Pill tone={status.tone}>{status.label}</Pill>
                            </li>
                        );
                    })}
                    {posts.slice(0, 3).map((post) => {
                        const status = postStatusLine(post);
                        return (
                            <li key={post.id}>
                                <Link
                                    to={`/forum/${post.id}`}
                                    className="flex items-center gap-3 rounded-lg py-2 focus-visible:outline-2 focus-visible:outline-accent"
                                >
                                    <PlaceholderPic
                                        seed={post.id ?? post.title ?? ''}
                                        className="size-10 rounded-lg"
                                    />
                                    <span className="flex min-w-0 flex-1 flex-col">
                                        <span className="truncate text-caption font-medium text-strong">
                                            {post.title}
                                        </span>
                                        <span
                                            className={cn(
                                                'truncate text-caption',
                                                status.tone
                                            )}
                                        >
                                            {status.text}
                                        </span>
                                    </span>
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            )}
        </section>
    );
}
