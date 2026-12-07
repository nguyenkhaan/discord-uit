import { useCallback, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { isFullWidthAdminPath } from '@/features/admin/admin-layout.utils';
import { AdminGuard } from '@/features/admin/components/AdminGuard';
import { AdminHeader } from '@/features/admin/components/AdminHeader';
import { AdminSidebar } from '@/features/admin/components/AdminSidebar';
import { cn } from '@/lib/utils';

export function AdminLayout() {
    const [open, setOpen] = useState(false);
    const { pathname } = useLocation();
    const close = useCallback(() => setOpen(false), []);
    return (
        <AdminGuard>
            <div className="min-h-screen overflow-x-clip bg-app">
                <AdminHeader
                    isMenuOpen={open}
                    onMenuClick={() => setOpen(true)}
                />
                <div className="flex min-h-[calc(100dvh-3.5rem)] gap-3 lg:p-3">
                    <AdminSidebar isOpen={open} onClose={close} />
                    <main
                        id="admin-content"
                        className={cn(
                            'mx-auto w-full min-w-0 flex-1 py-6 lg:py-3',
                            isFullWidthAdminPath(pathname)
                                ? 'px-0'
                                : 'max-w-[1440px] px-4 md:px-8'
                        )}
                    >
                        <Outlet />
                    </main>
                </div>
            </div>
        </AdminGuard>
    );
}
