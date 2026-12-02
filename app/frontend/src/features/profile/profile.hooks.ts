import { useMutation, useQueryClient } from '@tanstack/react-query';

import { authKeys } from '@/features/auth/auth.hooks';
import {
    confirmPasswordChangeOtp,
    requestPasswordChangeOtp,
    updateProfile,
    uploadProfileAvatar,
} from '@/features/profile/profile.service';
import type {
    ConfirmPasswordChangeOtpRequest,
    RequestPasswordChangeOtpRequest,
    UpdateProfileRequest,
} from '@/features/profile/profile.service';

export function useUploadProfileAvatarMutation() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationKey: ['profile', 'avatar', 'upload'],
        mutationFn: uploadProfileAvatar,
        onSuccess: (user) => {
            queryClient.setQueryData(authKeys.me, user);
        },
    });
}

export function useUpdateProfileMutation() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationKey: ['profile', 'update'],
        mutationFn: (request: UpdateProfileRequest) => updateProfile(request),
        onSuccess: (user) => {
            queryClient.setQueryData(authKeys.me, user);
        },
    });
}

export function useRequestPasswordChangeOtpMutation() {
    return useMutation({
        mutationKey: ['profile', 'password-change', 'request-otp'],
        mutationFn: (request: RequestPasswordChangeOtpRequest) =>
            requestPasswordChangeOtp(request),
    });
}

export function useConfirmPasswordChangeOtpMutation() {
    return useMutation({
        mutationKey: ['profile', 'password-change', 'confirm-otp'],
        mutationFn: (request: ConfirmPasswordChangeOtpRequest) =>
            confirmPasswordChangeOtp(request),
    });
}
