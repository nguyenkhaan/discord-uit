import { FileUp } from 'lucide-react';

import { Card } from '@/components/common/Card';
import { Pill } from '@/components/common/Pill';
import { Progress } from '@/components/common/Progress';
import { DocumentFileViewer } from '@/features/documents/components/DocumentFileViewer';
import { formatFileSize } from '@/features/documents/document.format';

/**
 * Khung xem trước tệp đang gửi (U05): chiều cao cố định, người dùng cuộn bên trong
 * khung để đọc toàn bộ tài liệu.
 */
export function DocumentUploadPreview({
    file,
    progress,
    uploading,
}: {
    file: File | null;
    progress: number;
    uploading: boolean;
}) {
    const type = file?.name.split('.').pop()?.toUpperCase();
    return (
        <Card
            as="section"
            aria-label="Xem trước tài liệu"
            padding="lg"
            className="flex flex-col gap-3"
        >
            <div className="flex items-center gap-3">
                <div className="min-w-0 flex-1">
                    <p
                        className="truncate font-semibold text-strong"
                        title={file?.name}
                    >
                        {file?.name ?? 'Chưa chọn tệp'}
                    </p>
                    <p className="text-caption text-faint">
                        {file
                            ? `${type} · ${formatFileSize(file.size)}`
                            : 'PDF, DOCX, PPTX, TXT · tối đa 5 MB'}
                    </p>
                </div>
                {file && <Pill tone="info">Xem trước</Pill>}
            </div>
            <div className="h-[60dvh] min-h-[360px] overflow-hidden rounded-lg border border-thumb bg-white lg:h-[min(72dvh,800px)]">
                {file ? (
                    <DocumentFileViewer
                        file={file}
                        fileName={file.name}
                        className="h-full min-h-0 rounded-none border-0 shadow-none"
                    />
                ) : (
                    <div className="flex h-full flex-col items-center justify-center gap-2 text-paper-muted">
                        <FileUp
                            size={32}
                            strokeWidth={1.6}
                            aria-hidden="true"
                        />
                        <p className="text-caption">Chọn tệp để xem trước</p>
                    </div>
                )}
            </div>
            {uploading && (
                <div className="flex flex-col gap-1.5">
                    <Progress value={progress} className="w-full" />
                    <span className="text-caption text-faint">
                        Đang tải lên {progress}%
                    </span>
                </div>
            )}
        </Card>
    );
}
