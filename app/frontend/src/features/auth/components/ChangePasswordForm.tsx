import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Notice } from '@/components/common/Notice';
import { useAuth } from '@/context/useAuth';
import {
    useChangePasswordMutation,
    useLogoutMutation,
} from '@/features/auth/auth.hooks';
import { performAccountChange } from '@/features/profile/account-change';
import { getApiErrorMessage } from '@/lib/api-error';

export function ChangePasswordForm() {
    const { user } = useAuth();
    const change = useChangePasswordMutation();
    const logout = useLogoutMutation();
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmation, setConfirmation] = useState('');
    const [error, setError] = useState('');
    const [result, setResult] = useState<{ logoutFailed: boolean } | null>(
        null
    );
    const pending = change.isPending || logout.isPending;
    const valid =
        newPassword.length >= 8 &&
        /\d/.test(newPassword) &&
        /[!@#$%^&*(),.?":{}|<>]/.test(newPassword);
    async function submit(event: FormEvent) {
        event.preventDefault();
        if (
            !currentPassword ||
            !valid ||
            newPassword !== confirmation ||
            pending
        )
            return;
        setError('');
        try {
            setResult(
                await performAccountChange(
                    () => change.mutateAsync({ currentPassword, newPassword }),
                    () => logout.mutateAsync()
                )
            );
        } catch (failure) {
            setError(
                getApiErrorMessage(
                    failure,
                    {
                        400: 'Mật khẩu hiện tại hoặc mật khẩu mới không hợp lệ.',
                        429: 'Bạn đã thử quá nhiều lần. Vui lòng thử lại sau.',
                    },
                    'Không thể đổi mật khẩu. Vui lòng thử lại.'
                )
            );
        }
    }
    return (
        <section className="rounded-xl border border-card bg-surface p-5 shadow-e1">
            <h2 className="mb-3 text-section font-semibold text-strong">
                Mật khẩu
            </h2>
            {result ? (
                <div className="space-y-3">
                    <Notice tone={result.logoutFailed ? 'warn' : 'pos'}>
                        {result.logoutFailed
                            ? 'Đã đổi mật khẩu nhưng không thể đăng xuất. Vui lòng đăng xuất thủ công.'
                            : 'Đã đổi mật khẩu. Vui lòng đăng nhập lại.'}
                    </Notice>
                    <Link
                        className="text-label font-semibold text-accent-ink"
                        to="/login"
                    >
                        Đăng nhập lại
                    </Link>
                </div>
            ) : user?.accountType === 'UIT' ? (
                <p className="text-label text-muted">
                    Tài khoản UIT đăng nhập bằng SSO và không thể đổi mật khẩu
                    tại đây.
                </p>
            ) : (
                <form
                    onSubmit={(event) => void submit(event)}
                    className="space-y-3"
                >
                    <div>
                        <label
                            className="mb-1.5 block text-label font-semibold text-default"
                            htmlFor="change-current-password"
                        >
                            Mật khẩu hiện tại
                        </label>
                        <Input
                            id="change-current-password"
                            type="password"
                            autoComplete="current-password"
                            required
                            value={currentPassword}
                            onChange={(event) =>
                                setCurrentPassword(event.target.value)
                            }
                            disabled={pending}
                        />
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                            <label
                                className="mb-1.5 block text-label font-semibold text-default"
                                htmlFor="change-new-password"
                            >
                                Mật khẩu mới
                            </label>
                            <Input
                                id="change-new-password"
                                type="password"
                                autoComplete="new-password"
                                required
                                value={newPassword}
                                onChange={(event) =>
                                    setNewPassword(event.target.value)
                                }
                                disabled={pending}
                            />
                        </div>
                        <div>
                            <label
                                className="mb-1.5 block text-label font-semibold text-default"
                                htmlFor="change-confirm-password"
                            >
                                Nhập lại
                            </label>
                            <Input
                                id="change-confirm-password"
                                type="password"
                                autoComplete="new-password"
                                required
                                value={confirmation}
                                onChange={(event) =>
                                    setConfirmation(event.target.value)
                                }
                                disabled={pending}
                                aria-invalid={Boolean(
                                    confirmation && confirmation !== newPassword
                                )}
                            />
                        </div>
                    </div>
                    {confirmation && confirmation !== newPassword && (
                        <p role="alert" className="text-caption text-neg">
                            Mật khẩu nhập lại không khớp.
                        </p>
                    )}
                    <p className="text-caption text-muted">
                        Tối thiểu 8 ký tự, có chữ số và ký tự đặc biệt.
                    </p>
                    {error && <Notice tone="neg">{error}</Notice>}
                    <Button
                        type="submit"
                        disabled={
                            pending ||
                            !currentPassword ||
                            !valid ||
                            newPassword !== confirmation
                        }
                    >
                        {pending ? 'Đang xử lý...' : 'Đổi mật khẩu'}
                    </Button>
                </form>
            )}
        </section>
    );
}
