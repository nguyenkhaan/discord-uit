import { privateClient } from '@/api/client';
import type { CurrentUser } from '@/features/auth/auth.type';

export interface UpdateProfileRequest {
    fullName: string;
    displayName: string;
    phoneNumber: string;
    faculty: string;
    cohort: string;
    bio: string;
}

export interface RequestPasswordChangeOtpRequest {
    newPassword: string;
}

export interface ConfirmPasswordChangeOtpRequest {
    otp: string;
}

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

/** PATCH /me — update only the editable fields in the current user's profile. */
export async function updateProfile(
    request: UpdateProfileRequest
): Promise<CurrentUser> {
    const response = await privateClient.patch<CurrentUser>('/me', request);
    return response.data;
}

/** POST /me/password-change/request-otp — send a six-digit code to the verified email. */
export async function requestPasswordChangeOtp(
    request: RequestPasswordChangeOtpRequest
): Promise<void> {
    await privateClient.post('/me/password-change/request-otp', request);
}

/** POST /me/password-change/confirm — confirm the code and change the password. */
export async function confirmPasswordChangeOtp(
    request: ConfirmPasswordChangeOtpRequest
): Promise<void> {
    await privateClient.post('/me/password-change/confirm', request);
}
