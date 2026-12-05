import { privateClient } from '@/api/client';
import type { CurrentUser } from '@/features/auth/auth.type';

export const ALLOWED_PROFILE_IMAGE_TYPES = [
    'image/png',
    'image/jpeg',
    'image/webp',
] as const;

export const MAX_AVATAR_BYTES = 2 * 1024 * 1024;
export const MAX_COVER_BYTES = 5 * 1024 * 1024;

export function validateProfileImage(
    file: File,
    kind: 'avatar' | 'cover'
): string | null {
    if (file.size === 0) {
        return 'Tệp ảnh trống. Vui lòng chọn ảnh khác.';
    }
    if (
        !ALLOWED_PROFILE_IMAGE_TYPES.includes(
            file.type as (typeof ALLOWED_PROFILE_IMAGE_TYPES)[number]
        )
    ) {
        return 'Chỉ hỗ trợ ảnh định dạng PNG, JPG hoặc WEBP.';
    }
    const maxBytes = kind === 'avatar' ? MAX_AVATAR_BYTES : MAX_COVER_BYTES;
    if (file.size > maxBytes) {
        const maxMb = kind === 'avatar' ? 2 : 5;
        return `Ảnh vượt quá dung lượng tối đa ${maxMb} MB.`;
    }
    return null;
}

export async function uploadMyAvatar(file: File): Promise<CurrentUser> {
    const formData = new FormData();
    formData.append('file', file);
    const response = await privateClient.post<CurrentUser>(
        '/me/avatar',
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return response.data;
}

export async function deleteMyAvatar(): Promise<CurrentUser> {
    const response = await privateClient.delete<CurrentUser>('/me/avatar');
    return response.data;
}

export async function uploadMyCover(file: File): Promise<CurrentUser> {
    const formData = new FormData();
    formData.append('file', file);
    const response = await privateClient.post<CurrentUser>(
        '/me/cover',
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return response.data;
}

export async function deleteMyCover(): Promise<CurrentUser> {
    const response = await privateClient.delete<CurrentUser>('/me/cover');
    return response.data;
}
