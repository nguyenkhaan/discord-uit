import { useEffect, useState } from 'react';

import { formatCallDuration } from '@/features/call/call.utils';

/** Thời lượng cuộc gọi dạng "mm:ss", tự cập nhật mỗi giây; rỗng khi chưa biết lúc bắt đầu. */
export function useCallDuration(startedAt: string | null | undefined) {
    const [now, setNow] = useState(() => Date.now());
    useEffect(() => {
        if (!startedAt) return;
        const interval = window.setInterval(() => setNow(Date.now()), 1000);
        return () => window.clearInterval(interval);
    }, [startedAt]);
    return formatCallDuration(startedAt, now);
}
