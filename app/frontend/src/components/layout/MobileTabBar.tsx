import { NavLink } from 'react-router-dom';
import { MAIN_NAV_ITEMS } from '@/components/layout/navigation';
import { cn } from '@/lib/utils';
export function MobileTabBar() {
    return (
        <nav
            aria-label="Điều hướng di động"
            className="fixed inset-x-0 bottom-0 z-30 flex h-16 bg-surface shadow-e2 md:hidden"
        >
            {MAIN_NAV_ITEMS.map(({ key, label, to, icon: Icon }) => (
                <NavLink
                    key={key}
                    to={to}
                    className={({ isActive }) =>
                        cn(
                            'flex min-w-0 flex-1 flex-col items-center justify-center gap-[3px] text-[11px] text-faint focus-visible:outline-2 focus-visible:outline-accent',
                            isActive && 'text-strong'
                        )
                    }
                >
                    {({ isActive }) => (
                        <>
                            <Icon
                                aria-hidden="true"
                                size={20}
                                strokeWidth={1.6}
                                className={cn(isActive && 'text-accent-ink')}
                            />
                            <span>{label}</span>
                        </>
                    )}
                </NavLink>
            ))}
        </nav>
    );
}
