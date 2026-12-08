import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

import { cn } from '@/lib/utils';
import { useReveal } from '@/features/landing/landing.hooks';

/**
 * Một khối nội dung của landing (`.lp-sec`). Từ `lg` khối nằm tuyệt đối trong
 * canvas 1440px tại toạ độ `className` truyền vào (vd `lg:top-[900px]`), cao
 * 620px, hai cột cách nhau 90px; dưới `lg` các cột xếp dọc.
 */
export function LandingSection({
    id,
    className,
    decor,
    children,
}: {
    id: string;
    className?: string;
    /** Hình trang trí định vị theo toạ độ section, chỉ hiện từ `lg`. */
    decor?: ReactNode;
    children: ReactNode;
}) {
    const { ref, revealed } = useReveal<HTMLElement>();
    return (
        <section
            ref={ref}
            id={id}
            data-revealed={revealed}
            className={cn(
                'lp-reveal relative z-[2] flex scroll-mt-4 flex-col gap-10 px-5 py-16 lg:absolute lg:left-0 lg:h-[620px] lg:w-[1440px] lg:flex-row lg:items-center lg:justify-center lg:gap-[90px] lg:p-0',
                className
            )}
        >
            {decor && (
                <div className="lp-decor hidden lg:contents">{decor}</div>
            )}
            {children}
        </section>
    );
}
/** Cột chữ của section; luôn đứng trước minh hoạ khi xếp dọc. */
export function LandingCopy({
    className,
    children,
}: {
    className?: string;
    children: ReactNode;
}) {
    return (
        <div
            className={cn(
                'lp-copy order-first flex flex-col gap-4 lg:order-none',
                className
            )}
        >
            {children}
        </div>
    );
}

export function LandingEyebrow({
    className,
    children,
}: {
    className?: string;
    children: ReactNode;
}) {
    return (
        <span
            className={cn(
                'text-caption font-bold tracking-[.16em] text-l-eyebrow uppercase',
                className
            )}
        >
            {children}
        </span>
    );
}

export function LandingHeading({
    children,
    withRule = true,
}: {
    children: ReactNode;
    withRule?: boolean;
}) {
    return (
        <>
            <h2 className="text-[32px] leading-[1.12] font-extrabold tracking-[-.025em] text-l-text lg:text-[42px]">
                {children}
            </h2>
            {withRule && (
                <i
                    aria-hidden="true"
                    className="block h-[3px] w-14 rounded-[2px] bg-l-coral"
                />
            )}
        </>
    );
}

export function LandingParagraph({
    className,
    children,
}: {
    className?: string;
    children: ReactNode;
}) {
    return (
        <p className={cn('text-base leading-[1.7] text-l-muted', className)}>
            {children}
        </p>
    );
}

/** Nút CTA tròn cỡ lớn (`.btn.btn-primary.btn-lg.rnd`). */
export function LandingCta({
    to,
    children,
}: {
    to: string;
    children: ReactNode;
}) {
    return (
        <Link
            to={to}
            className="lp-cta-shine mt-2 inline-flex h-10 items-center self-start rounded-full border border-accent bg-accent px-4 text-body font-medium text-on-accent shadow-e1 transition-[background,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:bg-accent-hover hover:shadow-e2 active:translate-y-0 active:scale-[.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
            {children}
        </Link>
    );
}
