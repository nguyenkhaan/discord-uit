import { UserAvatar } from '@/components/common/UserAvatar';
export function AdminAvatar({
    name,
    className,
}: {
    name: string;
    className?: string;
}) {
    return <UserAvatar name={name} size={28} className={className} />;
}
export function AdminPersonCell({
    name,
    subtitle,
}: {
    name: string;
    subtitle?: string;
}) {
    return (
        <div className="flex min-w-0 items-center gap-2.5">
            <AdminAvatar name={name} />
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
