import { X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Pill } from '@/components/common/Pill';
import { useAdminOverviewQuery } from '@/features/admin/admin-overview.hooks';
import {
    adminNavigationItems,
    isAdminNavItemActive,
    type AdminNavigationItem,
} from '@/features/admin/admin.navigation';
import { useAdminSubmissionsQuery } from '@/features/documents/document.hooks';
import { useAdminForumPostStatusCounts } from '@/features/forum/forum-admin.hooks';
import { cn } from '@/lib/utils';

export function AdminSidebar({
    isOpen,
    onClose,
}: {
    isOpen: boolean;
    onClose: () => void;
}) {
    const closeRef = useRef<HTMLButtonElement>(null);
    const location = useLocation();
    const overview = useAdminOverviewQuery();
    const documents = useAdminSubmissionsQuery();
    const forum = useAdminForumPostStatusCounts();
    const overviewCounts = overview.data?.counts;
    const counts = {
        pendingReports: overviewCounts?.pendingReports,
        pendingDocuments:
            overviewCounts?.pendingDocuments ??
            documents.data?.filter(
                (item) =>
                    item.submissionStatus === 'PENDING_REVIEW' &&
                    item.visibilityStatus !== 'REMOVED'
            ).length,
        pendingPosts:
            overviewCounts?.pendingForumPosts ??
            forum.data?.find((item) => item.status === 'PENDING_REVIEW')?.count,
        totalDocuments: overviewCounts?.totalDocuments,
        totalAccounts: overviewCounts?.totalAccounts,
        totalServers: overviewCounts?.totalServers,
    };
    useEffect(() => {
        if (!isOpen) return;
        const frame = requestAnimationFrame(() => closeRef.current?.focus());
        const key = (event: KeyboardEvent) => {
            if (event.key === 'Escape') onClose();
        };
        document.addEventListener('keydown', key);
        return () => {
            cancelAnimationFrame(frame);
            document.removeEventListener('keydown', key);
            requestAnimationFrame(() =>
                document.getElementById('admin-menu-trigger')?.focus()
            );
        };
    }, [isOpen, onClose]);
    function itemLink(item: AdminNavigationItem) {
        const active = isAdminNavItemActive(item, location);
        const count = item.badgeKey ? counts[item.badgeKey] : undefined;
        return (
            <Link
                key={item.to}
                to={item.to}
                onClick={onClose}
                aria-current={active ? 'page' : undefined}
                className={cn(
                    'flex h-8 shrink-0 items-center gap-2.5 rounded-lg px-2 text-label text-muted transition-colors hover:bg-hovered hover:text-default focus-visible:outline-2 focus-visible:outline-accent',
                    active && 'bg-accent-soft font-semibold text-accent-ink'
                )}
            >
                <item.icon
                    aria-hidden="true"
                    size={16}
                    strokeWidth={1.6}
                    className="shrink-0"
                />
                <span className="min-w-0 flex-1">{item.label}</span>
                {typeof count === 'number' && count > 0 && (
                    <Pill
                        tone={item.badgeTone ?? 'warn'}
                        className="h-[18px] tabular-nums"
                    >
                        {count}
                    </Pill>
                )}
            </Link>
        );
    }
    return (
        <>
            {isOpen && (
                <button
                    aria-label="Đóng menu quản trị"
                    className="fixed inset-0 z-40 bg-scrim lg:hidden"
                    onClick={onClose}
                    type="button"
                />
            )}
            <aside
                id="admin-sidebar"
                className={cn(
                    'invisible fixed inset-y-0 left-0 z-50 flex w-60 -translate-x-full flex-col border-r border-line bg-surface transition-transform lg:visible lg:sticky lg:top-[68px] lg:z-auto lg:h-[calc(100dvh-80px)] lg:w-[236px] lg:shrink-0 lg:translate-x-0 lg:rounded-2xl lg:border lg:border-card lg:shadow-e1',
                    isOpen && 'visible translate-x-0'
                )}
            >
                <div className="flex justify-end p-2 lg:hidden">
                    <button
                        ref={closeRef}
                        aria-label="Đóng menu quản trị"
                        onClick={onClose}
                        type="button"
                        className="grid size-9 place-items-center rounded-lg text-muted hover:bg-hovered focus-visible:outline-2 focus-visible:outline-accent"
                    >
                        <X aria-hidden="true" className="size-5" />
                    </button>
                </div>
                <nav
                    aria-label="Điều hướng quản trị"
                    className="flex min-h-0 flex-1 flex-col gap-0.5 overflow-y-auto p-3"
                >
                    {itemLink(adminNavigationItems[0])}
                    {(['Kiểm duyệt', 'Nội dung', 'Cộng đồng'] as const).map(
                        (group) => (
                            <section
                                key={group}
                                className="flex flex-col gap-0.5"
                            >
                                <h2 className="px-2 pt-3.5 pb-1.5 text-caption text-faint">
                                    {group}
                                </h2>
                                {adminNavigationItems
                                    .filter((item) => item.group === group)
                                    .map(itemLink)}
                            </section>
                        )
                    )}
                    <div className="mt-auto pt-4">
                        {itemLink(
                            adminNavigationItems[
                                adminNavigationItems.length - 1
                            ]
                        )}
                    </div>
                </nav>
            </aside>
        </>
    );
}
