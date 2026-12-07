import { useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Notice } from '@/components/common/Notice';
import { useAuth } from '@/context/useAuth';
import { authKeys, useChangePasswordMutation } from '@/features/auth/auth.hooks';
import { getApiErrorMessage } from '@/lib/api-error';

export function ChangePasswordForm() {
    const { user } = useAuth();
    const queryClient = useQueryClient();
    const navigate = useNavigate();
    const change = useChangePasswordMutation();
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmation, setConfirmation] = useState('');
    const [error, setError] = useState('');
    const [changed, setChanged] = useState(false);
    const pending = change.isPending;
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
            await change.mutateAsync({ currentPassword, newPassword });
            setCurrentPassword('');
            setNewPassword('');
            setConfirmation('');
            setChanged(true);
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
    function handleRelogin() {
        queryClient.setQueryData(authKeys.me, null);
        navigate('/login', { replace: true });
    }
    return (
        <section className="rounded-xl border border-card bg-surface p-5 shadow-e1">
            <h2 className="mb-3 text-section font-semibold text-strong">
                Mật khẩu
            </h2>
            {changed ? (
                <div className="space-y-3">
                    <Notice tone="pos">
                        Đã đổi mật khẩu. Vui lòng đăng nhập lại.
                    </Notice>
                    <Button
                        type="button"
                        variant="secondary"
                        onClick={handleRelogin}
                    >
                        Đăng nhập lại
                    </Button>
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
