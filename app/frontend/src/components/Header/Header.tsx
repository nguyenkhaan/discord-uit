import { Menu, Search } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';

import { Logo } from '@/components/Logo';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { NotificationBell } from '@/features/notification/components/NotificationBell';
import Avatar from '../Avatar';

interface HeaderProps {
    isMenuOpen?: boolean;
    onMenuClick?: () => void;
}

/** Ô tìm kiếm: ở trang diễn đàn thì tìm bài viết, trang khác giữ ô tìm server */
function HeaderSearch() {
    const { pathname } = useLocation();
    if (pathname === '/forum' || pathname.startsWith('/forum/')) {
        return <ForumHeaderSearch isOnFeed={pathname === '/forum'} />;
    }
    return (
        <Input
            aria-label="Tìm kiếm server"
            placeholder="Tìm server của bạn..."
            size="compact"
            startIcon={<Search className="size-4 lg:size-5" />}
            type="search"
        />
    );
}

/** Enter để tìm bài theo tiêu đề; ở trang danh sách thì giữ các bộ lọc khác */
function ForumHeaderSearch({ isOnFeed }: { isOnFeed: boolean }) {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const urlKeyword = isOnFeed ? (searchParams.get('q') ?? '') : '';
    const [keyword, setKeyword] = useState(urlKeyword);
    const [syncedKeyword, setSyncedKeyword] = useState(urlKeyword);

    // Từ khoá trên URL đổi (từ cột lọc) thì cập nhật ô nhập
    if (syncedKeyword !== urlKeyword) {
        setSyncedKeyword(urlKeyword);
        setKeyword(urlKeyword);
    }

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const params = new URLSearchParams(isOnFeed ? searchParams : undefined);
        const value = keyword.trim();
        if (value) params.set('q', value);
        else params.delete('q');
        const query = params.toString();
        navigate(query ? `/forum?${query}` : '/forum');
    }

    return (
        <form onSubmit={handleSubmit} role="search">
            <Input
                aria-label="Tìm bài viết trên diễn đàn"
                maxLength={100}
                onChange={(event) => setKeyword(event.target.value)}
                placeholder="Tìm bài viết trên diễn đàn..."
                size="compact"
                startIcon={<Search className="size-4 lg:size-5" />}
                type="search"
                value={keyword}
            />
        </form>
    );
}

export function Header({ isMenuOpen = false, onMenuClick }: HeaderProps) {
    return (
        <header className="sticky top-0 z-30 flex h-16 w-full items-center gap-3 border-b border-line bg-surface px-3 sm:px-5">
            {onMenuClick && (
                <Button
                    aria-controls="app-sidebar"
                    aria-expanded={isMenuOpen}
                    aria-label="Mở menu"
                    className="shrink-0 cursor-pointer md:hidden"
                    id="sidebar-menu-trigger"
                    onClick={onMenuClick}
                    size="icon"
                    variant="ghost"
                >
                    <Menu aria-hidden="true" className="size-5" />
                </Button>
            )}

            <div className="shrink-0 md:hidden">
                <Logo />
            </div>

            <div className="w-full text-sm lg:text-base sm:block">
                <HeaderSearch />
            </div>

            <div className="ml-auto lg:ml-8 md:ml-6 flex shrink-0 items-center gap-2 sm:gap-3">
                <NotificationBell />
                <Avatar />
            </div>
        </header>
    );
}
