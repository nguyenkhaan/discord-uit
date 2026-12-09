import { CircleCheck, CircleX, LoaderCircle } from 'lucide-react';
import { useEffect, useRef, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { UseMutationResult } from '@tanstack/react-query';
import { buttonVariants } from '@/components/common/buttonVariants';
import { cn } from '@/lib/utils';

type LinkAction = { to: string; label: string };

type TokenConfirmationProps = {
    token: string;
    mutation: UseMutationResult<void, Error, string>;
    pendingTitle: string;
    successTitle: string;
    successText: ReactNode;
    successAction: LinkAction;
    errorTitle: string;
    errorText: ReactNode;
    errorAction: LinkAction;
};

const STATES = {
    pending: {
        icon: <LoaderCircle size={28} className="animate-spin" />,
        tone: 'bg-raised text-accent-ink',
    },
    success: { icon: <CircleCheck size={28} />, tone: 'bg-pos-bg text-pos' },
    error: { icon: <CircleX size={28} />, tone: 'bg-neg-bg text-neg' },
} as const;

/** Xác nhận token một lần từ liên kết trong email (xác thực tài khoản, đổi email). */
export function TokenConfirmation({
    token,
    mutation,
    pendingTitle,
    successTitle,
    successText,
    successAction,
    errorTitle,
    errorText,
    errorAction,
}: TokenConfirmationProps) {
    const { mutate, isSuccess, isError } = mutation;
    // Token chỉ dùng được một lần; StrictMode chạy effect hai lần sẽ làm lần gọi sau thất bại.
    const submittedToken = useRef<string | null>(null);
    const hasToken = token.trim() !== '';

    useEffect(() => {
        if (!hasToken || submittedToken.current === token) return;
        submittedToken.current = token;
        mutate(token);
    }, [hasToken, mutate, token]);

    const state = !hasToken || isError ? 'error' : isSuccess ? 'success' : 'pending';
    const { icon, tone } = STATES[state];
    const title = { pending: pendingTitle, success: successTitle, error: errorTitle }[state];
    const action = state === 'success' ? successAction : errorAction;

    return (
        <div className="space-y-5 text-center" aria-live="polite">
            <div
                className={cn(
                    'mx-auto grid size-16 place-items-center rounded-full',
                    tone
                )}
            >
                {icon}
            </div>
            <h1 className="text-[28px] font-bold tracking-[-.02em] text-strong">
                {title}
            </h1>
            {state === 'pending' ? (
                <p className="text-muted">Vui lòng chờ trong giây lát...</p>
            ) : (
                <>
                    <p className="text-muted">
                        {state === 'success' ? successText : errorText}
                    </p>
                    <Link
                        to={action.to}
                        className={buttonVariants({ size: 'lg', fullWidth: true })}
                    >
                        {action.label}
                    </Link>
                </>
            )}
        </div>
    );
}
