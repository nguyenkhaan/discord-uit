import { privateClient } from '@/api/client';
import type { CurrentUser } from '@/features/auth/auth.type';

/** POST /me/avatar — replace the current user's profile image. */
export async function uploadProfileAvatar(file: File): Promise<CurrentUser> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await privateClient.post<CurrentUser>(
        '/me/avatar',
        formData,
        { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return response.data;
}
