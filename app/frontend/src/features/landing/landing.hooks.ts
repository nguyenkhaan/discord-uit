import { useEffect, useRef, useState } from 'react';

/** Bề rộng canvas của thiết kế L01. */
export const LANDING_CANVAS_WIDTH = 1440;
/** Từ breakpoint `lg` trở lên landing dùng bố cục canvas tuyệt đối như thiết kế. */
const DESKTOP_MIN_WIDTH = 1024;

function isDesktopViewport() {
    return (
        typeof window !== 'undefined' && window.innerWidth >= DESKTOP_MIN_WIDTH
    );
}

/**
 * Tỉ lệ thu canvas 1440px cho vừa viewport (1024–1440px). Trả `undefined` khi
 * không cần thu (màn hình nhỏ dùng bố cục dọc, màn hình rộng giữ nguyên 1:1).
 */
export function useCanvasZoom() {
    const [zoom, setZoom] = useState<number | undefined>(undefined);
    useEffect(() => {
        function update() {
            const width = document.documentElement.clientWidth;
            setZoom(
                isDesktopViewport() && width < LANDING_CANVAS_WIDTH
                    ? width / LANDING_CANVAS_WIDTH
                    : undefined
            );
        }
        update();
        window.addEventListener('resize', update);
        return () => window.removeEventListener('resize', update);
    }, []);
    return zoom;
}

/**
 * Tỉ lệ thu một khối minh hoạ có kích thước cố định cho vừa cột chứa nó trên
 * màn hình nhỏ. Trên desktop khối nằm trong canvas nên luôn giữ tỉ lệ 1.
 */
export function useFitScale(baseWidth: number) {
    const ref = useRef<HTMLDivElement>(null);
    const [scale, setScale] = useState(1);
    useEffect(() => {
        const element = ref.current;
        if (!element || typeof ResizeObserver === 'undefined') return;
        const observer = new ResizeObserver(([entry]) => {
            setScale(
                isDesktopViewport()
                    ? 1
                    : Math.min(1, entry.contentRect.width / baseWidth)
            );
        });
        observer.observe(element);
        return () => observer.disconnect();
    }, [baseWidth]);
    return { ref, scale };
}

/** Section đang nằm giữa màn hình, dùng để tô link điều hướng của landing. */
export function useActiveSection(ids: readonly string[]) {
    const [active, setActive] = useState(ids[0]);
    useEffect(() => {
        if (typeof IntersectionObserver === 'undefined') return;
        const observer = new IntersectionObserver(
            (entries) => {
                const visible = entries.find((entry) => entry.isIntersecting);
                if (visible) setActive(visible.target.id);
            },
            { rootMargin: '-45% 0px -50% 0px' }
        );
        ids.forEach((id) => {
            const element = document.getElementById(id);
            if (element) observer.observe(element);
        });
        return () => observer.disconnect();
    }, [ids]);
    return active;
}
/** Đánh dấu phần tử đã cuộn vào màn hình (một lần) cho animation xuất hiện. */
export function useReveal<T extends HTMLElement>() {
    const ref = useRef<T>(null);
    const [revealed, setRevealed] = useState(false);
    useEffect(() => {
        const element = ref.current;
        if (!element) return;
        if (typeof IntersectionObserver === 'undefined') {
            setRevealed(true);
            return;
        }
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setRevealed(true);
                    observer.disconnect();
                }
            },
            { rootMargin: '0px 0px -15% 0px' }
        );
        observer.observe(element);
        return () => observer.disconnect();
    }, []);
    return { ref, revealed };
}

/**
 * Cập nhật biến CSS `--px`, `--py` (-1..1) theo vị trí chuột trên phần tử mục
 * tiêu cho hiệu ứng parallax mượt mà không gây re-render React.
 */
export function useMouseParallax<T extends HTMLElement>() {
    const ref = useRef<T>(null);
    useEffect(() => {
        const element = ref.current;
        if (!element || typeof window === 'undefined') return;
        const finePointer = window.matchMedia?.('(pointer: fine)').matches;
        const reducedMotion = window.matchMedia?.(
            '(prefers-reduced-motion: reduce)'
        ).matches;
        if (!finePointer || reducedMotion) return;

        let frame = 0;
        let nextX = 0;
        let nextY = 0;

        function apply() {
            frame = 0;
            element?.style.setProperty('--px', nextX.toFixed(3));
            element?.style.setProperty('--py', nextY.toFixed(3));
        }

        function onMove(event: MouseEvent) {
            const rect = element?.getBoundingClientRect();
            if (!rect || rect.width === 0 || rect.height === 0) return;
            nextX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
            nextY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
            if (!frame) frame = window.requestAnimationFrame(apply);
        }

        function onLeave() {
            nextX = 0;
            nextY = 0;
            if (!frame) frame = window.requestAnimationFrame(apply);
        }

        element.addEventListener('mousemove', onMove, { passive: true });
        element.addEventListener('mouseleave', onLeave);
        return () => {
            element.removeEventListener('mousemove', onMove);
            element.removeEventListener('mouseleave', onLeave);
            if (frame) window.cancelAnimationFrame(frame);
        };
    }, []);
    return ref;
}