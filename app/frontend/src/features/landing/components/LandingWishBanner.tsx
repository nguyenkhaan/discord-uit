import { useEffect, useState } from 'react';

import { cn } from '@/lib/utils';

const ROTATE_INTERVAL_MS = 30_000;
const TRANSITION_MS = 320;

export const LANDING_WISHES: readonly string[] = [
    'Cách nhanh nhất để hủy hoại người trẻ là để họ sống trong sự thoải mái',
    'Thập diện mai phục. Tứ diện Sở ca',
    'Chúc bạn một học kỳ thật nhiều năng lượng, code chạy mượt ngay lần đầu và qua môn nhẹ nhàng.',
    'Minh tu sạn đạo, ám độ Trần Thương.',
    'Bối thủy nhất chiến.',
    'Chúc mùa thi cuối kỳ của bạn thật bình tĩnh, ôn đâu trúng đó và điểm số xứng đáng với mọi nỗ lực.',
    'Nang sa ủng thủy.',
];

/**
 * Dòng chữ lời chúc đơn giản phía trên footer, tự động đổi mượt mỗi 30 giây.
 */
export function LandingWishBanner() {
    const [index, setIndex] = useState(0);
    const [visible, setVisible] = useState(true);

    useEffect(() => {
        let swapTimer: number | undefined;

        const interval = window.setInterval(() => {
            setVisible(false);
            swapTimer = window.setTimeout(() => {
                setIndex((current) => (current + 1) % LANDING_WISHES.length);
                setVisible(true);
            }, TRANSITION_MS);
        }, ROTATE_INTERVAL_MS);

        return () => {
            window.clearInterval(interval);
            if (swapTimer !== undefined) window.clearTimeout(swapTimer);
        };
    }, []);

    return (
        <section
            aria-label="Lời chúc từ UIT Connect"
            className="relative z-[2] px-4 py-12 text-center lg:absolute lg:top-[3710px] lg:left-0 lg:flex lg:w-[1440px] lg:justify-center lg:py-0"
        >
            <p
                aria-live="polite"
                className={cn(
                    'mx-auto max-w-[780px] text-lg leading-[1.7] font-medium tracking-[-.01em] text-l-muted transition-[opacity,transform] duration-300 ease-[cubic-bezier(.22,1,.36,1)] sm:text-xl',
                    visible
                        ? 'translate-y-0 opacity-100'
                        : 'translate-y-1.5 opacity-0'
                )}
            >
                “{LANDING_WISHES[index]}”
            </p>
        </section>
    );
}
