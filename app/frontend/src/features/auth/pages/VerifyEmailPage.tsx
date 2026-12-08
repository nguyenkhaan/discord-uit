import { useSearchParams } from 'react-router-dom';
import { useVerifyEmailMutation } from '@/features/auth/auth.hooks';
import { AuthLayout } from '@/features/auth/components/AuthShared';
import { TokenConfirmation } from '@/features/auth/components/TokenConfirmation';

export default function VerifyEmailPage() {
    const [searchParams] = useSearchParams();
    const mutation = useVerifyEmailMutation();

    return (
        <AuthLayout>
            <TokenConfirmation
                token={searchParams.get('token') ?? ''}
                mutation={mutation}
                pendingTitle="Đang xác thực email"
                successTitle="Email đã được xác thực"
                successText="Tài khoản UIT Connect của bạn đã sẵn sàng. Đăng nhập để bắt đầu kết nối và chia sẻ."
                successAction={{ to: '/login', label: 'Đăng nhập ngay' }}
                errorTitle="Không thể xác thực email"
                errorText="Liên kết không hợp lệ, đã được sử dụng hoặc đã hết hạn (48 giờ). Vui lòng đăng ký lại để nhận liên kết mới."
                errorAction={{ to: '/register', label: 'Quay lại đăng ký' }}
            />
        </AuthLayout>
    );
}
