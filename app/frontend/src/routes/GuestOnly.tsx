import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/context/useAuth';
import { resolveGuestRedirect } from '@/routes/route-guards';
export function GuestOnly({ children }: { children: ReactNode }) {
    const { user, isInitializing } = useAuth();
    if (isInitializing) return null;
    const redirect = resolveGuestRedirect(Boolean(user));
    return redirect ? <Navigate to={redirect} replace /> : children;
}
