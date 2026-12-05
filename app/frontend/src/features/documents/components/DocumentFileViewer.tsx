import { renderAsync } from 'docx-preview';
import { FileText } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { cn } from '@/lib/utils';

type ViewerKind = 'pdf' | 'docx' | 'txt' | 'unsupported';

function viewerKind(fileName: string): ViewerKind {
    const extension = fileName.split('.').pop()?.toLowerCase();
    if (extension === 'pdf' || extension === 'docx' || extension === 'txt') {
        return extension;
    }
    return 'unsupported';
}

function ViewerMessage({ message }: { message: string }) {
    return (
        <div className="grid h-full min-h-[24rem] place-items-center p-8 text-center">
            <div>
                <FileText
                    aria-hidden="true"
                    className="mx-auto size-12 text-placeholder"
                />
                <p className="mt-4 text-sm text-foreground-secondary">
                    {message}
                </p>
            </div>
        </div>
    );
}

function PdfViewer({ file, fileName }: { file: Blob; fileName: string }) {
    const frameRef = useRef<HTMLIFrameElement>(null);
    useEffect(() => {
        const frame = frameRef.current;
        if (!frame) return;
        // Fetched blobs may lack a MIME type, and browsers only render PDFs inline when it is set.
        const pdf =
            file.type === 'application/pdf'
                ? file
                : new Blob([file], { type: 'application/pdf' });
        const url = URL.createObjectURL(pdf);
        frame.src = url;
        return () => {
            frame.removeAttribute('src');
            URL.revokeObjectURL(url);
        };
    }, [file]);
    return (
        <iframe
            className="block h-full min-h-[24rem] w-full border-0"
            ref={frameRef}
            title={`Xem trước ${fileName}`}
        />
    );
}

function DocxViewer({ file }: { file: Blob }) {
    const containerRef = useRef<HTMLDivElement>(null);
    const [failed, setFailed] = useState(false);
    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;
        let active = true;
        container.replaceChildren();
        void renderAsync(file, container, undefined, {
            breakPages: true,
            inWrapper: true,
        }).catch(() => {
            if (active) setFailed(true);
        });
        return () => {
            active = false;
            container.replaceChildren();
        };
    }, [file]);
    if (failed)
        return <ViewerMessage message="Không thể hiển thị file DOCX." />;
    return <div className="min-h-full bg-white p-3" ref={containerRef} />;
}

function TextViewer({ file }: { file: Blob }) {
    const [content, setContent] = useState<string | null>(null);
    const [failed, setFailed] = useState(false);
    useEffect(() => {
        let active = true;
        file.text()
            .then((value) => {
                if (active) setContent(value);
            })
            .catch(() => {
                if (active) setFailed(true);
            });
        return () => {
            active = false;
        };
    }, [file]);
    if (failed) return <ViewerMessage message="Không đọc được nội dung TXT." />;
    return (
        <pre className="min-h-full whitespace-pre-wrap p-6 text-left text-sm leading-6 text-[#1B2236]">
            {content ?? ''}
        </pre>
    );
}

interface DocumentFileViewerProps {
    file: Blob;
    fileName: string;
    className?: string;
}

export function DocumentFileViewer({
    file,
    fileName,
    className,
}: DocumentFileViewerProps) {
    const kind = viewerKind(fileName);
    return (
        <div
            className={cn(
                'h-full min-w-0 overflow-y-auto overscroll-contain rounded-sm border border-line bg-white shadow-e1',
                className
            )}
        >
            {kind === 'pdf' && <PdfViewer file={file} fileName={fileName} />}
            {kind === 'docx' && <DocxViewer file={file} />}
            {kind === 'txt' && <TextViewer file={file} />}
            {kind === 'unsupported' && (
                <ViewerMessage message="Định dạng này chưa hỗ trợ xem trước trực tiếp. Hãy tải file để xem." />
            )}
        </div>
    );
}
