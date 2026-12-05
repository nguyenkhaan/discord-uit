import type { ReactNode } from 'react';

import { cn } from '@/lib/utils';

/* ---------- Icons (SVG) ---------- */

type IconProps = { className?: string };

const svgProps = {
    width: 18,
    height: 18,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
};

export function MailIcon({ className }: IconProps) {
    return (
        <svg {...svgProps} className={className}>
            <rect x="3" y="5" width="18" height="14" rx="2" />
            <path d="m3.5 6.5 8.5 6.5 8.5-6.5" />
        </svg>
    );
}

export function LockIcon({ className }: IconProps) {
    return (
        <svg {...svgProps} className={className}>
            <rect x="4.5" y="10.5" width="15" height="10" rx="2" />
            <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
        </svg>
    );
}

export function UserIcon({ className }: IconProps) {
    return (
        <svg {...svgProps} className={className}>
            <circle cx="12" cy="8" r="4" />
            <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
        </svg>
    );
}

export function EyeIcon({ className }: IconProps) {
    return (
        <svg {...svgProps} className={className}>
            <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
            <circle cx="12" cy="12" r="3" />
        </svg>
    );
}

export function EyeOffIcon({ className }: IconProps) {
    return (
        <svg {...svgProps} className={className}>
            <path d="M3 3l18 18" />
            <path d="M10.6 5.1A10.5 10.5 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4" />
            <path d="M6.6 6.6C3.7 8.4 2 12 2 12s3.6 7 10 7a9.8 9.8 0 0 0 4.4-1" />
            <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
        </svg>
    );
}

export function LogInIcon({ className }: IconProps) {
    return (
        <svg {...svgProps} className={className}>
            <path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4" />
            <path d="M10 8l-4 4 4 4" />
            <path d="M6 12h10" />
        </svg>
    );
}

type VisualPanelProps = {
    backgroundImage: string;
    description: string;
    title: ReactNode;
    titleId: string;
    variant: 'login' | 'register';
};

export function VisualPanel({
    backgroundImage,
    description,
    title,
    titleId,
    variant,
}: VisualPanelProps) {
    const isLogin = variant === 'login';

    return (
        <section
            aria-labelledby={titleId}
            className={cn(
                'relative isolate hidden overflow-hidden md:block md:min-h-svh',
                isLogin ? 'text-on-brand' : 'text-heading'
            )}
        >
            <img
                alt=""
                aria-hidden="true"
                className="absolute inset-0 -z-20 size-full object-cover object-[center_52%] md:object-[center_58%]"
                fetchPriority="high"
                src={backgroundImage}
            />

            <div
                aria-hidden="true"
                className={cn(
                    'absolute inset-0 -z-10 bg-linear-to-b',
                    isLogin
                        ? 'from-brand-panel/10 via-brand-panel/20 to-heading/50'
                        : 'from-white/5 via-transparent to-white/10 max-md:from-white/15 max-md:to-white/35'
                )}
            />

            <div className="absolute inset-x-6 bottom-13 md:inset-x-auto md:top-[clamp(9.5rem,21vh,13rem)] md:bottom-auto md:left-10 md:w-[calc(100%-5rem)] lg:left-[clamp(2rem,6vw,6rem)] lg:w-[min(30rem,calc(100%-clamp(4rem,12vw,12rem)))]">
                <h1
                    className="m-0 max-w-[29rem] text-[clamp(2.15rem,9vw,3.25rem)] leading-[1.08] font-extrabold tracking-[-0.045em] [text-wrap:balance] md:text-[clamp(2.25rem,4.5vw,3.4rem)] lg:text-[clamp(2.5rem,4vw,4.5rem)]"
                    id={titleId}
                >
                    {title}
                </h1>
                <p
                    className={cn(
                        'mt-3.5 max-w-[29rem] text-[0.95rem] leading-[1.55] md:mt-[1.4rem] lg:text-[clamp(0.95rem,1.15vw,1.12rem)] lg:leading-[1.65]',
                        isLogin ? 'text-white/90' : 'text-foreground-secondary'
                    )}
                >
                    {description}
                </p>
            </div>
        </section>
    );
}

