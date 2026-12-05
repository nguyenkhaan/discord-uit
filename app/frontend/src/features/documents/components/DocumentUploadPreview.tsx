import { FileUp } from 'lucide-react';

import { Card } from '@/components/common/Card';
import { Pill } from '@/components/common/Pill';
import { Progress } from '@/components/common/Progress';
import { DocumentFileViewer } from '@/features/documents/components/DocumentFileViewer';
import { formatFileSize } from '@/features/documents/document.format';

/** Thẻ xem trước tệp đang gửi (U05): thumbnail 3:4, tên tệp, dung lượng và tiến độ. */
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
            className="flex flex-col items-center gap-3.5 text-center"
        >
            <div className="relative aspect-[3/4] w-[220px] overflow-hidden rounded-lg border border-thumb bg-white shadow-e1">
                {file ? (
                    <>
                        <DocumentFileViewer
                            file={file}
                            fileName={file.name}
                            className="h-full min-h-0"
                        />
                        <span className="absolute bottom-1.5 left-1.5 whitespace-nowrap rounded bg-[rgb(17_24_39/.78)] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white">
                            {type}
                        </span>
                        <Pill tone="info" className="absolute top-2 right-2">
                            Xem trước
                        </Pill>
                    </>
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
            <div className="flex flex-col items-center">
                <span className="max-w-[340px] break-all font-semibold text-strong">
                    {file?.name ?? 'Chưa chọn tệp'}
                </span>
                {file && (
                    <span className="text-caption text-faint">
                        {formatFileSize(file.size)}
                    </span>
                )}
            </div>
            {uploading && (
                <>
                    <Progress value={progress} className="w-full" />
                    <span className="text-caption text-faint">
                        Đang tải lên {progress}%
                    </span>
                </>
            )}
        </Card>
    );
}
