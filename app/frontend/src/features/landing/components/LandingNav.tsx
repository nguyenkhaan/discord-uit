import { Link } from 'react-router-dom';

import { useActiveSection } from '@/features/landing/landing.hooks';
import {
    LANDING_SECTION_IDS,
    LANDING_SECTIONS,
} from '@/features/landing/landing.sections';
import { cn } from '@/lib/utils';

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
    return (
        <nav
            aria-label="Điều hướng landing"
            className="relative z-[5] flex h-16 items-center gap-3 px-5 lg:absolute lg:inset-x-0 lg:top-0 lg:h-[84px] lg:gap-0 lg:px-[140px]"
        >
            <a
                href="#top"
                aria-label="UIT Connect"
                className="rounded-[10px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
                <LandingBrand />
            </a>
            <div className="mx-auto hidden items-center gap-9 lg:flex">
                {LANDING_SECTIONS.map(({ id, label }) => (
                    <a
                        key={id}
                        href={`#${id}`}
                        aria-current={active === id ? 'true' : undefined}
                        className={cn(
                            linkClass,
                            active === id && 'border-l-coral text-l-text'
                        )}
                    >
                        {label}
                    </a>
                ))}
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
