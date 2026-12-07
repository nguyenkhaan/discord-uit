import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserAvatar } from '@/components/common/UserAvatar';
import { useDismissibleDropdown } from '@/components/common/useDismissibleDropdown';
import { useAuth } from '@/context/useAuth';
import { useTheme } from '@/context/useTheme';
import { cn } from '@/lib/utils';
export function UserMenu({ onCreateServer }: { onCreateServer: () => void }) {
    const { user, logout } = useAuth();
    const { toggleTheme } = useTheme();
    const navigate = useNavigate();
    const [open, setOpen] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);
    const root = useRef<HTMLDivElement>(null);
    useDismissibleDropdown(root, open, () => setOpen(false));
    const name = user?.fullName?.trim() || 'Tài khoản';
    const item =
        'block w-full px-3 py-2 text-left text-label text-default hover:bg-hovered focus-visible:bg-hovered focus-visible:outline-none';
    async function signOut() {
        if (loggingOut) return;
        setLoggingOut(true);
        await logout().catch(() => undefined);
        setLoggingOut(false);
        setOpen(false);
        navigate('/login', { replace: true });
    }
    return (
        <div
            className="relative"
            ref={root}
            onKeyDown={(event) => {
                if (event.key === 'Escape') {
                    setOpen(false);
                    root.current?.querySelector('button')?.focus();
                }
            }}
        >
            <button
                type="button"
                aria-label={`Tài khoản ${name}`}
                aria-haspopup="menu"
                aria-expanded={open}
                onClick={() => setOpen(!open)}
                className="flex rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
                <span className="md:hidden">
                    <UserAvatar name={name} src={user?.avatarUrl} size={32} />
                </span>
                <span className="hidden md:block">
                    <UserAvatar
                        name={name}
                        src={user?.avatarUrl}
                        size={36}
                        online
                    />
                </span>
            </button>
            {
                <div
                    hidden={!open}
                    role="menu"
                    className="absolute right-0 z-40 mt-2 w-52 overflow-hidden rounded-lg border border-line bg-surface py-1 shadow-e2"
                >
                    <Link
                        role="menuitem"
                        className={item}
                        to="/settings"
                        onClick={() => setOpen(false)}
                    >
                        Hồ sơ &amp; cài đặt
                    </Link>
                    {user?.systemRole === 'ADMIN' && (
                        <Link
                            role="menuitem"
                            className={item}
                            to="/admin"
                            onClick={() => setOpen(false)}
                        >
                            Trang quản trị
                        </Link>
                    )}
                    <div className="border-t border-line md:hidden">
                        <p className="px-3 pt-2 text-caption font-semibold text-faint">
                            Tạo mới
                        </p>
                        <Link
                            role="menuitem"
                            className={item}
                            to="/documents/upload"
                            onClick={() => setOpen(false)}
                        >
                            Tải tài liệu lên
                        </Link>
                        <Link
                            role="menuitem"
                            className={item}
                            to="/forum/new"
                            onClick={() => setOpen(false)}
                        >
                            Viết bài
                        </Link>
                        <button
                            role="menuitem"
                            type="button"
                            className={item}
                            onClick={() => {
                                setOpen(false);
                                onCreateServer();
                            }}
                        >
                            Tạo server
                        </button>
                        <button
                            role="menuitem"
                            type="button"
                            className={item}
                            onClick={() => {
                                toggleTheme();
                                setOpen(false);
                            }}
                        >
                            Đổi giao diện
                        </button>
                    </div>
                    <button
                        role="menuitem"
                        type="button"
                        disabled={loggingOut}
                        className={cn(
                            item,
                            'border-t cursor-pointer border-line text-neg disabled:opacity-50'
                        )}
                        onClick={() => void signOut()}
                    >
                        {loggingOut ? 'Đang đăng xuất…' : 'Đăng xuất'}
                    </button>
                </div>
            }
        </div>
    );
}
