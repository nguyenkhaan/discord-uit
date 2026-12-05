import type { ReactNode } from 'react';

interface AdminPageHeaderProps {
    title: string;
    description?: string;
    action?: ReactNode;
}

export function AdminPageHeader({
    title,
    description,
    action,
}: AdminPageHeaderProps) {
    return (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex min-w-0 flex-1 flex-col gap-1">
                <h1 className="text-title text-strong">{title}</h1>
                {description && (
                    <p className="text-caption text-muted">{description}</p>
                )}
            </div>
            {action}
        </div>
    );
}
