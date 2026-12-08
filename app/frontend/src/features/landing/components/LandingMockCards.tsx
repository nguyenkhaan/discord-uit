import { ArrowUp, MessageCircle } from 'lucide-react';
import type { ReactNode } from 'react';

import { PlaceholderPic } from '@/components/common/PlaceholderPic';
import { UserAvatar } from '@/components/common/UserAvatar';
import {
    DocumentPageThumb,
    type DocumentPageKind,
} from '@/components/common/DocumentPageThumb';
import { cn } from '@/lib/utils';

/**
 * Thẻ minh hoạ nổi (`.lp-card.th-light`): luôn dùng bảng màu sáng, đặt tuyệt đối
 * theo toạ độ thiết kế qua `className` (left/top/rotate/z/width).
 */
export function MockCard({
    className,
    children,
}: {
    className?: string;
    children: ReactNode;
}) {
    return (
        <div
            className={cn(
                'lp-card-hover theme-light absolute overflow-hidden rounded-2xl border border-line bg-surface text-default shadow-l',
                className
            )}
        >
            {children}
        </div>
    );
}

export function LiveTag({
    children,
    className,
}: {
    children: ReactNode;
    className?: string;
}) {
    return (
        <span
            className={cn(
                'inline-flex h-5 items-center gap-1.5 whitespace-nowrap rounded-[5px] bg-neg-fill px-[7px] text-[10.5px] font-extrabold tracking-[.04em] text-white',
                className
            )}
        >
            <span
                aria-hidden="true"
                className="lp-live-dot relative inline-block size-1.5 rounded-full bg-white"
            />
            {children}
        </span>
    );
}

/** Nút bình chọn / bình luận dạng viên thuốc (`.act`, `.act.vote.on`). */
export function MockAction({
    kind,
    count,
    active = false,
    className,
    iconSize = 13,
}: {
    kind: 'vote' | 'comment';
    count: number;
    active?: boolean;
    className?: string;
    iconSize?: number;
}) {
    const Icon = kind === 'vote' ? ArrowUp : MessageCircle;
    return (
        <span
            className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-3 text-label',
                active
                    ? 'border-transparent bg-accent-soft text-accent-ink'
                    : 'border-line bg-surface text-muted',
                className
            )}
        >
            <Icon size={iconSize} strokeWidth={1.6} aria-hidden="true" />
            {kind === 'vote' ? (
                <b
                    className={cn(
                        'font-semibold tabular-nums',
                        active ? 'text-accent-ink' : 'text-strong'
                    )}
                >
                    {count}
                </b>
            ) : (
                count
            )}
        </span>
    );
}

const MEMBER_HUES = [28, 205, 150] as const;

/** Thẻ server: ảnh bìa, ảnh server viền dày, tên và nhóm avatar thành viên. */
export function MockServerCard({
    className,
    hue,
    name,
    members,
    live,
}: {
    className?: string;
    hue: number;
    name: string;
    members: string;
    live?: string;
}) {
    return (
        <MockCard className={cn('w-[270px]', className)}>
            <div className="relative">
                <PlaceholderPic
                    seed={name}
                    hue={hue}
                    className="h-[104px] w-full"
                />
                {live && (
                    <LiveTag className="absolute top-2.5 left-2.5">
                        {live}
                    </LiveTag>
                )}
            </div>
            <div className="-mt-6 px-3.5 pb-3.5">
                <PlaceholderPic
                    seed={name}
                    hue={hue}
                    variant="server"
                    className="box-content size-12 rounded-[13px] border-4 border-surface"
                />
                <div className="mt-1.5 font-bold text-strong">{name}</div>
                <div className="mt-1.5 flex items-center gap-2 text-caption text-faint">
                    <span className="inline-flex">
                        {MEMBER_HUES.map((memberHue, index) => (
                            <UserAvatar
                                key={memberHue}
                                name={`member-${memberHue}`}
                                hue={memberHue}
                                size={22}
                                className={cn(
                                    'shadow-[0_0_0_2px_var(--surface)]',
                                    index > 0 && '-ml-2'
                                )}
                            />
                        ))}
                    </span>
                    {members}
                </div>
            </div>
        </MockCard>
    );
}

