import loginImage from '@/assets/images/login.png';
import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { useAuth } from '@/context/useAuth';
import {
    AccountTypeTabs,
    type AccountType,
} from '@/features/auth/components/AccountTypeTabs';
import {
    AuthLayout,
    EyeIcon,
    EyeOffIcon,
} from '@/features/auth/components/AuthShared';
import { getPostLoginRedirect } from '@/features/auth/auth.redirect';
export default function LoginPage() {
    const { login, isLoggingIn } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [activeAccountType, setActiveAccountType] =
        useState<AccountType>('personal');
    async function handleLogin(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError('');
        try {
            await login({ username: email, password });
            setPassword('');
            navigate(getPostLoginRedirect(location.state), { replace: true });
        } catch {
            setError(
                'Đăng nhập thất bại. Vui lòng kiểm tra email và mật khẩu.'
            );
        }
    }
    return (
        <AuthLayout image={loginImage}>
            <div className="space-y-5">
                <div>
                    <h1 className="text-[28px] font-bold tracking-[-.02em] text-strong">
                        Chào mừng trở lại
                    </h1>
                    <p className="mt-1.5 text-muted">
                        Chưa có tài khoản?{' '}
                        <Link
                            className="text-accent-ink hover:underline"
                            to="/register"
                        >
                            Đăng ký
                        </Link>
                    </p>
                </div>
                <AccountTypeTabs
                    activeTab={activeAccountType}
                    onTabChange={setActiveAccountType}
                />
                <form onSubmit={handleLogin} className="space-y-5">
                    {activeAccountType === 'personal' ? (
                        <div
                            id="personal-account-panel"
                            role="tabpanel"
                            aria-labelledby="personal-account-tab"
                            className="space-y-5"
                        >
                            <div>
                                <label
                                    htmlFor="login-email"
                                    className="mb-1.5 block text-label font-medium text-default"
                                >
                                    Email
                                </label>
                                <Input
                                    id="login-email"
                                    size="lg"
                                    type="email"
                                    autoComplete="email"
                                    maxLength={254}
                                    name="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </div>
                            <div>
                                <div className="mb-1.5 flex items-center justify-between">
                                    <label
                                        htmlFor="login-password"
                                        className="text-label font-medium text-default"
                                    >
                                        Mật khẩu
                                    </label>
                                    <Link
                                        to="/forgot-password"
                                        className="text-caption text-accent-ink hover:underline"
                                    >
                                        Quên mật khẩu?
                                    </Link>
                                </div>
                                <Input
                                    id="login-password"
                                    size="lg"
                                    type={showPassword ? 'text' : 'password'}
                                    autoComplete="current-password"
                                    maxLength={128}
                                    name="password"
                                    required
                                    value={password}
                                    onChange={(e) =>
                                        setPassword(e.target.value)
                                    }
                                    endAdornment={
                                        <Button
                                            aria-label={
                                                showPassword
                                                    ? 'Ẩn mật khẩu'
                                                    : 'Hiện mật khẩu'
                                            }
                                            aria-pressed={showPassword}
                                            onClick={() =>
                                                setShowPassword(!showPassword)
                                            }
                                            size="icon"
                                            variant="ghost"
                                        >
                                            {showPassword ? (
                                                <EyeOffIcon />
                                            ) : (
                                                <EyeIcon />
                                            )}
                                        </Button>
                                    }
                                />
                            </div>
                        </div>
                    ) : (
                        <div
                            id="student-account-panel"
                            role="tabpanel"
                            aria-labelledby="student-account-tab"
                            className="grid min-h-36 place-items-center text-muted"
                        >
                            Coming soon
                        </div>
                    )}
                    {error && (
                        <p
                            role="alert"
                            className="rounded-lg bg-neg-bg px-3 py-2 text-label text-neg"
                        >
                            {error}
                        </p>
                    )}
                    <Button
                        type="submit"
                        size="lg"
                        fullWidth
                        disabled={
                            isLoggingIn || activeAccountType === 'student'
                        }
                    >
                        {isLoggingIn ? 'Đang đăng nhập...' : 'Đăng nhập'}
                    </Button>
                </form>
                <div className="text-center">
                    <p>Tài khoản demo số 1: user1@gmail.com | user123!</p>
                    <p>Tài khoản demo số 2: user2@gmail.com | user123!</p>
                </div>
            </div>
        </AuthLayout>
    );
}
