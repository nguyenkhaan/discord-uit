import axios from 'axios';
import {
    CheckCircle2,
    Eye,
    EyeOff,
    Info,
    KeyRound,
    LockKeyhole,
    Mail,
    ShieldCheck,
} from 'lucide-react';
import {
    useEffect,
    useRef,
    useState,
    type FormEvent,
    type KeyboardEvent,
    type ClipboardEvent,
} from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useQueryClient } from '@tanstack/react-query';

import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { Modal } from '@/components/common/Modal';
import { authKeys } from '@/features/auth/auth.hooks';
import { useAuth } from '@/context/useAuth';
import {
    useConfirmPasswordChangeOtpMutation,
    useRequestPasswordChangeOtpMutation,
    useUpdateProfileMutation,
} from '@/features/profile/profile.hooks';

interface ProfileFormState {
    fullName: string;
    displayName: string;
    phoneNumber: string;
    faculty: string;
    cohort: string;
    bio: string;
}

const EMPTY_FORM: ProfileFormState = {
    fullName: '',
    displayName: '',
    phoneNumber: '',
    faculty: '',
    cohort: '',
    bio: '',
};

const fieldClassName = 'h-10 w-full';
const labelClassName = 'mb-1.5 block text-sm font-medium text-foreground';
const PASSWORD_RULES = [
    { label: 'Ít nhất 8 ký tự', test: (value: string) => value.length >= 8 },
    {
        label: 'Có chữ hoa (A – Z)',
        test: (value: string) => /[A-Z]/.test(value),
    },
    {
        label: 'Có chữ thường (a – z)',
        test: (value: string) => /[a-z]/.test(value),
    },
    { label: 'Có số (0 – 9)', test: (value: string) => /\d/.test(value) },
];

function readApiError(error: unknown, fallback: string): string {
    if (axios.isAxiosError<{ message?: string }>(error)) {
        return error.response?.data?.message || fallback;
    }
    return fallback;
}

function maskEmail(email: string): string {
    const [name, domain] = email.split('@');
    if (!name || !domain) return email;
    const visible = name.length <= 2 ? name.slice(0, 1) : name.slice(0, 2);
    return `${visible}${'*'.repeat(Math.max(3, name.length - visible.length))}@${domain}`;
}

