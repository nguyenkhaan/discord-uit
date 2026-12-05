import { Link } from 'react-router-dom';

import { buttonVariants } from '@/components/common/buttonVariants';
import { PlaceholderPic } from '@/components/common/PlaceholderPic';

export default function NotFound() {
    return (
        <div className="mx-auto flex min-h-[calc(100dvh-4rem)] w-full max-w-[1440px] items-center justify-center px-4 py-8 text-center">
            <div className="flex flex-col items-center gap-3">
                <PlaceholderPic
                    caption="Hình minh hoạ 404"
                    className="h-[180px] w-[280px] max-w-full rounded-[20px]"
                    hue={215}
                    seed="404"
                />
                <span className="mt-2 font-mono text-label text-faint">
                    404
                </span>
                <h1 className="text-title font-bold text-strong">
                    Không tìm thấy trang này
                </h1>
                <p className="text-body text-muted">
                    Liên kết có thể đã bị đổi, hoặc nội dung đã bị gỡ.
                </p>
                <div className="mt-2 flex flex-wrap justify-center gap-2">
                    <Link
                        className={buttonVariants({ variant: 'secondary' })}
                        to="/home"
                    >
                        Về trang chủ
                    </Link>
                    <Link
                        className={buttonVariants({ variant: 'primary' })}
                        to="/documents"
                    >
                        Tìm tài liệu
                    </Link>
                </div>
            </div>
        </div>
    );
}
