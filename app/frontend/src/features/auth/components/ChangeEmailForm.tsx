import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Notice } from '@/components/common/Notice';
import { Pill } from '@/components/common/Pill';
import { useAuth } from '@/context/useAuth';
import {
    useChangeEmailMutation,
    useLogoutMutation,
} from '@/features/auth/auth.hooks';
import { performAccountChange } from '@/features/profile/account-change';
import { getApiErrorMessage } from '@/lib/api-error';

export function ChangeEmailForm() {
    const { user } = useAuth();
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
                            ? 'Đã gửi liên kết xác thực nhưng không thể đăng xuất. Vui lòng đăng xuất thủ công.'
                            : `Đã gửi liên kết xác thực đến ${newEmail}. Vui lòng kiểm tra email.`}
                    </Notice>
                    <Link
                        to="/login"
                        className="text-label font-semibold text-accent-ink"
                    >
                        Đăng nhập lại
                    </Link>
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
