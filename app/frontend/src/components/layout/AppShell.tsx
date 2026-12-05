import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { AppHeader } from '@/components/layout/AppHeader';
import { AppSidebar } from '@/components/layout/AppSidebar';
import { MobileTabBar } from '@/components/layout/MobileTabBar';
import { hasOwnMobileHeader } from '@/components/layout/navigation';
import { CreateServerModal } from '@/features/server/components/CreateServerModal';
export function AppShell() {
    const [creatingServer, setCreatingServer] = useState(false);
    const { pathname } = useLocation();
    return (
        <div className="min-h-screen overflow-x-hidden bg-app">
            <AppHeader
                hideOnMobile={hasOwnMobileHeader(pathname)}
                onCreateServer={() => setCreatingServer(true)}
            />
            <div className="flex min-h-[calc(100vh-4rem)]">
                <AppSidebar onCreateServer={() => setCreatingServer(true)} />
                <main
                    id="main-content"
                    className="min-w-0 flex-1 pb-16 md:pb-0"
                >
                    <Outlet />
                </main>
            </div>
            <MobileTabBar />
            <CreateServerModal
                isOpen={creatingServer}
                onClose={() => setCreatingServer(false)}
            />
        </div>
    );
}
