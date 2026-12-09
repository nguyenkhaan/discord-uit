// src/features/auth/auth.service.ts
import { privateClient, publicClient } from '@/api/client';
import type { components } from '@/contract/api-contract';
import type { CurrentUser } from './auth.type';

type LoginRequest = components['schemas']['LoginRequest'];
type LoginResponse = components['schemas']['LoginResponse'];
type RegisterRequest = components['schemas']['RegisterRequest'];
type RegisterResponse = components['schemas']['RegisterResponse'];
type VerifyEmailRequest = components['schemas']['VerifyEmailRequest'];
type ConfirmEmailChangeRequest =
    components['schemas']['ConfirmEmailChangeRequest'];

type ForgotPasswordRequest = components['schemas']['ForgotPasswordRequest'];
type ResetPasswordRequest = components['schemas']['ResetPasswordRequest'];
type ChangePasswordRequest = components['schemas']['ChangePasswordRequest'];
// SỬA LỖI HÌNH 3: Đổi tên schema thành EmailChangeRequest cho khớp với OpenAPI
type EmailChangeRequest = components['schemas']['EmailChangeRequest'];

const AUTH_ENDPOINTS = {
    login: '/auth/login',
    register: '/auth/register',
    verifyEmail: '/auth/verify-email',
    confirmEmailChange: '/auth/confirm-email-change',
    refresh: '/auth/refresh',
    logout: '/auth/logout',
    logoutAll: '/auth/logout-all',
    forgotPassword: '/auth/forgot-password',
    resetPassword: '/auth/reset-password',
    changePassword: '/me/password-change',
    changeEmail: '/me/email-change',
} as const;

export async function login(request: LoginRequest): Promise<LoginResponse> {
    const response = await publicClient.post<LoginResponse>(
        AUTH_ENDPOINTS.login,
        request
    );
    return response.data;
}

export async function register(
    request: RegisterRequest
): Promise<RegisterResponse> {
    const response = await publicClient.post<RegisterResponse>(
        AUTH_ENDPOINTS.register,
        request
    );
    return response.data;
}

export async function verifyEmail(request: VerifyEmailRequest): Promise<void> {
    await publicClient.post(AUTH_ENDPOINTS.verifyEmail, request);
}

export async function confirmEmailChange(
    request: ConfirmEmailChangeRequest
): Promise<void> {
    await publicClient.post(AUTH_ENDPOINTS.confirmEmailChange, request);
}

export async function refreshToken(): Promise<void> {
    await publicClient.post(AUTH_ENDPOINTS.refresh);
}

export async function logout(): Promise<void> {
    await privateClient.post(AUTH_ENDPOINTS.logout);
}

export async function logoutAll(): Promise<void> {
    await privateClient.post(AUTH_ENDPOINTS.logoutAll);
}

export async function forgotPassword(
    request: ForgotPasswordRequest
): Promise<void> {
    await publicClient.post(AUTH_ENDPOINTS.forgotPassword, request);
}

export async function resetPassword(
    request: ResetPasswordRequest
): Promise<void> {
    await publicClient.post(AUTH_ENDPOINTS.resetPassword, request);
}

export async function changePassword(
    request: ChangePasswordRequest
): Promise<void> {
    await privateClient.post(AUTH_ENDPOINTS.changePassword, request);
}

export async function changeEmail(request: EmailChangeRequest): Promise<void> {
    await privateClient.post(AUTH_ENDPOINTS.changeEmail, request);
}

export async function getMe(): Promise<CurrentUser> {
    const res = await privateClient.get<CurrentUser>('/me');
    return res.data;
}