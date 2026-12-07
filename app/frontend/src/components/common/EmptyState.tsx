import type { ReactNode } from 'react';
export function EmptyState({
    icon,
    title,
    description,
    action,
}: {
    icon?: ReactNode;
    title: string;
    description?: string;
    action?: ReactNode;
}) {
    return (
        <div className="flex flex-col items-center gap-2 p-6 text-center">
            {icon && <div className="text-faint">{icon}</div>}
            <p className="font-semibold text-strong">{title}</p>
            {description && (
                <p className="text-label text-muted">{description}</p>
            )}
            {action}
        </div>
    );
}
