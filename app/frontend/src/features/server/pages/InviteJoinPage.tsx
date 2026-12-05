import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { InviteJoinCard } from '@/features/server/components/InviteJoinCard';
import { InviteStatusMessage } from '@/features/server/components/InviteStatusMessage';
import {
    useInviteLinkDetails,
    useJoinServerByInviteMutation,
} from '@/features/server/server-invite.hooks';
import { getInviteStatus } from '@/features/server/server-invite.utils';
import { getApiErrorMessage, getApiErrorStatus } from '@/lib/api-error';
import { showToast } from '@/lib/toast';
export default function InviteJoinPage() {
    const { token = '' } = useParams<{ token: string }>();
    const navigate = useNavigate();
    const [joinError, setJoinError] = useState('');
    const [errorStatus, setErrorStatus] = useState<number>();
    const invite = useInviteLinkDetails(token);
    const join = useJoinServerByInviteMutation();
    function handleJoin() {
        setJoinError('');
        setErrorStatus(undefined);
        join.mutate(token, {
            onSuccess: ({ serverId, serverName }) => {
                showToast(`Đã tham gia ${serverName || 'server'}.`);
                navigate(serverId ? `/servers/${serverId}` : '/servers', {
                    replace: true,
                });
            },
            onError: (error) => {
                const status = getApiErrorStatus(error);
                setErrorStatus(status);
                if (status === 410) void invite.refetch();
                if (status !== 409 && status !== 410)
                    setJoinError(
                        getApiErrorMessage(
                            error,
                            { 404: 'Server không còn tồn tại.' },
                            'Không thể tham gia server. Vui lòng thử lại.'
                        )
                    );
            },
        });
    }
    const status = invite.data
        ? getInviteStatus(invite.data, errorStatus)
        : null;
    return (
        <main className="relative flex min-h-svh flex-col items-center justify-center gap-5 bg-app px-4 py-20">
            <Link
                to="/home"
                className="absolute top-6 left-8 flex items-center gap-2 text-lg font-bold text-strong"
            >
                <svg
                    width="32"
                    height="32"
                    viewBox="0 0 36 36"
                    aria-hidden="true"
                >
                    <rect width="36" height="36" rx="10" fill="#2453D6" />
                    <path
                        d="M11 10v9a7 7 0 0 0 14 0v-9"
                        fill="none"
                        stroke="white"
                        strokeWidth="3"
                        strokeLinecap="round"
                    />
                    <circle cx="25" cy="10" r="2.6" fill="white" />
                </svg>
                UIT Connect
            </Link>
            <div className="w-full max-w-[560px]">
                {invite.isPending ? (
                    <div
                        aria-label="Đang tải lời mời"
                        className="h-80 animate-pulse rounded-xl bg-raised"
                    />
                ) : invite.isError ? (
                    <InviteStatusMessage
                        title="Không tải được lời mời"
                        description="Vui lòng kiểm tra liên kết và thử lại."
                    />
                ) : status ? (
                    <InviteStatusMessage
                        title={
                            status === 'expired'
                                ? 'Liên kết đã hết hạn'
                                : status === 'revoked'
                                  ? 'Liên kết đã bị thu hồi'
                                  : status === 'member'
                                    ? 'Bạn đã là thành viên'
                                    : 'Liên kết không còn hiệu lực'
                        }
                        tone={
                            status === 'member'
                                ? 'info'
                                : status === 'revoked'
                                  ? 'neg'
                                  : 'warn'
                        }
                        actionLabel={
                            status === 'member' && invite.data.serverId
                                ? 'Mở server'
                                : 'Về trang chủ'
                        }
                        actionTo={
                            status === 'member' && invite.data.serverId
                                ? `/servers/${invite.data.serverId}`
                                : '/home'
                        }
                    />
                ) : (
                    <InviteJoinCard
                        invite={invite.data}
                        isJoining={join.isPending}
                        errorMessage={joinError}
                        onJoin={handleJoin}
                    />
                )}
            </div>
        </main>
    );
}
