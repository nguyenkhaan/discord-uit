import { ImagePlus, Pencil, Trash2 } from 'lucide-react';
import { useRef, useState, type ChangeEvent } from 'react';

import { Button } from '@/components/common/Button';
import { Notice } from '@/components/common/Notice';
import { PlaceholderPic } from '@/components/common/PlaceholderPic';
import { UserAvatar } from '@/components/common/UserAvatar';
import { useAuth } from '@/context/useAuth';
import { useMySubmissionsQuery } from '@/features/documents/document.hooks';
import { useMyForumPosts } from '@/features/forum/forum.hooks';
import {
    useDeleteMyAvatarMutation,
    useDeleteMyCoverMutation,
    useUploadMyAvatarMutation,
    useUploadMyCoverMutation,
} from '@/features/profile/profile.hooks';
import { validateProfileImage } from '@/features/profile/profile.service';
import { useServerList } from '@/features/server/server.hooks';
import { getApiErrorMessage } from '@/lib/api-error';
import { showToast } from '@/lib/toast';

const ACCEPT_IMAGES = 'image/png,image/jpeg,image/webp';

export function ProfileHeader() {
    const { user } = useAuth();
    const documents = useMySubmissionsQuery();
    const posts = useMyForumPosts(Boolean(user));
    const servers = useServerList();

    const uploadAvatar = useUploadMyAvatarMutation();
    const deleteAvatar = useDeleteMyAvatarMutation();
    const uploadCover = useUploadMyCoverMutation();
    const deleteCover = useDeleteMyCoverMutation();

    const avatarInputRef = useRef<HTMLInputElement>(null);
    const coverInputRef = useRef<HTMLInputElement>(null);
    const [imageError, setImageError] = useState('');

    const isAvatarBusy = uploadAvatar.isPending || deleteAvatar.isPending;
    const isCoverBusy = uploadCover.isPending || deleteCover.isPending;

    async function handleFileChange(
        kind: 'avatar' | 'cover',
        event: ChangeEvent<HTMLInputElement>
    ) {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (!file) return;

        setImageError('');
        const validationError = validateProfileImage(file, kind);
        if (validationError) {
            setImageError(validationError);
            return;
        }

        try {
            if (kind === 'avatar') {
                await uploadAvatar.mutateAsync(file);
                showToast('Đã cập nhật ảnh đại diện.');
            } else {
                await uploadCover.mutateAsync(file);
                showToast('Đã cập nhật ảnh bìa.');
            }
        } catch (error) {
            setImageError(
                getApiErrorMessage(
                    error,
                    {
                        400: 'Định dạng hoặc dung lượng ảnh không hợp lệ.',
                        413: 'Ảnh vượt quá dung lượng cho phép.',
                    },
                    'Không thể cập nhật ảnh. Vui lòng thử lại.'
                )
            );
        }
    }

    async function handleDelete(kind: 'avatar' | 'cover') {
        setImageError('');
        try {
            if (kind === 'avatar') {
                await deleteAvatar.mutateAsync();
                showToast('Đã xóa ảnh đại diện.');
            } else {
                await deleteCover.mutateAsync();
                showToast('Đã xóa ảnh bìa.');
            }
        } catch (error) {
            setImageError(
                getApiErrorMessage(
                    error,
                    {},
                    'Không thể xóa ảnh. Vui lòng thử lại.'
                )
            );
        }
    }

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
                {user?.coverImageUrl ? (
                    <img
                        src={user.coverImageUrl}
                        alt="Ảnh bìa hồ sơ"
                        className="h-[190px] w-full object-cover"
                    />
                ) : (
                    <PlaceholderPic
                        seed={user?.id || 'profile'}
                        hue={225}
                        className="h-[190px] w-full"
                    />
                )}
                <input
                    ref={coverInputRef}
                    type="file"
                    accept={ACCEPT_IMAGES}
                    className="sr-only"
                    aria-label="Chọn ảnh bìa"
                    onChange={(event) => void handleFileChange('cover', event)}
                />
                <div className="absolute top-4 right-4 flex items-center gap-2 md:right-6">
                    {user?.coverImageUrl && (
                        <Button
                            variant="secondary"
                            size="sm"
                            disabled={isCoverBusy}
                            aria-label="Xóa ảnh bìa"
                            onClick={() => void handleDelete('cover')}
                            className="bg-surface"
                        >
                            <Trash2
                                aria-hidden="true"
                                size={14}
                                strokeWidth={1.6}
                            />
                            Xóa ảnh bìa
                        </Button>
                    )}
                    <Button
                        variant="secondary"
                        size="sm"
                        disabled={isCoverBusy}
                        onClick={() => coverInputRef.current?.click()}
                        className="bg-surface"
                    >
                        <ImagePlus
                            aria-hidden="true"
                            size={14}
                            strokeWidth={1.6}
                        />
                        {uploadCover.isPending ? 'Đang tải…' : 'Đổi ảnh bìa'}
                    </Button>
                </div>
            </div>
            <div className="relative -mt-[52px] flex flex-wrap items-end gap-4 px-4 md:gap-5 md:px-10">
                <span className="relative inline-flex rounded-full border-4 border-app">
                    <UserAvatar
                        name={user?.fullName || 'Thành viên'}
                        src={user?.avatarUrl}
                        size={112}
                        hue={225}
                    />
                    <input
                        ref={avatarInputRef}
                        type="file"
                        accept={ACCEPT_IMAGES}
                        className="sr-only"
                        aria-label="Chọn ảnh đại diện"
                        onChange={(event) =>
                            void handleFileChange('avatar', event)
                        }
                    />
                    {user?.avatarUrl && (
                        <Button
                            aria-label="Xóa ảnh đại diện"
                            disabled={isAvatarBusy}
                            size="icon"
                            variant="secondary"
                            onClick={() => void handleDelete('avatar')}
                            className="absolute bottom-0.5 left-0.5 size-7 rounded-full bg-surface"
                        >
                            <Trash2
                                aria-hidden="true"
                                size={14}
                                strokeWidth={1.6}
                            />
                        </Button>
                    )}
                    <Button
                        aria-label="Đổi ảnh đại diện"
                        disabled={isAvatarBusy}
                        size="icon"
                        variant="secondary"
                        onClick={() => avatarInputRef.current?.click()}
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
            {imageError && (
                <div className="px-4 pt-3 md:px-10">
                    <Notice tone="neg">{imageError}</Notice>
                </div>
            )}
        </>
    );
}
