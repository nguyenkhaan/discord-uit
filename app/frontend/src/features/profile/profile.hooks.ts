import {
    keepPreviousData,
    useMutation,
    useQuery,
    useQueryClient,
} from '@tanstack/react-query';

import { authKeys } from '@/features/auth/auth.hooks';
import {
    confirmPasswordChangeOtp,
    deleteMyDocument,
    deleteMyForumPost,
    getMyDocuments,
    getMyForumPosts,
    requestPasswordChangeOtp,
    updateMyDocument,
    updateMyForumPost,
    updateProfile,
    uploadProfileAvatar,
} from '@/features/profile/profile.service';
import type {
    ConfirmPasswordChangeOtpRequest,
    RequestPasswordChangeOtpRequest,
    MyDocumentListRequest,
    MyForumPostListRequest,
    UpdateMyDocumentVariables,
    UpdateMyForumPostVariables,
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

export const myDocumentKeys = {
    all: ['profile', 'my-documents'] as const,
    lists: () => [...myDocumentKeys.all, 'list'] as const,
    list: (request: MyDocumentListRequest) =>
        [...myDocumentKeys.lists(), request] as const,
};

export function useMyDocumentsQuery(request: MyDocumentListRequest) {
    return useQuery({
        queryKey: myDocumentKeys.list(request),
        queryFn: () => getMyDocuments(request),
        placeholderData: keepPreviousData,
    });
}

export function useUpdateMyDocumentMutation() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (variables: UpdateMyDocumentVariables) =>
            updateMyDocument(variables),
        onSuccess: () =>
            queryClient.invalidateQueries({ queryKey: myDocumentKeys.all }),
    });
}

export function useDeleteMyDocumentMutation() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: deleteMyDocument,
        onSuccess: () =>
            queryClient.invalidateQueries({ queryKey: myDocumentKeys.all }),
    });
}

export const myForumPostKeys = {
    all: ['profile', 'my-forum-posts'] as const,
    lists: () => [...myForumPostKeys.all, 'list'] as const,
    list: (request: MyForumPostListRequest) =>
        [...myForumPostKeys.lists(), request] as const,
};

export function useMyForumPostsQuery(request: MyForumPostListRequest) {
    return useQuery({
        queryKey: myForumPostKeys.list(request),
        queryFn: () => getMyForumPosts(request),
        placeholderData: keepPreviousData,
    });
}

export function useUpdateMyForumPostMutation() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: (variables: UpdateMyForumPostVariables) =>
            updateMyForumPost(variables),
        onSuccess: () =>
            queryClient.invalidateQueries({ queryKey: myForumPostKeys.all }),
    });
}

export function useDeleteMyForumPostMutation() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: deleteMyForumPost,
        onSuccess: () =>
            queryClient.invalidateQueries({ queryKey: myForumPostKeys.all }),
    });
}
