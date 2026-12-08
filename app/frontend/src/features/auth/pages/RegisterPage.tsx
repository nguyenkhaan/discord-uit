import registerImage from '@/assets/images/register.png';
import { useState, type FormEvent } from 'react';
import { Check, MailCheck, X } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/common/Button';
import { buttonVariants } from '@/components/common/buttonVariants';
import { Input } from '@/components/common/Input';
import { Notice } from '@/components/common/Notice';
import { useRegisterMutation } from '@/features/auth/auth.hooks';
import { getApiErrorMessage } from '@/lib/api-error';
import {
    AuthLayout,
    EyeIcon,
    EyeOffIcon,
} from '@/features/auth/components/AuthShared';

export default function RegisterPage() {
    const [searchParams] = useSearchParams();
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showRepeat, setShowRepeat] = useState(false);
    const [error, setError] = useState('');
    const [registeredEmail, setRegisteredEmail] = useState('');
    const { mutate, isPending } = useRegisterMutation();

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        const email = String(form.get('email')).trim();
        if (password !== form.get('repeatPassword')) {
            setError('Mật khẩu xác nhận không khớp.');
            return;
        }
        setError('');
        mutate(
            { email, password, fullName: String(form.get('fullName')).trim() },
            {
                onSuccess: () => setRegisteredEmail(email),
                onError: (err) =>
                    setError(
                        getApiErrorMessage(
                            err,
                            {
                                400: 'Thông tin không hợp lệ. Lưu ý: không dùng email @uit.edu.vn.',
                                409: 'Email này đã được sử dụng.',
                                429: 'Bạn thao tác quá nhiều lần. Vui lòng thử lại sau.',
                            },
                            'Không thể tạo tài khoản. Vui lòng thử lại.'
                        )
                    ),
            }
        );
    }

    if (registeredEmail)
        return (
            <AuthLayout image={registerImage}>
                <div className="space-y-6">
                    <div className="grid size-14 place-items-center rounded-full bg-pos-bg text-pos">
                        <MailCheck size={26} aria-hidden="true" />
                    </div>
                    <div className="space-y-2">
                        <h1 className="text-[28px] font-bold tracking-[-.02em] text-strong">
                            Kiểm tra email của bạn
                        </h1>
                        <p className="leading-relaxed text-muted">
                            Chúng tôi đã gửi liên kết xác thực tới địa chỉ:
                        </p>
                    </div>
                    <p
                        role="status"
                        className="rounded-xl border border-card bg-surface px-4 py-3 font-semibold break-all text-strong shadow-e1"
                    >
                        {registeredEmail}
                    </p>
                    <p className="leading-relaxed text-muted">
                        Mở email và nhấn nút{' '}
                        <b className="text-default">Xác thực email</b> để kích
                        hoạt tài khoản. Liên kết có hiệu lực trong 48 giờ. Không
                        thấy email? Hãy kiểm tra cả thư mục Spam.
                    </p>
                    <Link
                        to="/login"
                        className={buttonVariants({
                            size: 'lg',
                            fullWidth: true,
                        })}
                    >
                        Đến trang đăng nhập
                    </Link>
                </div>
            </AuthLayout>
        );

    return (
        <AuthLayout image={registerImage}>
            <div className="space-y-5">
                <div>
                    <h1 className="text-[28px] font-bold tracking-[-.02em] text-strong">
                        Tạo tài khoản
                    </h1>
                    <p className="mt-1.5 text-muted">
                        Đã có tài khoản?{' '}
                        <Link
                            to="/login"
                            className="text-accent-ink hover:underline"
                        >
                            Đăng nhập
                        </Link>
                    </p>
                </div>
                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label
                            htmlFor="register-name"
                            className="mb-1.5 block text-label font-medium text-default"
                        >
                            Họ và tên
                        </label>
                        <Input
                            id="register-name"
                            name="fullName"
                            size="lg"
                            autoComplete="name"
                            maxLength={100}
                            required
                        />
                    </div>
                    <div>
                        <label
                            htmlFor="register-email"
                            className="mb-1.5 block text-label font-medium text-default"
                        >
                            Email
                        </label>
                        <Input
                            id="register-email"
                            name="email"
                            size="lg"
                            type="email"
                            autoComplete="email"
                            maxLength={254}
                            defaultValue={searchParams.get('email') ?? ''}
                            required
                            aria-describedby="register-email-help"
                        />
                        <p
                            id="register-email-help"
                            className="mt-1.5 text-caption text-faint"
                        >
                            Không sử dụng email @uit.edu.vn
                        </p>
                    </div>
                    <div>
                        <label
                            htmlFor="register-password"
                            className="mb-1.5 block text-label font-medium text-default"
                        >
                            Mật khẩu
                        </label>
                        <Input
                            id="register-password"
                            name="password"
                            size="lg"
                            value={password}
                            onChange={(event) =>
                                setPassword(event.target.value)
                            }
                            autoComplete="new-password"
                            maxLength={72}
                            minLength={8}
                            type={showPassword ? 'text' : 'password'}
                            required
                            aria-describedby="register-password-help"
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
                                    onClick={() =>
                                        setShowPassword(!showPassword)
                                    }
                                >
                                    {showPassword ? (
                                        <EyeOffIcon />
                                    ) : (
                                        <EyeIcon />
                                    )}
                                </Button>
                            }
                        />
                        <div
                            id="register-password-help"
                            className="mt-2 space-y-1 text-caption text-faint"
                        >
                            {[
                                [password.length >= 8, 'Ít nhất 8 ký tự'],
                                [
                                    /[a-z]/.test(password) &&
                                        /[A-Z]/.test(password),
                                    'Có chữ hoa và chữ thường',
                                ],
                                [/\d/.test(password), 'Có ít nhất một chữ số'],
                            ].map(([valid, label]) => (
                                <p
                                    key={String(label)}
                                    className={
                                        valid
                                            ? 'flex items-center gap-1.5 text-pos'
                                            : 'flex items-center gap-1.5 text-faint'
                                    }
                                >
                                    {valid ? (
                                        <Check size={14} />
                                    ) : (
                                        <X size={14} />
                                    )}{' '}
                                    {label}
                                </p>
                            ))}
                        </div>
                    </div>
                    <div>
                        <label
                            htmlFor="register-confirm"
                            className="mb-1.5 block text-label font-medium text-default"
                        >
                            Xác nhận mật khẩu
                        </label>
                        <Input
                            id="register-confirm"
                            name="repeatPassword"
                            size="lg"
                            type={showRepeat ? 'text' : 'password'}
                            autoComplete="new-password"
                            maxLength={72}
                            required
                            endAdornment={
                                <Button
                                    size="icon"
                                    variant="ghost"
                                    aria-label={
                                        showRepeat
                                            ? 'Ẩn mật khẩu xác nhận'
                                            : 'Hiện mật khẩu xác nhận'
                                    }
                                    aria-pressed={showRepeat}
                                    onClick={() => setShowRepeat(!showRepeat)}
                                >
                                    {showRepeat ? <EyeOffIcon /> : <EyeIcon />}
                                </Button>
                            }
                        />
                    </div>
                    <label className="flex items-start gap-2 text-caption text-muted">
                        <input
                            name="terms"
                            type="checkbox"
                            required
                            className="mt-1 accent-accent"
                        />
                        <span>
                            Tôi đồng ý với Điều khoản sử dụng và Chính sách bảo
                            mật của UIT Connect
                        </span>
                    </label>
                    {error && <Notice tone="neg">{error}</Notice>}
                    <Button
                        type="submit"
                        size="lg"
                        fullWidth
                        disabled={isPending}
                    >
                        {isPending ? 'Đang tạo tài khoản...' : 'Tạo tài khoản'}
                    </Button>
                </form>
            </div>
        </AuthLayout>
    );
}
