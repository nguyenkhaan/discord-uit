import { Card } from '@/components/common/Card';
import { ChangeEmailForm } from '@/features/auth/components/ChangeEmailForm';
import { ChangePasswordForm } from '@/features/auth/components/ChangePasswordForm';
import { ThemePreferenceField } from '@/features/profile/components/ThemePreferenceField';
export function AccountSettingsTab() {
    return (
        <div className="grid items-start gap-5 md:grid-cols-2">
            <ChangePasswordForm />
            <Card padding="lg" className="flex flex-col gap-5">
                <ChangeEmailForm />
                <ThemePreferenceField />
            </Card>
        </div>
    );
}
