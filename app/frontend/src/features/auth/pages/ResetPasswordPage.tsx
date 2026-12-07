import { useSearchParams } from 'react-router-dom';
import { AuthLayout } from '@/features/auth/components/AuthShared';
import { ResetPasswordForm } from '@/features/auth/components/ResetPasswordForm';

export default function ResetPasswordPage() {
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token') ?? '';

    return (
        <AuthLayout>
            <ResetPasswordForm token={token} />
        </AuthLayout>
    );
}
