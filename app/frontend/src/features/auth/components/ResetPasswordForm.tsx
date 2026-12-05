import { TriangleAlert } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { EyeIcon, EyeOffIcon } from '@/features/auth/components/AuthShared';
import { useResetPasswordMutation } from '@/features/auth/auth.hooks';
export function ResetPasswordForm({ token }: { token: string }) {
    const [password, setPassword] = useState('');
    const [confirm, setConfirm] = useState('');
    const [success, setSuccess] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const { mutate, isPending } = useResetPasswordMutation();
    const valid =
        password.length >= 8 &&
        /\d/.test(password) &&
        /[!@#$%^&*(),.?":{}|<>]/.test(password) &&
        password === confirm;
    function submit(e: FormEvent) {
        e.preventDefault();
        if (password !== confirm) return;
        mutate(
            { newPassword: password, token },
            {
                onSuccess: () => setSuccess(true),
                onError: () => setSuccess(true),
            }
        );
    }
    if (!token.trim())
        return (
            <div className="space-y-4">
                <h1 className="text-[28px] font-bold tracking-[-.02em] text-strong">
                    Liên kết đã hết hạn
                </h1>
                <div className="space-y-2 rounded-xl border border-card bg-surface p-4 shadow-e1">
                    <p className="flex items-center gap-2 font-semibold text-strong">
                        <TriangleAlert size={16} />
                        Liên kết đặt lại mật khẩu không hợp lệ hoặc đã hết hạn
                    </p>
                    <p className="text-caption text-muted">
                        Liên kết chỉ dùng được một lần trong 30 phút.
                    </p>
                    <Link
                        to="/forgot-password"
                        className="inline-block rounded-lg border border-control px-2.5 py-1 text-caption text-default hover:bg-hovered"
                    >
                        Gửi lại liên kết
                    </Link>
                </div>
            </div>
        );
    if (success)
        return (
            <div className="space-y-5">
                <h1 className="text-[28px] font-bold text-strong">
                    Yêu cầu đã được xử lý
                </h1>
                <p className="text-muted">
                    Nếu liên kết hợp lệ, mật khẩu của bạn đã được thay đổi.
                </p>
                <Link to="/login" className="text-accent-ink hover:underline">
                    Quay lại đăng nhập
                </Link>
            </div>
        );
    return (
        <div className="space-y-5">
            <h1 className="text-[28px] font-bold tracking-[-.02em] text-strong">
                Đặt mật khẩu mới
            </h1>
            <form onSubmit={submit} className="space-y-5">
                <div>
                    <label
                        htmlFor="new-password"
                        className="mb-1.5 block text-label font-medium text-default"
                    >
                        Mật khẩu mới
                    </label>
                    <Input
                        id="new-password"
                        endAdornment={
                            <Button
                                size="icon"
                                variant="ghost"
                                aria-label={
                                    showPassword
                                        ? 'Ẩn mật khẩu'
                                        : 'Hiện mật khẩu'
                                }
                                aria-pressed={showPassword}
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                            </Button>
                        }
                        size="lg"
                        type={showPassword ? 'text' : 'password'}
                        required
                        disabled={isPending}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                </div>
                <div>
                    <label
                        htmlFor="confirm-password"
                        className="mb-1.5 block text-label font-medium text-default"
                    >
                        Nhập lại
                    </label>
                    <Input
                        id="confirm-password"
                        size="lg"
                        type={showPassword ? 'text' : 'password'}
                        required
                        disabled={isPending}
                        value={confirm}
                        onChange={(e) => setConfirm(e.target.value)}
                    />
                </div>
                <p className="text-caption text-muted">
                    Mật khẩu tối thiểu 8 ký tự, gồm ít nhất một chữ số và một ký
                    tự đặc biệt.
                </p>
                <Button
                    size="lg"
                    type="submit"
                    fullWidth
                    disabled={isPending || !valid}
                >
                    Lưu mật khẩu
                </Button>
            </form>
        </div>
    );
}
