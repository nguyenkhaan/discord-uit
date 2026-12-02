import {
    AlertTriangle,
    CheckCircle2,
    Eye,
    FileUp,
    LoaderCircle,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';

import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { DocumentFileViewer } from '@/features/documents/components/DocumentFileViewer';
import { formatFileSize } from '@/features/documents/document.format';
import { useUploadDocumentMutation } from '@/features/documents/document.hooks';
import { validateDocumentFile } from '@/features/documents/document.service';

function PreviewPanel({
    file,
    uploaded,
}: {
    file: File | null;
    uploaded: boolean;
}) {
    return (
        <section
            aria-labelledby="document-preview-heading"
            className="flex flex-col overflow-hidden rounded-2xl bg-surface shadow-soft xl:sticky xl:top-6"
        >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line-subtle px-5 py-4">
                <div className="flex min-w-0 items-center gap-3">
                    <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-subtle text-brand">
                        <Eye aria-hidden="true" className="size-5" />
                    </span>
                    <div className="min-w-0">
                        <h2
                            className="font-bold text-heading"
                            id="document-preview-heading"
                        >
                            Xem trước tài liệu
                        </h2>
                        <p className="truncate text-xs text-muted">
                            {file
                                ? `${file.name} · ${formatFileSize(file.size)}`
                                : 'Chưa chọn file'}
                        </p>
                    </div>
                </div>
                {file && uploaded && (
                    <span className="rounded-full bg-success-subtle px-3 py-1.5 text-xs font-semibold text-feedback-success">
                        Đã gửi
                    </span>
                )}
            </div>
            <div className="h-[clamp(28rem,70vh,52rem)] bg-surface-subtle p-4">
                {file ? (
                    <DocumentFileViewer file={file} fileName={file.name} />
                ) : (
                    <div className="grid h-full place-items-center rounded-xl border border-dashed border-line-brand bg-surface p-8 text-center">
                        <div>
                            <FileUp
                                aria-hidden="true"
                                className="mx-auto size-10 text-placeholder"
                            />
                            <p className="mt-4 font-semibold text-heading">
                                Chọn file để xem trước
                            </p>
                            <p className="mt-1 text-sm text-foreground-secondary">
                                PDF, DOCX và TXT được hiển thị trực tiếp tại
                                đây.
                            </p>
                        </div>
                    </div>
                )}
            </div>
        </section>
    );
}

export default function DocumentUploadPage() {
    const [title, setTitle] = useState('');
    const [slug, setSlug] = useState('');
    const [description, setDescription] = useState('');
    const [file, setFile] = useState<File | null>(null);
    const [previewFile, setPreviewFile] = useState<File | null>(null);
    const [fileInputKey, setFileInputKey] = useState(0);
    const [error, setError] = useState('');
    const [progress, setProgress] = useState(0);
    const [completed, setCompleted] = useState(false);
    const uploadMutation = useUploadDocumentMutation((value) =>
        setProgress(value.percentage)
    );

    function handleFileChange(nextFile: File | undefined) {
        setError('');
        setCompleted(false);
        if (!nextFile) {
            setFile(null);
            setPreviewFile(null);
            return;
        }
        const fileError = validateDocumentFile(nextFile);
        if (fileError) {
            setFile(null);
            setPreviewFile(null);
            setError(fileError);
            return;
        }
        setFile(nextFile);
        setPreviewFile(nextFile);
    }

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setError('');
        setCompleted(false);
        if (!file) {
            setError('Vui lòng chọn file tài liệu.');
            return;
        }
        try {
            await uploadMutation.mutateAsync({
                title,
                slug,
                description,
                file,
            });
            setCompleted(true);
            setProgress(100);
            setTitle('');
            setSlug('');
            setDescription('');
            setFile(null);
            setFileInputKey((value) => value + 1);
        } catch (uploadError) {
            setError(
                uploadError instanceof Error
                    ? uploadError.message
                    : 'Không thể gửi tài liệu.'
            );
        }
    }

    return (
        <div className="p-4 sm:p-6 lg:p-8">
            <div className="space-y-8 pb-10">
                <header>
                    <Link
                        className="text-sm font-semibold text-brand hover:text-brand-active focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-focus"
                        to="/documents"
                    >
                        ← Quay lại thư viện
                    </Link>
                    <h1 className="mt-4 text-3xl font-bold tracking-tight text-heading">
                        Gửi tài liệu
                    </h1>
                    <p className="mt-2 text-foreground-secondary">
                        File sẽ được giữ riêng tư để admin xem trước, phân loại
                        collection, tag và duyệt.
                    </p>
                </header>

                <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
                    <form
                        className="rounded-2xl bg-surface p-6 shadow-soft sm:p-8"
                        onSubmit={(event) => void handleSubmit(event)}
                    >
                        <div className="grid gap-5">
                            <div>
                                <label
                                    className="mb-2 block text-sm font-semibold text-heading"
                                    htmlFor="document-title"
                                >
                                    Tiêu đề
                                </label>
                                <Input
                                    id="document-title"
                                    maxLength={200}
                                    onChange={(event) =>
                                        setTitle(event.target.value)
                                    }
                                    placeholder="Ví dụ: Nhập môn học máy"
                                    required
                                    value={title}
                                />
                            </div>
                            <div>
                                <label
                                    className="mb-2 block text-sm font-semibold text-heading"
                                    htmlFor="document-slug"
                                >
                                    Slug{' '}
                                    <span className="font-normal text-muted">
                                        (tùy chọn)
                                    </span>
                                </label>
                                <Input
                                    id="document-slug"
                                    maxLength={255}
                                    onChange={(event) =>
                                        setSlug(event.target.value)
                                    }
                                    placeholder="nhap-mon-hoc-may"
                                    value={slug}
                                />
                            </div>
                            <div>
                                <label
                                    className="mb-2 block text-sm font-semibold text-heading"
                                    htmlFor="document-description"
                                >
                                    Mô tả{' '}
                                    <span className="font-normal text-muted">
                                        (tùy chọn)
                                    </span>
                                </label>
                                <textarea
                                    className="min-h-28 w-full rounded-lg border border-line bg-surface px-3 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-placeholder focus:border-brand focus:ring-3 focus:ring-focus/20"
                                    id="document-description"
                                    maxLength={2000}
                                    onChange={(event) =>
                                        setDescription(event.target.value)
                                    }
                                    placeholder="Mô tả ngắn nội dung tài liệu"
                                    value={description}
                                />
                            </div>
                            <div>
                                <label
                                    className="mb-2 block text-sm font-semibold text-heading"
                                    htmlFor="document-file"
                                >
                                    File tài liệu
                                </label>
                                <input
                                    accept=".pdf,.docx,.pptx,.txt"
                                    className="block w-full cursor-pointer rounded-lg border border-line bg-surface-subtle p-3 text-sm text-foreground file:mr-3 file:rounded-md file:border-0 file:bg-brand file:px-3 file:py-2 file:font-semibold file:text-on-brand focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-focus"
                                    id="document-file"
                                    key={fileInputKey}
                                    onChange={(event) =>
                                        handleFileChange(
                                            event.target.files?.[0]
                                        )
                                    }
                                    type="file"
                                />
                                <p className="mt-2 text-xs text-muted">
                                    PDF, DOCX, PPTX hoặc TXT · tối đa 5 MB.
                                </p>
                            </div>
                        </div>

                        {uploadMutation.isPending && (
                            <div aria-live="polite" className="mt-5">
                                <div className="mb-2 flex justify-between text-sm text-muted">
                                    <span>Đang upload</span>
                                    <span>{progress}%</span>
                                </div>
                                <div className="h-2 overflow-hidden rounded-full bg-surface-subtle">
                                    <div
                                        className="h-full rounded-full bg-brand transition-[width]"
                                        style={{ width: `${progress}%` }}
                                    />
                                </div>
                            </div>
                        )}

                        {(error || uploadMutation.isError) && (
                            <div
                                className="mt-5 flex gap-2 p-3 text-sm text-feedback-danger"
                                role="alert"
                            >
                                <AlertTriangle
                                    aria-hidden="true"
                                    className="mt-0.5 size-4 shrink-0"
                                />
                                <span>
                                    {error ||
                                        'Upload thất bại. Vui lòng thử lại.'}
                                </span>
                            </div>
                        )}
                        {completed && (
                            <div
                                className="mt-5 flex gap-2 rounded-xl border border-success-border bg-success-subtle p-3 text-sm text-feedback-success"
                                role="status"
                            >
                                <CheckCircle2
                                    aria-hidden="true"
                                    className="mt-0.5 size-4 shrink-0"
                                />
                                Tài liệu đã upload và đang chờ admin duyệt.
                            </div>
                        )}

                        <Button
                            className="mt-6"
                            disabled={uploadMutation.isPending}
                            type="submit"
                        >
                            {uploadMutation.isPending ? (
                                <LoaderCircle
                                    aria-hidden="true"
                                    className="size-4 animate-spin motion-reduce:animate-none"
                                />
                            ) : (
                                <FileUp aria-hidden="true" className="size-4" />
                            )}
                            Gửi tài liệu
                        </Button>
                    </form>

                    <PreviewPanel file={previewFile} uploaded={completed} />
                </div>
            </div>
        </div>
    );
}
