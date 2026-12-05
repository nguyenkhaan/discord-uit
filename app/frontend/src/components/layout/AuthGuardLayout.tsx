import { Outlet } from 'react-router-dom';
import { PresenceProvider } from '@/context/PresenceProvider';
import { useAuth } from '@/context/useAuth';

export function AuthGuardLayout() {
    const { isInitializing } = useAuth();
    if (isInitializing)
        return (
            <div className="grid min-h-svh place-items-center bg-app text-muted">
                Đang tải...
            </div>
        );
    return (
        <PresenceProvider>
            <Outlet />
        </PresenceProvider>
    );
}
