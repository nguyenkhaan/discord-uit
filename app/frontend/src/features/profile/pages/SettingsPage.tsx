import { useSearchParams } from 'react-router-dom';
import { Tabs } from '@/components/common/Tabs';
import { AccountSettingsTab } from '@/features/profile/components/AccountSettingsTab';
import { MyDocumentsTab } from '@/features/profile/components/MyDocumentsTab';
import { MyPostsTab } from '@/features/profile/components/MyPostsTab';
import { ProfileHeader } from '@/features/profile/components/ProfileHeader';

type SettingsTab = 'account' | 'documents' | 'posts';
export default function SettingsPage() {
    const [params, setParams] = useSearchParams();
    const tab: SettingsTab =
        params.get('tab') === 'documents'
            ? 'documents'
            : params.get('tab') === 'posts'
              ? 'posts'
              : 'account';
    return (
        <div className="w-full pb-8">
            <ProfileHeader />
            <div className="px-4 md:px-10">
                <Tabs<SettingsTab>
                    label="Hồ sơ và cài đặt"
                    className="[&_[role=tablist]]:overflow-x-auto [&_[role=tab]]:shrink-0"
                    value={tab}
                    onValueChange={(next) => {
                        const updated = new URLSearchParams(params);
                        if (next === 'account') updated.delete('tab');
                        else updated.set('tab', next);
                        setParams(updated);
                    }}
                    items={[
                        {
                            value: 'account',
                            label: 'Cài đặt tài khoản',
                            content: <AccountSettingsTab />,
                        },
                        {
                            value: 'documents',
                            label: 'Tài liệu của tôi',
                            content: <MyDocumentsTab />,
                        },
                        {
                            value: 'posts',
                            label: 'Bài viết của tôi',
                            content: <MyPostsTab />,
                        },
                    ]}
                />
            </div>
        </div>
    );
}
