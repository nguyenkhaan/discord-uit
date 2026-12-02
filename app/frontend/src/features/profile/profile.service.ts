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

export type MyDocumentStatus =
    'PENDING_PROCESSING' | 'PENDING_REVIEW' | 'APPROVED' | 'REJECTED';

export interface MyDocumentResponse {
    id: string;
    title: string;
    description: string | null;
    fileName: string | null;
    categories: string[];
    createdAt: string;
    submittedAt: string;
    status: MyDocumentStatus;
    rejectionReason: string | null;
}

export interface MyDocumentPageResponse {
    documents: MyDocumentResponse[];
    page: number;
    size: number;
    totalElements: number;
    totalPages: number;
}

export interface MyDocumentListRequest {
    page: number;
    size: number;
    keyword?: string;
    status?: MyDocumentStatus;
}

export interface UpdateMyDocumentRequest {
    title: string;
    description: string;
}

export interface UpdateMyDocumentVariables {
    documentId: string;
    request: UpdateMyDocumentRequest;
}

/** GET /me/documents — list documents owned by the authenticated user. */
export async function getMyDocuments(
    request: MyDocumentListRequest
): Promise<MyDocumentPageResponse> {
    const response = await privateClient.get<MyDocumentPageResponse>(
        '/me/documents',
        { params: request }
    );
    return response.data;
}

/** PATCH /me/documents/{id} — update editable metadata of an owned document. */
export async function updateMyDocument({
    documentId,
    request,
}: UpdateMyDocumentVariables): Promise<MyDocumentResponse> {
    const response = await privateClient.patch<MyDocumentResponse>(
        `/me/documents/${documentId}`,
        request
    );
    return response.data;
}

/** DELETE /me/documents/{id} — soft-delete an owned document. */
export async function deleteMyDocument(documentId: string): Promise<void> {
    await privateClient.delete(`/me/documents/${documentId}`);
}
