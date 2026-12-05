import { useMutation, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@/context/useAuth';
import { authKeys } from '@/features/auth/auth.hooks';
import type { CurrentUser } from '@/features/auth/auth.type';
import {
    deleteMyAvatar,
    deleteMyCover,
    uploadMyAvatar,
    uploadMyCover,
} from '@/features/profile/profile.service';

function useSyncProfileUser() {
    const queryClient = useQueryClient();
    const { refreshUser } = useAuth();

    return async (updated: CurrentUser) => {
        queryClient.setQueryData(authKeys.me, updated);
        await refreshUser();
    };
}

export function useUploadMyAvatarMutation() {
    const sync = useSyncProfileUser();
    return useMutation({
        mutationFn: uploadMyAvatar,
        onSuccess: sync,
    });
}

export function useDeleteMyAvatarMutation() {
    const sync = useSyncProfileUser();
    return useMutation({
        mutationFn: deleteMyAvatar,
        onSuccess: sync,
    });
}

export function useUploadMyCoverMutation() {
    const sync = useSyncProfileUser();
    return useMutation({
        mutationFn: uploadMyCover,
        onSuccess: sync,
    });
}

export function useDeleteMyCoverMutation() {
    const sync = useSyncProfileUser();
    return useMutation({
        mutationFn: deleteMyCover,
        onSuccess: sync,
    });
}
