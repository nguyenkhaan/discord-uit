import { ChangeEmailForm } from '@/features/auth/components/ChangeEmailForm';
import { ChangePasswordForm } from '@/features/auth/components/ChangePasswordForm';
import { ThemePreferenceField } from '@/features/profile/components/ThemePreferenceField';
export function AccountSettingsTab() {
    return (
        <div className="grid items-start gap-5 md:grid-cols-2">
            <ChangePasswordForm />
            <div className="space-y-5 rounded-xl border border-line bg-surface p-5">
                <ChangeEmailForm />
                <ThemePreferenceField />
            </div>
        </div>
    );
}
