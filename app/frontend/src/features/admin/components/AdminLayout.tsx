import { useCallback, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { AdminGuard } from '@/features/admin/components/AdminGuard';
import { AdminHeader } from '@/features/admin/components/AdminHeader';
import { AdminSidebar } from '@/features/admin/components/AdminSidebar';

export function AdminLayout() {
    const [open, setOpen] = useState(false);
    const close = useCallback(() => setOpen(false), []);
    return (
        <AdminGuard>
            <div className="min-h-screen overflow-x-hidden bg-app">
                <AdminHeader
                    isMenuOpen={open}
                    onMenuClick={() => setOpen(true)}
                />
                <div className="flex min-h-[calc(100dvh-4rem)]">
                    <AdminSidebar isOpen={open} onClose={close} />
                    <main
                        id="admin-content"
                        className="mx-auto w-full min-w-0 max-w-[1440px] flex-1 px-4 py-6 md:px-8"
                    >
                        <Outlet />
                    </main>
                </div>
            </div>
        </AdminGuard>
    );
}
