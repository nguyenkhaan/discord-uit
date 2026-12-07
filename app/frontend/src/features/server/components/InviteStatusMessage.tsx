import type { LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Notice } from '@/components/common/Notice';
export function InviteStatusMessage({
    title,
    description,
    actionLabel = 'Về trang chủ',
    actionTo = '/home',
    tone = 'warn',
    icon: Icon,
}: {
    title: string;
    icon?: LucideIcon;
    description?: string;
    actionLabel?: string;
    actionTo?: string;
    tone?: 'warn' | 'neg' | 'info';
}) {
    return (
        <div className="space-y-4">
            <Notice
                tone={tone}
                icon={Icon ? <Icon size={16} aria-hidden="true" /> : undefined}
            >
                <span>
                    {title}
                    {description && ` · ${description}`}
                </span>
            </Notice>
            <Link
                to={actionTo}
                className="inline-flex h-10 items-center rounded-lg border border-control px-4 text-body text-default hover:bg-hovered"
            >
                {actionLabel}
            </Link>
        </div>
    );
}
