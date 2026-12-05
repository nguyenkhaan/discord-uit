import type { ReactNode } from 'react';

import { DocumentPageThumb } from '@/components/common/DocumentPageThumb';
import {
    documentFileType,
    documentPageKind,
} from '@/features/documents/document.format';

/**
 * Thumbnail tài liệu (`.thumb`): kiểu trang suy từ tiêu đề/tên tệp, nhãn là loại
 * tệp. API chưa có ảnh xem trước nên dùng trang minh hoạ.
 */
export function DocumentThumb({
    fileName,
    title,
    label,
    className,
    children,
}: {
    fileName?: string;
    title?: string;
    /** Ghi đè nhãn góc dưới; mặc định là loại tệp. */
    label?: string;
    className?: string;
    children?: ReactNode;
}) {
    const type = documentFileType(fileName);
    return (
        <DocumentPageThumb
            kind={documentPageKind(title, fileName)}
            label={label ?? (type || undefined)}
            className={className}
        >
            {children}
        </DocumentPageThumb>
    );
}
