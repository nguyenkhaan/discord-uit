import { useState, type CSSProperties } from 'react';
import { hueFromString } from '@/lib/hue';
import { cn } from '@/lib/utils';

export interface UserAvatarProps {
    name: string;
    src?: string | null;
    size: number;
    online?: boolean;
    anonymous?: boolean;
    /** Hue cố định (0–359) thay cho hue suy ra từ `name`. */
    hue?: number;
    className?: string;
}
export function UserAvatar({
    name,
    src,
    size,
    online,
    anonymous,
    hue,
    className,
}: UserAvatarProps) {
    // Ảnh lỗi thì dùng hình mặc định; đổi sang src khác sẽ thử tải lại
    const [failedSrc, setFailedSrc] = useState<string | null>(null);
    const showImage = Boolean(src) && src !== failedSrc;

    return (
        <span
            className={cn(
                'relative inline-flex cursor-pointer shrink-0 items-center justify-center rounded-full',
                anonymous
                    ? 'bg-raised font-bold text-muted'
                    : 'bg-[hsl(var(--h)_var(--ph-s)_var(--ph-l))]',
                className
            )}
            style={
                {
                    '--h': hue ?? hueFromString(name),
                    width: size,
                    height: size,
                } as CSSProperties
            }
            title={anonymous ? undefined : name}
        >
            {anonymous ? (
                '?'
            ) : showImage ? (
                <img
                    alt={name}
                    src={src ?? undefined}
                    onError={() => setFailedSrc(src ?? null)}
                    className="size-full rounded-full object-cover"
                />
            ) : (
                <svg
                    aria-hidden="true"
                    viewBox="0 0 40 40"
                    className="size-full rounded-full fill-[hsl(var(--h)_var(--ph-s)_var(--ph-g))]"
                >
                    <circle cx="20" cy="15.5" r="7.5" />
                    <path d="M4.5 41c1.6-9.4 7.8-14 15.5-14s13.9 4.6 15.5 14z" />
                </svg>
            )}
            {online && (
                <span
                    data-online
                    className="absolute right-0 bottom-0 aspect-square w-[28%] min-w-2 max-w-[13px] rounded-full border-2 border-surface bg-pos"
                />
            )}
        </span>
    );
}
