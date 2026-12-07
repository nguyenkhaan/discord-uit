import { ArrowLeft, Menu, Shield } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/common/Button';
import { buttonVariants } from '@/components/common/buttonVariants';
import { HeaderSearch } from '@/components/layout/HeaderSearch';
import { ThemeToggleButton } from '@/components/layout/ThemeToggleButton';
import { AdminAccountMenu } from '@/features/admin/components/AdminAccountMenu';

export function AdminHeader({
    isMenuOpen,
    onMenuClick,
}: {
    isMenuOpen: boolean;
    onMenuClick: () => void;
}) {
    return (
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-line bg-surface px-4 shadow-e1 md:gap-4 md:px-5">
            <Button
                aria-controls="admin-sidebar"
                aria-expanded={isMenuOpen}
                aria-label="Mở menu quản trị"
                id="admin-menu-trigger"
                onClick={onMenuClick}
                size="icon"
                variant="ghost"
                className="lg:hidden"
            >
                <Menu aria-hidden="true" className="size-5" />
            </Button>
            <Link
                to="/home"
                className="flex shrink-0 items-center gap-2 focus-visible:outline-2 focus-visible:outline-accent"
            >
                <svg
                    width="32"
                    height="32"
                    viewBox="0 0 36 36"
                    aria-hidden="true"
                >
                    <rect
                        width="36"
                        height="36"
                        rx="10"
                        className="fill-accent"
                    />
                    <path
                        d="M11 10v9a7 7 0 0 0 14 0v-9"
                        fill="none"
                        className="stroke-white"
                        strokeWidth="3"
                        strokeLinecap="round"
                    />
                    <circle cx="25" cy="10" r="2.6" className="fill-white" />
                </svg>
                <span className="hidden text-lg font-bold tracking-tight text-strong sm:inline">
                    UIT Connect
                </span>
            </Link>
            <span className="hidden h-5 items-center gap-1 rounded-full border border-line bg-raised px-2 text-caption font-semibold text-muted sm:inline-flex">
                <Shield aria-hidden="true" size={12} strokeWidth={1.6} />
                Admin Console
            </span>
            <HeaderSearch scope="admin" />
            <span className="flex-1" />
            <Link
                to="/home"
                className={buttonVariants({ variant: 'secondary', size: 'sm' })}
            >
                <ArrowLeft aria-hidden="true" size={14} strokeWidth={1.6} />
                <span className="hidden sm:inline">Về ứng dụng</span>
                <span className="sr-only sm:hidden">Về ứng dụng</span>
            </Link>
            <ThemeToggleButton />
            <AdminAccountMenu />
        </header>
    );
}
