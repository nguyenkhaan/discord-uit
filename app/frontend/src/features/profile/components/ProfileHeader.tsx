import { ImagePlus, Pencil } from 'lucide-react';
import { Button } from '@/components/common/Button';
import { PlaceholderPic } from '@/components/common/PlaceholderPic';
import { UserAvatar } from '@/components/common/UserAvatar';
import { useAuth } from '@/context/useAuth';
import { useMySubmissionsQuery } from '@/features/documents/document.hooks';
import { useMyForumPosts } from '@/features/forum/forum.hooks';
import { useServerList } from '@/features/server/server.hooks';

export function ProfileHeader() {
    const { user } = useAuth();
    const documents = useMySubmissionsQuery();
    const posts = useMyForumPosts(Boolean(user));
    const servers = useServerList();
    const created = user?.createdAt ? new Date(user.createdAt) : null;
    const joined =
        created && !Number.isNaN(created.getTime())
            ? ` · tham gia ${new Intl.DateTimeFormat('vi-VN', { month: '2-digit', year: 'numeric' }).format(created)}`
            : '';
    const stats = [
        { label: 'tài liệu', count: documents.data?.length },
        { label: 'bài viết', count: posts.data?.pages[0]?.totalElements },
        { label: 'server', count: servers.data?.length },
    ];
    return (
        <>
            <div className="relative">
                <PlaceholderPic
                    seed={user?.id || 'profile'}
                    hue={225}
                    className="h-[190px] w-full"
                />
                <Button
                    variant="secondary"
                    size="sm"
                    disabled
                    title="Chưa hỗ trợ đổi ảnh bìa"
                    className="absolute right-4 top-4 bg-surface md:right-6"
                >
                    <ImagePlus aria-hidden="true" size={14} strokeWidth={1.6} />
                    Đổi ảnh bìa
                </Button>
            </div>
            <div className="relative -mt-[52px] flex flex-wrap items-end gap-4 px-4 md:gap-5 md:px-10">
                <span className="relative inline-flex rounded-full border-4 border-app">
                    <UserAvatar
                        name={user?.fullName || 'Thành viên'}
                        size={112}
                        hue={225}
                    />
                    <Button
                        aria-label="Đổi ảnh đại diện chưa được hỗ trợ"
                        disabled
                        size="icon"
                        variant="secondary"
                        className="absolute right-0.5 bottom-0.5 size-7 rounded-full bg-surface"
                    >
                        <Pencil
                            aria-hidden="true"
                            size={14}
                            strokeWidth={1.6}
                        />
                    </Button>
                </span>
                <div className="min-w-0 flex-1 pb-1">
                    <h1 className="text-title font-bold text-strong">
                        {user?.fullName || 'Thành viên'}
                    </h1>
                    <p className="text-caption text-faint">
                        {user?.email || 'Chưa có email'} ·{' '}
                        {user?.accountType === 'UIT'
                            ? 'Tài khoản UIT'
                            : 'Tài khoản cá nhân'}
                        {joined}
                    </p>
                </div>
                <div className="flex w-full gap-6 pb-2 sm:w-auto">
                    {stats.map((stat) => (
                        <div key={stat.label} className="min-w-12 text-center">
                            <p className="text-xl font-bold text-strong">
                                {stat.count ?? '—'}
                            </p>
                            <p className="text-caption text-faint">
                                {stat.label}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </>
    );
}
