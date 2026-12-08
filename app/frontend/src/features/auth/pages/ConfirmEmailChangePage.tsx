import { useSearchParams } from 'react-router-dom';
import { useAuth } from '@/context/useAuth';
import { useConfirmEmailChangeMutation } from '@/features/auth/auth.hooks';
import { AuthLayout } from '@/features/auth/components/AuthShared';
import { TokenConfirmation } from '@/features/auth/components/TokenConfirmation';

export default function ConfirmEmailChangePage() {
    const [searchParams] = useSearchParams();
    const { user } = useAuth();
    const mutation = useConfirmEmailChangeMutation();
    const nextAction = user
        ? { to: '/settings', label: 'Về trang cài đặt' }
        : { to: '/login', label: 'Đăng nhập' };

    return (
        <AuthLayout>
            <TokenConfirmation
                token={searchParams.get('token') ?? ''}
                mutation={mutation}
                pendingTitle="Đang xác nhận email mới"
                successTitle="Đã đổi email thành công"
                successText="Từ giờ, hãy dùng địa chỉ email mới để đăng nhập vào UIT Connect."
                successAction={nextAction}
                errorTitle="Không thể đổi email"
                errorText="Liên kết không hợp lệ, đã hết hạn (30 phút) hoặc đã có yêu cầu đổi email mới hơn. Vui lòng gửi lại yêu cầu trong phần cài đặt."
                errorAction={nextAction}
            />
        </AuthLayout>
    );
}
