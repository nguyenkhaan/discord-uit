import {
    Camera,
    FileText,
    MessageSquareText,
    Users,
    type LucideIcon,
} from 'lucide-react';
import { useRef, useState, type ChangeEvent } from 'react';
import { toast } from 'react-toastify';

import { useAuth } from '@/context/useAuth';
import { useServerStatusCounts } from '@/features/server/server.hooks';
import {
    useMyDocumentsQuery,
    useMyForumPostsQuery,
    useUploadProfileAvatarMutation,
} from '@/features/profile/profile.hooks';

const MAX_AVATAR_SIZE_BYTES = 5 * 1024 * 1024;
const ALLOWED_AVATAR_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

function getAccountTypeLabel(accountType: string | null | undefined): string {
    if (accountType === 'UIT') return 'Tài khoản UIT';
    if (accountType === 'PERSONAL') return 'Tài khoản cá nhân';
    return 'Tài khoản';
}

function getInitials(name: string): string {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return '?';
    if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

interface StatCardProps {
    icon: LucideIcon;
    label: string;
    value: string | number;
    hint?: string;
}

function StatCard({ icon: Icon, label, value, hint }: StatCardProps) {
    return (
        <div className="flex min-w-0 items-center gap-3 px-3 py-4 sm:px-5">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-subtle text-brand">
                <Icon aria-hidden="true" className="size-5" />
            </span>
            <div className="min-w-0">
                <p className="text-2xl font-bold leading-none text-heading">
                    {value}
                </p>
                <p className="mt-1 text-sm font-medium text-foreground">
                    {label}
                </p>
                {hint && <p className="mt-0.5 text-xs text-muted">{hint}</p>}
            </div>
        </div>
    );
}

export default function ProfileOverviewPage() {
    const { user } = useAuth();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const uploadAvatarMutation = useUploadProfileAvatarMutation();
    const serverCountsQuery = useServerStatusCounts();
    const myDocumentsQuery = useMyDocumentsQuery({ page: 0, size: 1 });
    const myForumPostsQuery = useMyForumPostsQuery({ page: 0, size: 1 });
    const [failedAvatarUrl, setFailedAvatarUrl] = useState<string | null>(null);

    const displayName =
        user?.displayName?.trim() || user?.fullName?.trim() || 'Người dùng';
    const serverCount = serverCountsQuery.data
        ? Object.values(serverCountsQuery.data).reduce(
              (total, count) => total + count,
              0
          )
        : null;

    function handleAvatarSelection(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (!file) return;

        if (!ALLOWED_AVATAR_TYPES.includes(file.type)) {
            toast.error('Vui lòng chọn ảnh JPG, PNG hoặc WEBP.');
            return;
        }

        if (file.size > MAX_AVATAR_SIZE_BYTES) {
            toast.error('Ảnh đại diện không được vượt quá 5MB.');
            return;
        }

        uploadAvatarMutation.mutate(file, {
            onSuccess: () => toast.success('Cập nhật ảnh đại diện thành công.'),
            onError: () =>
                toast.error(
                    'Không thể cập nhật ảnh đại diện. Vui lòng thử lại.'
                ),
        });
    }

    return (
        <div className="space-y-5">
            <section className="flex flex-col gap-5 rounded-2xl border border-line-subtle bg-surface p-4 sm:flex-row sm:items-center sm:p-6">
                <div className="relative mx-auto shrink-0 sm:mx-0">
                    {user?.avatarUrl && failedAvatarUrl !== user.avatarUrl ? (
                        <img
                            alt={`Ảnh đại diện ${displayName}`}
                            className="size-28 rounded-full border-4 border-surface-subtle object-cover shadow-soft sm:size-32"
                            onError={() =>
                                setFailedAvatarUrl(user.avatarUrl ?? null)
                            }
                            src={user.avatarUrl}
                        />
                    ) : (
                        <div
                            aria-label={`Ảnh đại diện ${displayName}`}
                            className="grid size-28 place-items-center rounded-full border-4 border-surface-subtle bg-brand-subtle text-3xl font-bold text-brand shadow-soft sm:size-32 sm:text-4xl"
                            role="img"
                        >
                            {getInitials(displayName)}
                        </div>
                    )}
                    <button
                        aria-label="Thay đổi ảnh đại diện"
                        className="absolute bottom-0 right-0 grid size-10 place-items-center rounded-full border-2 border-surface bg-brand text-on-brand shadow-soft transition-colors hover:bg-brand-active focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-focus disabled:cursor-wait disabled:opacity-70"
                        disabled={uploadAvatarMutation.isPending}
                        onClick={() => fileInputRef.current?.click()}
                        type="button"
                    >
                        {uploadAvatarMutation.isPending ? (
                            <span className="size-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                        ) : (
                            <Camera aria-hidden="true" className="size-4" />
                        )}
                    </button>
                    <input
                        accept="image/jpeg,image/png,image/webp"
                        className="sr-only"
                        onChange={handleAvatarSelection}
                        ref={fileInputRef}
                        type="file"
                    />
                </div>

                <div className="min-w-0 flex-1 text-center sm:text-left">
                    <h2 className="text-xl font-bold text-heading sm:text-2xl">
                        {displayName}
                    </h2>
                    <span className="mt-2 inline-flex items-center rounded-full bg-brand-subtle px-3 py-1 text-xs font-semibold text-brand">
                        {getAccountTypeLabel(user?.accountType)}
                    </span>
                    {user?.email && (
                        <p className="mt-3 break-all text-sm text-foreground-secondary">
                            {user.email}
                        </p>
                    )}
                    {(user?.faculty || user?.cohort) && (
                        <p className="mt-1 text-sm text-foreground-secondary">
                            {[user.faculty, user.cohort]
                                .filter(Boolean)
                                .join(' · ')}
                        </p>
                    )}
                    <p className="mt-2 text-xs text-muted">
                        JPG, PNG hoặc WEBP · Tối đa 5MB
                    </p>
                </div>
            </section>

            <section
                aria-label="Thống kê hoạt động"
                className="grid grid-cols-1 divide-y divide-line-subtle overflow-hidden rounded-2xl border border-line-subtle bg-surface sm:grid-cols-3 sm:divide-x sm:divide-y-0"
            >
                <StatCard
                    hint={
                        myDocumentsQuery.isError
                            ? 'Không tải được số liệu'
                            : undefined
                    }
                    icon={FileText}
                    label="Tài liệu đã đóng góp"
                    value={
                        myDocumentsQuery.isPending
                            ? '…'
                            : (myDocumentsQuery.data?.totalElements ?? '—')
                    }
                />
                <StatCard
                    hint={
                        serverCountsQuery.isError
                            ? 'Không tải được số liệu'
                            : undefined
                    }
                    icon={Users}
                    label="Server tham gia"
                    value={
                        serverCountsQuery.isPending ? '…' : (serverCount ?? '—')
                    }
                />
                <StatCard
                    hint={
                        myForumPostsQuery.isError
                            ? 'Không tải được số liệu'
                            : undefined
                    }
                    icon={MessageSquareText}
                    label="Bài viết"
                    value={
                        myForumPostsQuery.isPending
                            ? '…'
                            : (myForumPostsQuery.data?.totalElements ?? '—')
                    }
                />
            </section>

            <section className="rounded-2xl border border-line-subtle bg-surface p-4 sm:p-5">
                <h3 className="text-base font-bold text-heading">Giới thiệu</h3>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-foreground-secondary">
                    {user?.bio?.trim() || 'Chưa có thông tin giới thiệu.'}
                </p>
            </section>
        </div>
    );
}
