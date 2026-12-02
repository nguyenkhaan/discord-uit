import { ArrowRight } from 'lucide-react';
import type { PropsWithChildren, ReactNode } from 'react';
import { Link } from 'react-router-dom';

import { cn } from '@/lib/utils';

import type { RichText } from '../dashboard.type';

/** Khung card có tiêu đề + link "Xem tất cả" — dùng cho mọi khối trên trang chủ */
interface SectionCardProps extends PropsWithChildren {
    title: string;
    viewAllTo?: string;
    className?: string;
}

export function SectionCard({ title, viewAllTo, className, children }: SectionCardProps) {
    return (
        <section className={cn('rounded-2xl border border-line bg-surface p-4 sm:p-5', className)}>
            <div className="mb-3 flex items-center justify-between gap-3">
                <h2 className="min-w-0 truncate text-lg font-semibold text-heading" title={title}>{title}</h2>
                {viewAllTo && (
                    <Link
                        to={viewAllTo}
                        className="inline-flex shrink-0 items-center gap-1 rounded-md text-sm font-medium text-brand hover:text-brand-active focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-focus"
                    >
                        Xem tất cả
                        <ArrowRight aria-hidden="true" className="size-4" />
                    </Link>
                )}
            </div>
            {children}
        </section>
    );
}

/** Hiển thị mảng RichText, phần nào bold thì in đậm */
export function RichTextView({ parts }: { parts: RichText }) {
    return (
        <>
            {parts.map((part, index) =>
                part.bold ? (
                    <strong key={index} className="font-semibold text-heading">
                        {part.text}
                    </strong>
                ) : (
                    <span key={index}>{part.text}</span>
                )
            )}
        </>
    );
}

/** Avatar tròn: có ảnh thì hiện ảnh, không thì hiện chữ cái đầu (VD: Nguyễn Minh → NM) */
export function PersonAvatar({ name, src, className }: { name: string; src?: string; className?: string }) {
    const words = name.trim().split(/\s+/);
    const initials = (words[0][0] + (words.length > 1 ? words[words.length - 1][0] : '')).toUpperCase();

    if (src) {
        return <img src={src} alt={name} className={cn('size-11 shrink-0 rounded-full object-cover', className)} />;
    }

    return (
        <span
            aria-hidden="true"
            className={cn('grid size-11 shrink-0 place-items-center rounded-full bg-brand-subtle text-sm font-semibold text-brand', className)}
        >
            {initials}
        </span>
    );
}

/** Trạng thái chung của một khối: đang tải (skeleton), lỗi, trống; còn lại hiện nội dung */
interface DashboardCardStateProps {
    isPending: boolean;
    isError: boolean;
    isEmpty: boolean;
    emptyText: string;
    /** Số dòng skeleton khi đang tải */
    rows?: number;
    children: ReactNode;
}

export function DashboardCardState({
    isPending,
    isError,
    isEmpty,
    emptyText,
    rows = 3,
    children,
}: DashboardCardStateProps) {
    if (isPending) {
        return (
            <div aria-busy="true" className="space-y-2">
                {Array.from({ length: rows }, (_, index) => (
                    <div key={index} className="h-14 animate-pulse rounded-xl bg-surface-subtle" />
                ))}
            </div>
        );
    }
    if (isError) {
        return (
            <p className="rounded-xl bg-danger-subtle px-3 py-3 text-sm text-feedback-danger" role="alert">
                Không tải được dữ liệu. Vui lòng thử lại sau.
            </p>
        );
    }
    if (isEmpty) {
        return <p className="rounded-xl bg-surface-subtle px-3 py-6 text-center text-sm text-muted">{emptyText}</p>;
    }
    return <>{children}</>;
}
