import { Link } from 'react-router-dom';

import { useActiveSection } from '@/features/landing/landing.hooks';
import {
    LANDING_SECTION_IDS,
    LANDING_SECTIONS,
} from '@/features/landing/landing.sections';
import { cn } from '@/lib/utils';
import { useLayoutEffect, useRef, useState } from 'react';

export function LandingBrand({ size = 36 }: { size?: 32 | 36 }) {
    return (
        <span className="flex shrink-0 items-center gap-2.5">
            <svg
                width={size}
                height={size}
                viewBox="0 0 36 36"
                aria-hidden="true"
            >
                <rect width="36" height="36" rx="10" className="fill-accent" />
                <path
                    d="M11 10v9a7 7 0 0 0 14 0v-9"
                    fill="none"
                    className="stroke-white"
                    strokeWidth="3"
                    strokeLinecap="round"
                />
                <circle cx="25" cy="10" r="2.6" className="fill-white" />
            </svg>
            <span
                className={cn(
                    'whitespace-nowrap font-extrabold tracking-[-.02em] text-l-text',
                    size === 36 ? 'text-xl' : 'text-lg'
                )}
            >
                UIT Connect
            </span>
        </span>
    );
}

const linkClass =
    'border-b-2 border-transparent py-1.5 text-[15px] font-medium text-l-muted transition-colors hover:text-l-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent';

export function LandingNav() {
    const active = useActiveSection(LANDING_SECTION_IDS);
    const listRef = useRef<HTMLDivElement>(null);
    const [bar, setBar] = useState<{ left: number; width: number } | null>(
        null
    );

    // Đo vị trí link đang active để thanh gạch chân trượt tới đó.
    useLayoutEffect(() => {
        const list = listRef.current;
        if (!list) return;
        function measure() {
            const link = list!.querySelector<HTMLAnchorElement>(
                `a[href="#${active}"]`
            );
            setBar(
                link && link.offsetWidth > 0
                    ? { left: link.offsetLeft, width: link.offsetWidth }
                    : null
            );
        }
        measure();
        if (typeof ResizeObserver === 'undefined') return;
        const observer = new ResizeObserver(measure);
        observer.observe(list);
        return () => observer.disconnect();
    }, [active]);

    return (
        <nav
            aria-label="Điều hướng landing"
            className="lp-drop relative z-[5] flex h-16 items-center gap-3 px-5 lg:absolute lg:inset-x-0 lg:top-0 lg:h-[84px] lg:gap-0 lg:px-[140px]"
        >
            <a
                href="#top"
                aria-label="UIT Connect"
                className="rounded-[10px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
                <LandingBrand />
            </a>
            <div
                ref={listRef}
                className="relative mx-auto hidden items-center gap-9 lg:flex"
            >
                {LANDING_SECTIONS.map(({ id, label }) => (
                    <a
                        key={id}
                        href={`#${id}`}
                        aria-current={active === id ? 'true' : undefined}
                        className={cn(linkClass, active === id && 'text-l-text')}
                    >
                        {label}
                    </a>
                ))}
                <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-0 left-0 h-0.5 rounded-full bg-l-coral transition-[transform,width,opacity] duration-300 ease-[cubic-bezier(.22,1,.36,1)]"
                    style={{
                        width: bar?.width ?? 0,
                        transform: `translateX(${bar?.left ?? 0}px)`,
                        opacity: bar ? 1 : 0,
                    }}
                />
            </div>
            <Link
                to="/login"
                className={cn(linkClass, 'ml-auto mr-[18px] lg:ml-0')}
            >
                Đăng nhập
            </Link>
            <Link
                to="/register"
                className="inline-flex h-8 shrink-0 items-center whitespace-nowrap rounded-full border border-accent bg-accent px-3 text-label font-medium text-on-accent shadow-e1 transition-[background,box-shadow] hover:bg-accent-hover hover:shadow-e2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
                Đăng ký<span className="hidden sm:inline">&nbsp;miễn phí</span>
            </Link>
        </nav>
    );
}
