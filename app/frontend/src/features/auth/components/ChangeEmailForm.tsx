import { useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Notice } from '@/components/common/Notice';
import { Pill } from '@/components/common/Pill';
import { useAuth } from '@/context/useAuth';
import {
    authKeys,
    useChangeEmailMutation,
    useLogoutMutation,
} from '@/features/auth/auth.hooks';
import { performAccountChange } from '@/features/profile/account-change';
import { getApiErrorMessage } from '@/lib/api-error';

export function ChangeEmailForm() {
    const { user, logout: signOut } = useAuth();
    const queryClient = useQueryClient();
    const navigate = useNavigate();
    const change = useChangeEmailMutation();
    const logout = useLogoutMutation();
    const [newEmail, setNewEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [result, setResult] = useState<{ logoutFailed: boolean } | null>(
        null
    );
    const pending = change.isPending || logout.isPending;
    async function submit(event: FormEvent) {
        event.preventDefault();
        if (!newEmail.trim() || !password || pending) return;
        setError('');
        try {
            setResult(
                await performAccountChange(
                    () =>
                        change.mutateAsync({
                            newEmail: newEmail.trim(),
                            currentPassword: password,
                        }),
                    () => logout.mutateAsync()
                )
            );
        } catch (failure) {
            setError(
                getApiErrorMessage(
                    failure,
                    {
                        400: 'Email mới hoặc mật khẩu hiện tại không hợp lệ.',
                        409: 'Email này đã được sử dụng.',
                        429: 'Vui lòng đợi trước khi yêu cầu lại.',
                    },
                    'Không thể gửi xác thực email. Vui lòng thử lại.'
                )
            );
        }
    }
    async function handleRelogin() {
        if (result?.logoutFailed) {
            try {
                await signOut();
            } catch {
                // AuthProvider.logout clears session in finally.
            }
        } else {
            queryClient.setQueryData(authKeys.me, null);
        }
        navigate('/login', { replace: true });
    }
    return (
        <div className="space-y-3">
            <h2 className="text-section font-semibold text-strong">Email</h2>
            <p className="flex flex-wrap items-center gap-2 text-label">
                <span className="text-faint">Hiện tại:</span>
                <span className="font-semibold text-strong">
                    {user?.email || 'Chưa có email'}
                </span>
                {user?.emailVerifiedAt && <Pill tone="pos">Đã xác thực</Pill>}
            </p>
            {result ? (
                <div className="space-y-3">
                    <Notice tone={result.logoutFailed ? 'warn' : 'pos'}>
                        {result.logoutFailed
                            ? 'Đã gửi liên kết xác thực nhưng không thể đăng xuất. Vui lòng đăng xuất thủ công. Nhớ kiểm tra hòm thư spam nữa nhé.'
                            : `Đã gửi liên kết xác thực đến ${newEmail}. Vui lòng kiểm tra email. Nhớ kiểm tra hòm thư spam nữa nhé.`}
                    </Notice>
                    <Button
                        type="button"
                        variant="secondary"
                        onClick={() => void handleRelogin()}
                    >
                        Đăng nhập lại
                    </Button>
                </div>
            ) : user?.accountType === 'UIT' ? (
                <p className="text-label text-muted">
                    Email của tài khoản UIT được quản lý qua SSO.
                </p>
            ) : (
                <form
                    onSubmit={(event) => void submit(event)}
                    className="space-y-3"
                >
                    <div>
                        <label
                            htmlFor="change-new-email"
                            className="mb-1.5 block text-label font-semibold text-default"
                        >
                            Email mới
                        </label>
                        <Input
                            id="change-new-email"
                            type="email"
                            required
                            autoComplete="email"
                            value={newEmail}
                            onChange={(event) =>
                                setNewEmail(event.target.value)
                            }
                            disabled={pending}
                            placeholder="email@vidu.com"
                        />
                    </div>
                    <div>
                        <label
                            htmlFor="email-current-password"
                            className="mb-1.5 block text-label font-semibold text-default"
                        >
                            Mật khẩu xác nhận
                        </label>
                        <Input
                            id="email-current-password"
                            type="password"
                            required
                            autoComplete="current-password"
                            value={password}
                            onChange={(event) =>
                                setPassword(event.target.value)
                            }
                            disabled={pending}
                        />
                    </div>
                    {error && <Notice tone="neg">{error}</Notice>}
                    <Button
                        type="submit"
                        variant="secondary"
                        disabled={pending || !newEmail.trim() || !password}
                    >
                        {pending ? 'Đang xử lý...' : 'Gửi mã xác thực'}
                    </Button>
                </form>
            )}
        </div>
    );
}
