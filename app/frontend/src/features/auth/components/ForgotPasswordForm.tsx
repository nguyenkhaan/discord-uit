import { ArrowLeft, Mail } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Notice } from '@/components/common/Notice';
import { useForgotPasswordMutation } from '@/features/auth/auth.hooks';
import { getApiErrorMessage } from '@/lib/api-error';

export function ForgotPasswordForm() {
    const [email, setEmail] = useState('');
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');
    const { mutate, isPending } = useForgotPasswordMutation();
    function submit(e: FormEvent) {
        e.preventDefault();
        setError('');
        setSuccess(false);
        mutate(
            { email: email.trim() },
            {
                onSuccess: () => setSuccess(true),
                onError: (err) =>
                    setError(
                        getApiErrorMessage(
                            err,
                            {
                                400: 'Địa chỉ email không hợp lệ.',
                                429: 'Bạn đã gửi quá nhiều yêu cầu đặt lại mật khẩu. Vui lòng thử lại sau 15 phút.',
                            },
                            'Không thể gửi yêu cầu đặt lại mật khẩu. Vui lòng kiểm tra kết nối và thử lại.'
                        )
                    ),
            }
        );
    }
    return (
        <div className="space-y-5">
            <Link
                to="/login"
                className="inline-flex items-center gap-1.5 text-caption text-muted hover:text-strong"
            >
                <ArrowLeft size={14} />
                Quay lại đăng nhập
            </Link>
            <div>
                <h1 className="text-[28px] font-bold tracking-[-.02em] text-strong">
                    Quên mật khẩu
                </h1>
                <p className="mt-1.5 text-muted">
                    Nhập email đã đăng ký, chúng tôi gửi liên kết đặt lại.
                </p>
            </div>
            <form onSubmit={submit} className="space-y-5">
                <div>
                    <label
                        htmlFor="forgot-email"
                        className="mb-1.5 block text-label font-medium text-default"
                    >
                        Email
                    </label>
                    <Input
                        id="forgot-email"
                        size="lg"
                        type="email"
                        required
                        disabled={isPending}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />
                </div>
                {error && <Notice tone="neg">{error}</Notice>}
                <Button size="lg" type="submit" fullWidth disabled={isPending}>
                    {isPending ? 'Đang gửi...' : 'Gửi liên kết'}
                </Button>
            </form>
            {success && (
                <div className="space-y-2">
                    <p
                        role="status"
                        className="text-label font-semibold text-pos"
                    >
                        Kiểm tra email của bạn
                    </p>
                    <Notice
                        tone="pos"
                        icon={<Mail className="shrink-0" size={16} />}
                    >
                        Nếu email đã đăng ký, bạn sẽ nhận được liên kết trong
                        vài phút. Liên kết có hiệu lực 30 phút. Nhớ kiểm tra hòm
                        thư spam nữa nhé.
                    </Notice>
                </div>
            )}
        </div>
    );
}
