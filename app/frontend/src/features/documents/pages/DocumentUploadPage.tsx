import { AlertTriangle, Sparkles, Upload } from 'lucide-react';
import { useState, type DragEvent, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { Button } from '@/components/common/Button';
import { buttonVariants } from '@/components/common/buttonVariants';
import { Card } from '@/components/common/Card';
import { Input } from '@/components/common/Input';
import { Notice } from '@/components/common/Notice';
import { DocumentUploadPreview } from '@/features/documents/components/DocumentUploadPreview';
import { DocumentUploadSteps } from '@/features/documents/components/DocumentUploadSteps';
import { useUploadDocumentMutation } from '@/features/documents/document.hooks';
import { validateDocumentFile } from '@/features/documents/document.service';
import { getApiErrorMessage } from '@/lib/api-error';
import { showToast } from '@/lib/toast';
import { cn } from '@/lib/utils';

const labelClass = 'mb-1.5 block text-label font-medium text-default';

export default function DocumentUploadPage() {
    const navigate = useNavigate();
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [file, setFile] = useState<File | null>(null);
    const [inputKey, setInputKey] = useState(0);
    const [fileError, setFileError] = useState('');
    const [error, setError] = useState('');
    const [progress, setProgress] = useState(0);
    const [dragging, setDragging] = useState(false);
    const upload = useUploadDocumentMutation((value) =>
        setProgress(value.percentage)
    );

    function selectFile(next: File | undefined) {
        setFileError('');
        setError('');
        setProgress(0);
        if (!next) {
            setFile(null);
            return;
        }
        const validationError = validateDocumentFile(next);
        if (validationError) {
            setFile(null);
            setInputKey((value) => value + 1);
            setFileError(validationError);
            return;
        }
        setFile(next);
    }

    function handleDrop(event: DragEvent<HTMLLabelElement>) {
        event.preventDefault();
        setDragging(false);
        if (!upload.isPending) selectFile(event.dataTransfer.files[0]);
    }

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setFileError('');
        setError('');
        if (!file) {
            setFileError('Vui lòng chọn tệp tài liệu.');
            return;
        }
        const trimmedTitle = title.trim();
        if (!trimmedTitle) {
            setError('Vui lòng nhập tiêu đề tài liệu.');
            return;
        }
        setProgress(0);
        try {
            await upload.mutateAsync({
                title: trimmedTitle,
                description: description.trim(),
                file,
            });
            showToast('Tài liệu đã được gửi và đang chờ duyệt.');
            navigate('/home');
        } catch (uploadError) {
            setError(
                getApiErrorMessage(
                    uploadError,
                    {
                        400: 'Thông tin hoặc tệp tài liệu không hợp lệ. Vui lòng kiểm tra lại.',
                        413: 'Tệp vượt quá dung lượng cho phép.',
                    },
                    'Không thể gửi tài liệu. Vui lòng thử lại.'
                )
            );
        }
    }

    return (
        <div className="mx-auto max-w-[1440px] px-4 py-4 md:px-8 md:py-6">
            <form
                onSubmit={(event) => void submit(event)}
                className="flex flex-col gap-6"
            >
                <header className="flex items-center gap-4">
                    <h1 className="min-w-0 flex-1 text-title text-strong">
                        Tải tài liệu lên
                    </h1>
                    <Link
                        to="/documents"
                        className={buttonVariants({ variant: 'secondary' })}
                    >
                        Hủy
                    </Link>
                    <Button type="submit" disabled={!file || upload.isPending}>
                        {upload.isPending ? 'Đang gửi…' : 'Gửi duyệt'}
                    </Button>
                </header>

                <DocumentUploadSteps currentStep={file ? 2 : 1} />

                <div className="flex flex-col items-start gap-6 lg:flex-row">
                    <div className="flex w-full flex-col gap-4 lg:w-[420px] lg:shrink-0">
                        <DocumentUploadPreview
                            file={file}
                            progress={progress}
                            uploading={upload.isPending}
                        />
                        <label
                            htmlFor="document-file"
                            onDragOver={(event) => {
                                event.preventDefault();
                                setDragging(true);
                            }}
                            onDragLeave={() => setDragging(false)}
                            onDrop={handleDrop}
                            className={cn(
                                'flex cursor-pointer flex-col items-center gap-1 rounded-xl border-2 border-dashed p-[18px] text-center text-caption text-muted transition-colors hover:bg-hovered has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent',
                                dragging
                                    ? 'border-accent bg-accent-soft'
                                    : 'border-control',
                                upload.isPending &&
                                    'pointer-events-none opacity-50'
                            )}
                        >
                            <Upload
                                size={16}
                                strokeWidth={1.6}
                                aria-hidden="true"
                            />
                            <span>
                                {file
                                    ? 'Kéo thả để đổi tệp khác'
                                    : 'Kéo thả hoặc bấm để chọn tệp'}{' '}
                                · PDF, DOCX, PPTX, TXT · tối đa 5 MB
                            </span>
                            <input
                                id="document-file"
                                key={inputKey}
                                type="file"
                                accept=".pdf,.docx,.pptx,.txt"
                                disabled={upload.isPending}
                                onChange={(event) =>
                                    selectFile(event.target.files?.[0])
                                }
                                className="sr-only"
                            />
                        </label>
                        {fileError && <Notice tone="neg">{fileError}</Notice>}
                    </div>

                    <Card
                        padding="lg"
                        className="flex w-full min-w-0 flex-1 flex-col gap-4"
                    >
                        <div>
                            <label
                                htmlFor="document-title"
                                className={labelClass}
                            >
                                Tiêu đề
                            </label>
                            <Input
                                id="document-title"
                                required
                                maxLength={200}
                                value={title}
                                onChange={(event) =>
                                    setTitle(event.target.value)
                                }
                                placeholder="Tiêu đề tài liệu"
                            />
                        </div>
                        <div>
                            <label
                                htmlFor="document-description"
                                className={labelClass}
                            >
                                Mô tả
                            </label>
                            <textarea
                                id="document-description"
                                maxLength={2000}
                                value={description}
                                onChange={(event) =>
                                    setDescription(event.target.value)
                                }
                                placeholder="Môn học, phạm vi, có đáp án hay không…"
                                aria-describedby="document-description-help"
                                className="block min-h-24 w-full rounded-lg border border-control bg-surface p-2.5 text-label text-default outline-none transition-[border-color,box-shadow] placeholder:text-faint focus:border-accent focus:ring-3 focus:ring-accent-soft"
                            />
                            <p
                                id="document-description-help"
                                className="mt-1.5 text-caption text-faint"
                            >
                                Mô tả rõ giúp tài liệu được duyệt nhanh và dễ
                                tìm.
                            </p>
                        </div>
                        <Notice
                            tone="info"
                            icon={
                                <Sparkles
                                    size={16}
                                    strokeWidth={1.6}
                                    aria-hidden="true"
                                    className="mt-0.5 shrink-0"
                                />
                            }
                        >
                            Bộ sưu tập và tag do hệ thống gợi ý, quản trị viên
                            chốt khi duyệt, thường trong 1–2 ngày.
                        </Notice>
                        <Notice
                            tone="warn"
                            icon={
                                <AlertTriangle
                                    size={16}
                                    strokeWidth={1.6}
                                    aria-hidden="true"
                                    className="mt-0.5 shrink-0"
                                />
                            }
                        >
                            Không tải lên tài liệu có bản quyền hoặc chứa thông
                            tin cá nhân của người khác.
                        </Notice>
                        {error && <Notice tone="neg">{error}</Notice>}
                    </Card>
                </div>
            </form>
        </div>
    );
}