export function AuthLayout({ children }: { children: ReactNode }) {
    return (
        <main className="flex min-h-svh gap-4 bg-app p-4">
            <div
                aria-hidden="true"
                className="relative hidden min-h-[calc(100svh-2rem)] flex-[1.15] overflow-hidden rounded-[20px] bg-[hsl(215_var(--ph-s)_var(--ph-l))] lg:block"
            >
                <svg
                    viewBox="0 0 64 48"
                    className="absolute top-1/2 left-1/2 w-[28%] max-w-[72px] -translate-x-1/2 -translate-y-1/2 fill-[hsl(215_var(--ph-s)_var(--ph-g))]"
                >
                    <circle cx="46" cy="13" r="6" />
                    <path d="M0 48 L20 21 L32 35 L42 25 L64 48Z" />
                </svg>
                <span className="absolute bottom-2 left-2.5 text-[11px] font-semibold text-[hsl(215_30%_var(--ph-c))]">
                    Ảnh khuôn viên UIT · 4:3
                </span>
                <div className="absolute top-7 left-8 flex items-center gap-2 rounded-xl bg-surface px-3 py-2 shadow-e2">
                    <svg width="32" height="32" viewBox="0 0 36 36">
                        <rect width="36" height="36" rx="10" fill="#2453D6" />
                        <path
                            d="M11 10v9a7 7 0 0 0 14 0v-9"
                            fill="none"
                            stroke="white"
                            strokeWidth="3"
                            strokeLinecap="round"
                        />
                        <circle cx="25" cy="10" r="2.6" fill="white" />
                    </svg>
                    <b className="text-lg tracking-[-.02em] text-strong">
                        UIT Connect
                    </b>
                </div>
                <div className="absolute top-[120px] right-10 w-[250px] overflow-hidden rounded-xl bg-surface shadow-e3">
                    <div className="grid h-[86px] place-items-center bg-[hsl(160_var(--ph-s)_var(--ph-l))]">
                        <svg
                            viewBox="0 0 64 48"
                            className="w-[28%] fill-[hsl(160_var(--ph-s)_var(--ph-g))]"
                        >
                            <circle cx="46" cy="13" r="6" />
                            <path d="M0 48 L20 21 L32 35 L42 25 L64 48Z" />
                        </svg>
                    </div>
                    <div className="px-3.5 pb-3.5">
                        <span className="relative -mt-[22px] grid size-[52px] place-items-center rounded-xl border-4 border-surface bg-[hsl(160_var(--ph-s)_var(--ph-l))]">
                            <svg
                                viewBox="0 0 64 48"
                                className="w-[46%] fill-[hsl(160_var(--ph-s)_var(--ph-g))]"
                            >
                                <circle cx="46" cy="13" r="6" />
                                <path d="M0 48 L20 21 L32 35 L42 25 L64 48Z" />
                            </svg>
                        </span>
                        <p className="mt-1.5 font-semibold text-strong">
                            CLB Học thuật AI
                        </p>
                        <div className="flex items-center gap-2 text-caption text-faint">
                            <span className="flex">
                                {[150, 265, 180].map((hue) => (
                                    <span
                                        key={hue}
                                        className="-ml-1.5 first:ml-0 inline-flex size-5 overflow-hidden rounded-full border-2 border-surface"
                                        style={{
                                            background: `hsl(${hue} var(--ph-s) var(--ph-l))`,
                                        }}
                                    >
                                        <svg
                                            viewBox="0 0 40 40"
                                            style={{
                                                fill: `hsl(${hue} var(--ph-s) var(--ph-g))`,
                                            }}
                                        >
                                            <circle cx="20" cy="15.5" r="7.5" />
                                            <path d="M4.5 41c1.6-9.4 7.8-14 15.5-14s13.9 4.6 15.5 14z" />
                                        </svg>
                                    </span>
                                ))}
                            </span>
                            142 thành viên
                        </div>
                    </div>
                </div>
                <div className="absolute top-[300px] left-14 flex w-[300px] items-center gap-3 rounded-xl bg-surface p-3 shadow-e3">
                    <div className="relative aspect-[3/4] w-16 shrink-0 overflow-hidden rounded-lg border border-thumb bg-white p-[7px] shadow-e1">
                        <div className="flex h-full flex-col gap-[3px]">
                            {[70, 86, 50, 34, 94, 88, 64, 34, 90, 82].map(
                                (width, index) => (
                                    <span
                                        key={index}
                                        className="h-[3px] rounded-sm bg-[#DDE2EA]"
                                        style={{
                                            width: `${width}%`,
                                            background:
                                                index === 1
                                                    ? '#3A4256'
                                                    : undefined,
                                        }}
                                    />
                                )
                            )}
                        </div>
                    </div>
                    <div>
                        <span className="rounded-full bg-pos-bg px-2 py-1 text-caption font-semibold text-pos">
                            Đã duyệt
                        </span>
                        <p className="mt-2 text-label font-semibold text-strong">
                            Đề thi cuối kỳ IT004 – Cơ sở dữ liệu (HK2 2025)
                        </p>
                    </div>
                </div>
                <div className="absolute right-8 bottom-7 left-8 rounded-xl bg-surface px-6 py-[22px] shadow-e3">
                    <h2 className="text-[26px] leading-[1.2] font-bold tracking-[-.02em] text-strong">
                        Tài liệu, thảo luận và nhóm học tập của sinh viên UIT.
                    </h2>
                    <p className="mt-2.5 text-muted">
                        Thư viện đã kiểm duyệt, diễn đàn có thể đăng ẩn danh,
                        server riêng để chat và gọi video.
                    </p>
                </div>
            </div>
            <div className="flex min-w-0 flex-1 items-center justify-center px-2 py-8">
                <div className="w-full max-w-[380px] text-base [&_input]:text-base [&_label]:text-body [&_button]:text-base">
                    {children}
                </div>
            </div>
        </main>
    );
}