export default function ProfilePersonalInfoPage() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const updateProfileMutation = useUpdateProfileMutation();
    const requestOtpMutation = useRequestPasswordChangeOtpMutation();
    const confirmOtpMutation = useConfirmPasswordChangeOtpMutation();

    const [formOverrides, setFormOverrides] = useState<ProfileFormState | null>(
        null
    );
    const form: ProfileFormState = formOverrides ?? {
        fullName: user?.fullName ?? EMPTY_FORM.fullName,
        displayName: user?.displayName ?? EMPTY_FORM.displayName,
        phoneNumber: user?.phoneNumber ?? EMPTY_FORM.phoneNumber,
        faculty: user?.faculty ?? EMPTY_FORM.faculty,
        cohort: user?.cohort ?? EMPTY_FORM.cohort,
        bio: user?.bio ?? EMPTY_FORM.bio,
    };
    const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
    const [passwordStep, setPasswordStep] = useState<
        'new-password' | 'otp' | 'success'
    >('new-password');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
    const [resendSeconds, setResendSeconds] = useState(60);
    const [hasOtpBeenRequested, setHasOtpBeenRequested] = useState(false);
    const [otpRequestedPassword, setOtpRequestedPassword] = useState('');
    const otpInputRefs = useRef<Array<HTMLInputElement | null>>([]);

    useEffect(() => {
        if (!hasOtpBeenRequested || resendSeconds <= 0) return;
        const timer = window.setTimeout(() => {
            setResendSeconds((seconds) => Math.max(0, seconds - 1));
        }, 1000);
        return () => window.clearTimeout(timer);
    }, [hasOtpBeenRequested, resendSeconds]);

    const passwordRules = PASSWORD_RULES.map((rule) => ({
        ...rule,
        valid: rule.test(newPassword),
    }));
    const passwordIsValid = passwordRules.every((rule) => rule.valid);
    const passwordsMatch =
        newPassword.length > 0 && newPassword === confirmPassword;
    const passwordMatchesOtpChallenge = newPassword === otpRequestedPassword;
    const isPasswordRequestPending = requestOtpMutation.isPending;
    const isPasswordConfirmPending = confirmOtpMutation.isPending;
    const email = user?.email ?? '';
    const emailIsVerified = Boolean(user?.emailVerifiedAt);

    function getCurrentUserProfileForm(): ProfileFormState {
        return {
            fullName: user?.fullName ?? '',
            displayName: user?.displayName ?? '',
            phoneNumber: user?.phoneNumber ?? '',
            faculty: user?.faculty ?? '',
            cohort: user?.cohort ?? '',
            bio: user?.bio ?? '',
        };
    }

    function updateField(field: keyof ProfileFormState, value: string) {
        setFormOverrides((current) => ({
            ...(current ?? getCurrentUserProfileForm()),
            [field]: value,
        }));
    }

    function handleCancelProfileEdit() {
        // Fall back to the latest user data from AuthContext.
        setFormOverrides(null);
    }

    async function handleSaveProfile(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!form.fullName.trim()) {
            toast.error('Họ và tên không được để trống.');
            return;
        }
        if (
            form.phoneNumber.trim() &&
            !/^\+?[0-9\s().-]{8,24}$/.test(form.phoneNumber.trim())
        ) {
            toast.error('Số điện thoại không hợp lệ.');
            return;
        }
        if (form.bio.length > 500) {
            toast.error('Giới thiệu không được vượt quá 500 ký tự.');
            return;
        }

        try {
            await updateProfileMutation.mutateAsync({
                fullName: form.fullName.trim(),
                displayName: form.displayName.trim(),
                phoneNumber: form.phoneNumber.trim(),
                faculty: form.faculty.trim(),
                cohort: form.cohort.trim(),
                bio: form.bio.trim(),
            });
            toast.success('Đã cập nhật thông tin cá nhân.');
        } catch (error) {
            toast.error(
                readApiError(
                    error,
                    'Không thể cập nhật thông tin. Vui lòng thử lại.'
                )
            );
        }
    }

    function resetPasswordModal() {
        setPasswordStep('new-password');
        setNewPassword('');
        setConfirmPassword('');
        setOtpDigits(['', '', '', '', '', '']);
        setResendSeconds(60);
        setHasOtpBeenRequested(false);
        setOtpRequestedPassword('');
        setShowNewPassword(false);
        setShowConfirmPassword(false);
        setIsPasswordModalOpen(false);
    }

    function handleCancelPasswordFlow() {
        // An OTP challenge is already active on the server. Keep its state so the
        // user can reopen the modal and continue instead of getting stuck on cooldown.
        if (hasOtpBeenRequested) {
            setIsPasswordModalOpen(false);
            return;
        }
        resetPasswordModal();
    }

    async function handleRequestOtp() {
        if (!passwordIsValid) {
            toast.error('Mật khẩu mới chưa đáp ứng đủ yêu cầu.');
            return;
        }
        if (!passwordsMatch) {
            toast.error('Mật khẩu xác nhận không khớp.');
            return;
        }
        try {
            await requestOtpMutation.mutateAsync({ newPassword });
            setOtpDigits(['', '', '', '', '', '']);
            setResendSeconds(60);
            setHasOtpBeenRequested(true);
            setOtpRequestedPassword(newPassword);
            setPasswordStep('otp');
            toast.success('Mã xác thực đã được gửi đến email của bạn.');
            window.setTimeout(() => otpInputRefs.current[0]?.focus(), 0);
        } catch (error) {
            toast.error(
                readApiError(error, 'Không thể gửi mã OTP. Vui lòng thử lại.')
            );
        }
    }

    async function handleConfirmOtp() {
        const otp = otpDigits.join('');
        if (!/^\d{6}$/.test(otp)) {
            toast.error('Vui lòng nhập đầy đủ mã OTP gồm 6 chữ số.');
            return;
        }
        try {
            await confirmOtpMutation.mutateAsync({ otp });
            setPasswordStep('success');
        } catch (error) {
            toast.error(
                readApiError(error, 'Mã OTP không chính xác hoặc đã hết hạn.')
            );
        }
    }

    async function handleResendOtp() {
        try {
            await requestOtpMutation.mutateAsync({ newPassword });
            setOtpDigits(['', '', '', '', '', '']);
            setResendSeconds(60);
            setHasOtpBeenRequested(true);
            setOtpRequestedPassword(newPassword);
            toast.success('Đã gửi mã OTP mới. Mã trước đó không còn hiệu lực.');
            otpInputRefs.current[0]?.focus();
        } catch (error) {
            toast.error(
                readApiError(
                    error,
                    'Chưa thể gửi lại mã OTP. Vui lòng thử sau.'
                )
            );
        }
    }

    function handleOtpChange(index: number, value: string) {
        const digits = value.replace(/\D/g, '');
        if (digits.length > 1) {
            const next = [...otpDigits];
            digits
                .slice(0, 6 - index)
                .split('')
                .forEach((digit, offset) => {
                    next[index + offset] = digit;
                });
            setOtpDigits(next);
            otpInputRefs.current[
                Math.min(index + digits.length - 1, 5)
            ]?.focus();
            return;
        }
        const next = [...otpDigits];
        next[index] = digits;
        setOtpDigits(next);
        if (digits && index < 5) otpInputRefs.current[index + 1]?.focus();
    }

    function handleOtpKeyDown(
        index: number,
        event: KeyboardEvent<HTMLInputElement>
    ) {
        if (event.key === 'Backspace' && !otpDigits[index] && index > 0) {
            otpInputRefs.current[index - 1]?.focus();
        } else if (event.key === 'ArrowLeft' && index > 0) {
            otpInputRefs.current[index - 1]?.focus();
        } else if (event.key === 'ArrowRight' && index < 5) {
            otpInputRefs.current[index + 1]?.focus();
        }
    }

    function handleOtpPaste(event: ClipboardEvent<HTMLInputElement>) {
        const pasted = event.clipboardData
            .getData('text')
            .replace(/\D/g, '')
            .slice(0, 6);
        if (!pasted) return;
        event.preventDefault();
        setOtpDigits([
            ...pasted.split(''),
            ...Array(6 - pasted.length).fill(''),
        ]);
        otpInputRefs.current[Math.min(pasted.length, 5)]?.focus();
    }

    function handlePasswordModalClose() {
        if (isPasswordRequestPending || isPasswordConfirmPending) return;
        if (passwordStep === 'success') {
            // Backend has already revoked every refresh session. Clear the local auth cache
            // and require the user to sign in again with the new password.
            queryClient.setQueryData(authKeys.me, null);
            navigate('/login', { replace: true });
        }
        setIsPasswordModalOpen(false);
    }

    return (
        <>
            <form className="space-y-5" onSubmit={handleSaveProfile}>
                <section className="rounded-2xl border border-line-subtle bg-surface p-4 sm:p-6">
                    <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                            <h2 className="text-base font-bold text-heading">
                                Thông tin cá nhân
                            </h2>
                            <p className="mt-1 text-sm text-foreground-secondary">
                                Cập nhật thông tin cho tài khoản của bạn.
                            </p>
                        </div>
                        {user?.accountType === 'PERSONAL' ? (
                            <Button
                                className="shrink-0"
                                disabled={!emailIsVerified}
                                onClick={() => setIsPasswordModalOpen(true)}
                                type="button"
                                variant="secondary"
                            >
                                <LockKeyhole
                                    aria-hidden="true"
                                    className="mr-2 size-4"
                                />
                                Đổi mật khẩu
                            </Button>
                        ) : (
                            <p className="max-w-xs text-xs leading-5 text-foreground-secondary sm:text-right">
                                Tài khoản UIT sử dụng SSO để quản lý mật khẩu.
                            </p>
                        )}
                        {user?.accountType === 'PERSONAL' &&
                            !emailIsVerified && (
                                <p className="text-xs text-feedback-warning sm:self-center">
                                    Bạn cần xác minh email trước khi đổi mật
                                    khẩu.
                                </p>
                            )}
                    </div>

                    <div className="grid grid-cols-1 gap-x-6 gap-y-4 md:grid-cols-2">
                        <div>
                            <label
                                className={labelClassName}
                                htmlFor="profile-full-name"
                            >
                                Họ và tên{' '}
                                <span className="text-feedback-danger">*</span>
                            </label>
                            <Input
                                id="profile-full-name"
                                className={fieldClassName}
                                maxLength={100}
                                onChange={(event) =>
                                    updateField('fullName', event.target.value)
                                }
                                required
                                value={form.fullName}
                            />
                        </div>
                        <div>
                            <label
                                className={labelClassName}
                                htmlFor="profile-display-name"
                            >
                                Tên hiển thị
                            </label>
                            <Input
                                id="profile-display-name"
                                className={fieldClassName}
                                maxLength={50}
                                onChange={(event) =>
                                    updateField(
                                        'displayName',
                                        event.target.value
                                    )
                                }
                                value={form.displayName}
                            />
                        </div>
                        <div>
                            <label
                                className={labelClassName}
                                htmlFor="profile-email"
                            >
                                Email{' '}
                                <span className="text-feedback-danger">*</span>
                            </label>
                            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                                <Input
                                    className={`${fieldClassName} min-w-0 flex-1`}
                                    disabled
                                    id="profile-email"
                                    value={email}
                                />
                                {emailIsVerified ? (
                                    <span className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-feedback-success">
                                        <CheckCircle2
                                            aria-hidden="true"
                                            className="size-4"
                                        />{' '}
                                        Đã xác minh
                                    </span>
                                ) : (
                                    <span className="text-xs font-medium text-feedback-warning">
                                        Chưa xác minh
                                    </span>
                                )}
                            </div>
                        </div>
                        <div>
                            <label
                                className={labelClassName}
                                htmlFor="profile-phone"
                            >
                                Số điện thoại
                            </label>
                            <Input
                                id="profile-phone"
                                className={fieldClassName}
                                autoComplete="tel"
                                maxLength={24}
                                onChange={(event) =>
                                    updateField(
                                        'phoneNumber',
                                        event.target.value
                                    )
                                }
                                placeholder="Ví dụ: +84 987 654 321"
                                value={form.phoneNumber}
                            />
                        </div>
                        <div>
                            <label
                                className={labelClassName}
                                htmlFor="profile-faculty"
                            >
                                Khoa
                            </label>
                            <Input
                                id="profile-faculty"
                                className={fieldClassName}
                                maxLength={120}
                                onChange={(event) =>
                                    updateField('faculty', event.target.value)
                                }
                                placeholder="Nhập khoa của bạn"
                                value={form.faculty}
                            />
                        </div>
                        <div>
                            <label
                                className={labelClassName}
                                htmlFor="profile-cohort"
                            >
                                Khóa
                            </label>
                            <Input
                                id="profile-cohort"
                                className={fieldClassName}
                                maxLength={40}
                                onChange={(event) =>
                                    updateField('cohort', event.target.value)
                                }
                                placeholder="Ví dụ: K2024"
                                value={form.cohort}
                            />
                        </div>
                        <div className="md:col-span-2">
                            <div className="mb-1.5 flex items-center justify-between gap-3">
                                <label
                                    className={labelClassName.replace(
                                        'mb-1.5 ',
                                        ''
                                    )}
                                    htmlFor="profile-bio"
                                >
                                    Giới thiệu
                                </label>
                                <span className="text-xs text-muted">
                                    {form.bio.length}/500
                                </span>
                            </div>
                            <textarea
                                className="min-h-28 w-full resize-y rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-brand focus:ring-3 focus:ring-focus/30 disabled:cursor-not-allowed disabled:bg-surface-subtle"
                                id="profile-bio"
                                maxLength={500}
                                onChange={(event) =>
                                    updateField('bio', event.target.value)
                                }
                                placeholder="Giới thiệu ngắn về bản thân..."
                                value={form.bio}
                            />
                        </div>
                    </div>

                    <div className="mt-6 flex flex-col-reverse justify-end gap-2 border-t border-line-subtle pt-4 sm:flex-row">
                        <Button
                            onClick={handleCancelProfileEdit}
                            type="button"
                            variant="secondary"
                        >
                            Hủy
                        </Button>
                        <Button
                            disabled={updateProfileMutation.isPending}
                            type="submit"
                        >
                            {updateProfileMutation.isPending
                                ? 'Đang lưu...'
                                : 'Lưu thay đổi'}
                        </Button>
                    </div>
                </section>
            </form>

            <Modal
                description={
                    passwordStep === 'new-password'
                        ? 'Nhập mật khẩu mới cho tài khoản của bạn.'
                        : passwordStep === 'otp'
                          ? 'Nhập mã OTP gồm 6 số đã được gửi đến email của bạn.'
                          : 'Mật khẩu của bạn đã được cập nhật.'
                }
                footer={
                    passwordStep === 'new-password' ? (
                        <>
                            <Button
                                disabled={isPasswordRequestPending}
                                onClick={handleCancelPasswordFlow}
                                variant="secondary"
                            >
                                Hủy
                            </Button>
                            {hasOtpBeenRequested && resendSeconds > 0 ? (
                                <>
                                    {passwordMatchesOtpChallenge && (
                                        <Button
                                            disabled={isPasswordRequestPending}
                                            onClick={() =>
                                                setPasswordStep('otp')
                                            }
                                            variant="secondary"
                                        >
                                            Nhập OTP đã nhận
                                        </Button>
                                    )}
                                    <Button disabled>
                                        Gửi mã mới sau {resendSeconds}s
                                    </Button>
                                </>
                            ) : (
                                <Button
                                    disabled={
                                        isPasswordRequestPending ||
                                        !passwordIsValid ||
                                        !passwordsMatch
                                    }
                                    onClick={() => void handleRequestOtp()}
                                >
                                    {isPasswordRequestPending
                                        ? 'Đang gửi...'
                                        : hasOtpBeenRequested
                                          ? 'Gửi mã mới'
                                          : 'Tiếp tục'}
                                </Button>
                            )}
                        </>
                    ) : passwordStep === 'otp' ? (
                        <>
                            <Button
                                disabled={isPasswordConfirmPending}
                                onClick={() => setPasswordStep('new-password')}
                                variant="secondary"
                            >
                                Quay lại
                            </Button>
                            <Button
                                disabled={
                                    isPasswordConfirmPending ||
                                    otpDigits.join('').length !== 6
                                }
                                onClick={() => void handleConfirmOtp()}
                            >
                                {isPasswordConfirmPending
                                    ? 'Đang xác nhận...'
                                    : 'Xác nhận'}
                            </Button>
                        </>
                    ) : (
                        <Button onClick={handlePasswordModalClose}>Đóng</Button>
                    )
                }
                isCloseDisabled={
                    isPasswordRequestPending || isPasswordConfirmPending
                }
                isOpen={isPasswordModalOpen}
                onClose={handlePasswordModalClose}
                size="md"
                title={
                    <span className="flex items-center gap-2">
                        {passwordStep === 'success' ? (
                            <CheckCircle2 className="size-5 text-feedback-success" />
                        ) : passwordStep === 'otp' ? (
                            <Mail className="size-5 text-brand" />
                        ) : (
                            <KeyRound className="size-5 text-brand" />
                        )}
                        {passwordStep === 'new-password'
                            ? 'Đổi mật khẩu'
                            : passwordStep === 'otp'
                              ? 'Xác thực OTP'
                              : 'Đổi mật khẩu thành công!'}
                    </span>
                }
            >
                {passwordStep === 'new-password' && (
                    <div className="space-y-4">
                        <div>
                            <label
                                className={labelClassName}
                                htmlFor="new-profile-password"
                            >
                                Mật khẩu mới{' '}
                                <span className="text-feedback-danger">*</span>
                            </label>
                            <Input
                                id="new-profile-password"
                                autoComplete="new-password"
                                maxLength={72}
                                endAdornment={
                                    <Button
                                        aria-label={
                                            showNewPassword
                                                ? 'Ẩn mật khẩu'
                                                : 'Hiện mật khẩu'
                                        }
                                        onClick={() =>
                                            setShowNewPassword(
                                                (value) => !value
                                            )
                                        }
                                        size="icon"
                                        type="button"
                                        variant="ghost"
                                    >
                                        {showNewPassword ? (
                                            <EyeOff className="size-4" />
                                        ) : (
                                            <Eye className="size-4" />
                                        )}
                                    </Button>
                                }
                                onChange={(event) =>
                                    setNewPassword(event.target.value)
                                }
                                type={showNewPassword ? 'text' : 'password'}
                                value={newPassword}
                            />
                        </div>
                        <div>
                            <label
                                className={labelClassName}
                                htmlFor="confirm-profile-password"
                            >
                                Xác nhận mật khẩu mới{' '}
                                <span className="text-feedback-danger">*</span>
                            </label>
                            <Input
                                id="confirm-profile-password"
                                autoComplete="new-password"
                                endAdornment={
                                    <Button
                                        aria-label={
                                            showConfirmPassword
                                                ? 'Ẩn mật khẩu xác nhận'
                                                : 'Hiện mật khẩu xác nhận'
                                        }
                                        onClick={() =>
                                            setShowConfirmPassword(
                                                (value) => !value
                                            )
                                        }
                                        size="icon"
                                        type="button"
                                        variant="ghost"
                                    >
                                        {showConfirmPassword ? (
                                            <EyeOff className="size-4" />
                                        ) : (
                                            <Eye className="size-4" />
                                        )}
                                    </Button>
                                }
                                maxLength={72}
                                onChange={(event) =>
                                    setConfirmPassword(event.target.value)
                                }
                                type={showConfirmPassword ? 'text' : 'password'}
                                value={confirmPassword}
                            />
                            {confirmPassword && !passwordsMatch && (
                                <p className="mt-1 text-xs text-feedback-danger">
                                    Mật khẩu xác nhận không khớp.
                                </p>
                            )}
                        </div>
                        <div className="rounded-xl bg-brand-subtle p-3.5">
                            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-brand">
                                <Info className="size-4" /> Yêu cầu mật khẩu:
                            </div>
                            <ul className="space-y-1.5 text-sm">
                                {passwordRules.map((rule) => (
                                    <li
                                        className={
                                            rule.valid
                                                ? 'text-feedback-success'
                                                : 'text-foreground-secondary'
                                        }
                                        key={rule.label}
                                    >
                                        <span className="mr-2">
                                            {rule.valid ? '✓' : '•'}
                                        </span>
                                        {rule.label}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                )}

                {passwordStep === 'otp' && (
                    <div className="space-y-5">
                        <p className="text-sm leading-6 text-foreground-secondary">
                            Chúng tôi đã gửi mã OTP gồm 6 số đến email{' '}
                            <strong className="font-semibold text-heading">
                                {maskEmail(email)}
                            </strong>
                            . Vui lòng nhập mã để xác nhận đổi mật khẩu.
                        </p>
                        <div
                            className="flex justify-center gap-2 sm:gap-3"
                            onPaste={handleOtpPaste}
                        >
                            {otpDigits.map((digit, index) => (
                                <input
                                    aria-label={`Chữ số OTP thứ ${index + 1}`}
                                    autoComplete={
                                        index === 0 ? 'one-time-code' : 'off'
                                    }
                                    className="size-11 rounded-lg border border-line bg-surface text-center text-xl font-bold text-heading outline-none transition focus:border-brand focus:ring-3 focus:ring-focus/30 sm:size-12"
                                    inputMode="numeric"
                                    key={index}
                                    maxLength={1}
                                    onChange={(event) =>
                                        handleOtpChange(
                                            index,
                                            event.target.value
                                        )
                                    }
                                    onKeyDown={(event) =>
                                        handleOtpKeyDown(index, event)
                                    }
                                    ref={(element) => {
                                        otpInputRefs.current[index] = element;
                                    }}
                                    value={digit}
                                />
                            ))}
                        </div>
                        <div className="flex items-center justify-center gap-2 text-sm text-foreground-secondary">
                            <ShieldCheck className="size-4" />
                            {resendSeconds > 0 ? (
                                <span>
                                    Gửi lại mã sau{' '}
                                    <strong className="text-brand">
                                        {resendSeconds}s
                                    </strong>
                                </span>
                            ) : (
                                <button
                                    className="font-semibold text-brand hover:underline disabled:opacity-50"
                                    disabled={isPasswordRequestPending}
                                    onClick={() => void handleResendOtp()}
                                    type="button"
                                >
                                    Gửi lại mã
                                </button>
                            )}
                        </div>
                        <p className="text-center text-xs text-muted">
                            Mã xác thực có hiệu lực trong 5 phút. Không chia sẻ
                            mã này với người khác.
                        </p>
                    </div>
                )}

                {passwordStep === 'success' && (
                    <div className="space-y-3 py-3 text-center">
                        <div className="mx-auto grid size-16 place-items-center rounded-full bg-feedback-success/10 text-feedback-success">
                            <CheckCircle2 className="size-9" />
                        </div>
                        <h3 className="text-lg font-bold text-heading">
                            Đổi mật khẩu thành công!
                        </h3>
                        <p className="text-sm leading-6 text-foreground-secondary">
                            Mật khẩu của bạn đã được cập nhật. Tất cả thiết bị
                            đã đăng xuất để bảo vệ tài khoản. Vui lòng đăng nhập
                            lại bằng mật khẩu mới.
                        </p>
                    </div>
                )}
            </Modal>
        </>
    );
}
