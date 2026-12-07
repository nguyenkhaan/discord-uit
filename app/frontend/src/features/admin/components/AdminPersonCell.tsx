import { UserAvatar } from '@/components/common/UserAvatar';
export function AdminAvatar({
    name,
    src,
    className,
}: {
    name: string;
    src?: string | null;
    className?: string;
}) {
    return (
        <UserAvatar name={name} src={src} size={28} className={className} />
    );
}
export function AdminPersonCell({
    name,
    subtitle,
    avatarUrl,
}: {
    name: string;
    subtitle?: string;
    avatarUrl?: string | null;
}) {
    return (
        <div className="flex min-w-0 items-center gap-2.5">
            <AdminAvatar name={name} src={avatarUrl} />
            <div className="min-w-0">
                <p className="truncate text-label font-medium text-strong">
                    {name}
                </p>
                {subtitle && (
                    <p className="truncate text-caption text-faint">
                        {subtitle}
                    </p>
                )}
            </div>
        </div>
    );
}
