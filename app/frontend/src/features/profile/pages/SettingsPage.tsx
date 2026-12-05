import { ChangeEmailForm } from '@/features/auth/components/ChangeEmailForm';
import { ChangePasswordForm } from '@/features/auth/components/ChangePasswordForm';
export default function SettingsPage() {
    return (
        <div className="mx-auto grid max-w-5xl gap-6 p-4 md:grid-cols-2 md:p-8">
            <ChangePasswordForm />
            <ChangeEmailForm />
        </div>
    );
}
