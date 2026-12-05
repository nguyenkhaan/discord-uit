import { AuthLayout } from '@/features/auth/components/AuthShared';
import { ResetPasswordForm } from '@/features/auth/components/ResetPasswordForm';
export default function ResetPasswordPage() {
    return (
        <AuthLayout>
            <ResetPasswordForm token="dummy-token" />
        </AuthLayout>
    );
}
