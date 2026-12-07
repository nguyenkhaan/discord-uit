import type { ReactNode } from 'react';

import { useFitScale } from '@/features/landing/landing.hooks';
import { cn } from '@/lib/utils';

/**
 * Khung minh hoạ kích thước cố định (`width` × `height` như thiết kế). Trên màn
 * hình nhỏ khung thu nhỏ theo bề rộng cột; các phần tử con định vị tuyệt đối
 * theo toạ độ của thiết kế.
 */
export function FitBox({
    width,
    height,
    className,
    children,
}: {
    width: number;
    height: number;
    className?: string;
    children: ReactNode;
}) {
    const { ref, scale } = useFitScale(width);
    return (
        <div
            ref={ref}
            aria-hidden="true"
            className={cn('pointer-events-none w-full shrink-0', className)}
            style={{ height: height * scale, maxWidth: width }}
        >
            <div
                className="relative"
                style={{ width, height, zoom: scale === 1 ? undefined : scale }}
            >
                {children}
            </div>
        </div>
    );
}
