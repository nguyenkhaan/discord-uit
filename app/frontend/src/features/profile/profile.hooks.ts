import { useMutation, useQueryClient } from '@tanstack/react-query';

import { authKeys } from '@/features/auth/auth.hooks';
import { uploadProfileAvatar } from '@/features/profile/profile.service';

export function useUploadProfileAvatarMutation() {
    const queryClient = useQueryClient();

    return useMutation({
        mutationKey: ['profile', 'avatar', 'upload'],
        mutationFn: uploadProfileAvatar,
        onSuccess: (user) => {
            // The avatar is part of /me, which also feeds the global account menu.
            queryClient.setQueryData(authKeys.me, user);
        },
    });
}
