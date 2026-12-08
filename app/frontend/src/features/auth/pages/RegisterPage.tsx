import registerImage from '@/assets/images/register.png';
import { useState, type FormEvent } from 'react';
import { Check, X } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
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
    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
    }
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
                            maxLength={128}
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
                            maxLength={128}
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
                    <Button type="submit" size="lg" fullWidth>
                        Tạo tài khoản
                    </Button>
                </form>
            </div>
        </AuthLayout>
    );
}
