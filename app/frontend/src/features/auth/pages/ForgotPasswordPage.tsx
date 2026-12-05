import { AuthLayout } from '@/features/auth/components/AuthShared';
import { ForgotPasswordForm } from '@/features/auth/components/ForgotPasswordForm';
export default function ForgotPasswordPage() {
    return (
        <AuthLayout>
            <ForgotPasswordForm />
        </AuthLayout>
    );
}
