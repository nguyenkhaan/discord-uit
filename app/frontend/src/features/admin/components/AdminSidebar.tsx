import { X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Pill } from '@/components/common/Pill';
import { PENDING_REPORT_COUNT } from '@/features/admin/admin.mock';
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
    const documents = useAdminSubmissionsQuery();
    const forum = useAdminForumPostStatusCounts();
    const counts = {
        pendingReports: PENDING_REPORT_COUNT,
        pendingDocuments: documents.data?.filter(
            (item) =>
                item.submissionStatus === 'PENDING_REVIEW' &&
                item.visibilityStatus !== 'REMOVED'
        ).length,
        pendingPosts: forum.data?.find(
            (item) => item.status === 'PENDING_REVIEW'
        )?.count,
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
                    'flex min-h-10 items-center gap-3 rounded-lg px-3 text-label font-medium text-muted hover:bg-hovered hover:text-strong focus-visible:outline-2 focus-visible:outline-accent',
                    active && 'bg-accent-soft text-accent-ink'
                )}
            >
                <item.icon aria-hidden="true" className="size-4 shrink-0" />
                <span className="min-w-0 flex-1">{item.label}</span>
                {typeof count === 'number' && count > 0 && (
                    <Pill tone="warn">{count}</Pill>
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
                    'invisible fixed inset-y-0 left-0 z-50 flex w-60 -translate-x-full flex-col border-r border-line bg-surface transition-transform lg:sticky lg:top-16 lg:z-auto lg:h-[calc(100dvh-4rem)] lg:visible lg:translate-x-0',
                    isOpen && 'visible translate-x-0'
                )}
            >
                <div className="flex justify-end p-2 lg:hidden">
                    <button
                        ref={closeRef}
                        aria-label="Đóng menu quản trị"
                        onClick={onClose}
                        type="button"
                        className="grid size-9 place-items-center rounded-lg text-muted hover:bg-hovered"
                    >
                        <X aria-hidden="true" className="size-5" />
                    </button>
                </div>
                <nav
                    aria-label="Điều hướng quản trị"
                    className="flex min-h-0 flex-1 flex-col gap-2 overflow-y-auto px-3 py-4"
                >
                    {itemLink(adminNavigationItems[0])}
                    {(['Kiểm duyệt', 'Nội dung', 'Cộng đồng'] as const).map(
                        (group) => (
                            <section key={group}>
                                <h2 className="px-3 pb-1 pt-3 text-caption font-semibold uppercase tracking-wide text-faint">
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
