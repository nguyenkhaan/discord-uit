import type { ReactNode } from 'react';

import { Pill } from '@/components/common/Pill';
import {
    adminDotVariants,
    adminTextToneVariants,
} from '@/features/admin/components/adminVariants';
import type { AdminTone } from '@/features/admin/admin.type';
import { cn } from '@/lib/utils';

export function AdminBadge({
    tone,
    children,
    withDot = false,
    className,
}: {
    tone: AdminTone;
    children: ReactNode;
    withDot?: boolean;
    className?: string;
}) {
    const mapped =
        tone === 'success'
            ? 'pos'
            : tone === 'danger'
              ? 'neg'
              : tone === 'warning'
                ? 'warn'
                : tone === 'info'
                  ? 'info'
                  : 'neutral';
    return (
        <Pill
            tone={mapped}
            className={cn(
                tone === 'violet' && 'bg-violet-subtle text-feedback-violet',
                className
            )}
        >
            {withDot && (
                <span
                    aria-hidden="true"
                    className="size-1.5 rounded-full bg-current"
                />
            )}
            {children}
        </Pill>
    );
}

interface AdminStatusTextProps {
    tone: AdminTone;
    children: ReactNode;
    className?: string;
}

/** Trạng thái dạng chấm màu + chữ cùng tông, không chỉ dựa vào màu */
export function AdminStatusText({
    tone,
    children,
    className,
}: AdminStatusTextProps) {
    return (
        <span
            className={cn(
                'inline-flex items-center gap-2 whitespace-nowrap text-sm',
                adminTextToneVariants({ tone }),
                className
            )}
        >
            <span aria-hidden="true" className={adminDotVariants({ tone })} />
            {children}
        </span>
    );
}