/** Thẻ bài viết diễn đàn (khu Diễn đàn của landing). */
export function MockPostCard({
    className,
    author,
    meta,
    title,
    excerpt,
    imageHue,
    authorHue,
    votes,
    comments,
    voted = true,
    anonymous = false,
}: {
    className?: string;
    author: string;
    meta: string;
    title: string;
    excerpt?: string;
    imageHue?: number;
    authorHue?: number;
    votes: number;
    comments: number;
    voted?: boolean;
    anonymous?: boolean;
}) {
    return (
        <MockCard className={cn('w-[300px]', className)}>
            <div className="flex items-center gap-2 px-3.5 py-3">
                <UserAvatar
                    name={author}
                    hue={authorHue}
                    size={28}
                    anonymous={anonymous}
                    className={cn(anonymous && 'text-caption')}
                />
                <div className="flex flex-col">
                    <span className="text-caption font-semibold text-strong">
                        {author}
                    </span>
                    <span className="text-caption text-faint">{meta}</span>
                </div>
                {anonymous && (
                    <span className="ml-auto inline-flex h-5 items-center rounded-full bg-raised px-2 text-caption font-semibold text-muted">
                        Ẩn danh
                    </span>
                )}
            </div>
            <div className="px-3.5 pb-2.5 text-body leading-[1.35] font-semibold text-strong">
                {title}
            </div>
            {imageHue !== undefined && (
                <PlaceholderPic
                    seed={title}
                    hue={imageHue}
                    className="h-[120px] w-full"
                />
            )}
            {excerpt && (
                <p className="px-3.5 pb-1 text-caption text-muted">{excerpt}</p>
            )}
            <div className="flex gap-1.5 px-3.5 py-2.5">
                <MockAction
                    kind="vote"
                    count={votes}
                    active={voted}
                    className="h-7"
                />
                <MockAction kind="comment" count={comments} className="h-7" />
            </div>
        </MockCard>
    );
}

/** Thẻ tài liệu có dải màu tiêu đề (khu Thư viện của landing). */
export function MockDocCard({
    className,
    hue,
    heading,
    kind,
    type,
    pages,
}: {
    className?: string;
    hue: number;
    heading: string;
    kind: DocumentPageKind;
    type: string;
    pages: string;
}) {
    return (
        <MockCard className={cn('w-[200px]', className)}>
            <div
                className="px-3.5 py-2.5 text-label font-bold text-white"
                style={{ background: `hsl(${hue} 55% 42%)` }}
            >
                {heading}
            </div>
            <div
                className="px-[18px] pt-3.5 pb-1.5"
                style={{ background: `hsl(${hue} 45% 92%)` }}
            >
                <DocumentPageThumb kind={kind} />
            </div>
            <div className="flex gap-1.5 px-3 py-2.5">
                <span className="inline-flex h-5 items-center rounded-full bg-raised px-2 text-caption font-semibold text-muted">
                    {type}
                </span>
                <span className="inline-flex h-5 items-center rounded-full bg-raised px-2 text-caption font-semibold text-muted tabular-nums">
                    {pages}
                </span>
            </div>
        </MockCard>
    );
}

/** Bong bóng tin nhắn nổi (`.lp-bubble`). */
export function MockBubble({
    className,
    author,
    authorHue,
    children,
}: {
    className?: string;
    author: string;
    authorHue: number;
    children: ReactNode;
}) {
    return (
        <div
            className={cn(
                'lp-card-hover theme-light absolute z-[4] flex items-center gap-2.5 rounded-full bg-surface py-2 pr-4 pl-2 text-label font-semibold text-default shadow-l',
                className
            )}
        >
            <UserAvatar name={author} hue={authorHue} size={28} />
            <span>{children}</span>
        </div>
    );
}
