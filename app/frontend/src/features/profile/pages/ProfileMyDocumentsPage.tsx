import axios from 'axios';
import {
    AlertCircle,
    CheckCircle2,
    ChevronLeft,
    ChevronRight,
    Clock3,
    Eye,
    FileText,
    MessageSquareText,
    Pencil,
    Search,
    Trash2,
    XCircle,
} from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { toast } from 'react-toastify';

import { Button } from '@/components/common/Button';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { DropdownMenu } from '@/components/common/DropdownMenu';
import { Input } from '@/components/common/Input';
import { Modal } from '@/components/common/Modal';
import {
    useDeleteMyDocumentMutation,
    useMyDocumentsQuery,
    useUpdateMyDocumentMutation,
} from '@/features/profile/profile.hooks';
import type {
    MyDocumentResponse,
    MyDocumentStatus,
} from '@/features/profile/profile.service';

const PAGE_SIZE = 5;

type StatusFilter = 'ALL' | MyDocumentStatus;

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
    { value: 'ALL', label: 'Tất cả trạng thái' },
    { value: 'PENDING_PROCESSING', label: 'Đang xử lý' },
    { value: 'PENDING_REVIEW', label: 'Chờ duyệt' },
    { value: 'APPROVED', label: 'Đã duyệt' },
    { value: 'REJECTED', label: 'Bị từ chối' },
];

const STATUS_PRESENTATION: Record<
    MyDocumentStatus,
    { label: string; className: string; icon: typeof Clock3 }
> = {
    PENDING_PROCESSING: {
        label: 'Đang xử lý',
        className: 'bg-warning-subtle text-feedback-warning',
        icon: Clock3,
    },
    PENDING_REVIEW: {
        label: 'Chờ duyệt',
        className: 'bg-warning-subtle text-feedback-warning',
        icon: Clock3,
    },
    APPROVED: {
        label: 'Đã duyệt',
        className: 'bg-feedback-success/10 text-feedback-success',
        icon: CheckCircle2,
    },
    REJECTED: {
        label: 'Bị từ chối',
        className: 'bg-danger-subtle text-feedback-danger',
        icon: XCircle,
    },
};

function readApiError(error: unknown, fallback: string): string {
    if (axios.isAxiosError<{ message?: string }>(error)) {
        return error.response?.data?.message || fallback;
    }
    return fallback;
}

function formatDate(value: string | null | undefined): string {
    if (!value) return '—';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return '—';
    return new Intl.DateTimeFormat('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    }).format(date);
}

function DocumentStatusBadge({ status }: { status: MyDocumentStatus }) {
    const presentation = STATUS_PRESENTATION[status];
    const Icon = presentation.icon;

    return (
        <span
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${presentation.className}`}
        >
            <Icon aria-hidden="true" className="size-3.5" />
            {presentation.label}
        </span>
    );
}

export default function ProfileMyDocumentsPage() {
    const [searchInput, setSearchInput] = useState('');
    const [keyword, setKeyword] = useState('');
    const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
    const [page, setPage] = useState(0);
    const [editingDocument, setEditingDocument] =
        useState<MyDocumentResponse | null>(null);
    const [editTitle, setEditTitle] = useState('');
    const [editDescription, setEditDescription] = useState('');
    const [documentToDelete, setDocumentToDelete] =
        useState<MyDocumentResponse | null>(null);
    const [rejectionDocument, setRejectionDocument] =
        useState<MyDocumentResponse | null>(null);

    const documentsQuery = useMyDocumentsQuery({
        page,
        size: PAGE_SIZE,
        keyword: keyword || undefined,
        status: statusFilter === 'ALL' ? undefined : statusFilter,
    });
    const updateMutation = useUpdateMyDocumentMutation();
    const deleteMutation = useDeleteMyDocumentMutation();

    useEffect(() => {
        const timer = window.setTimeout(() => {
            setKeyword(searchInput.trim());
            setPage(0);
        }, 300);
        return () => window.clearTimeout(timer);
    }, [searchInput]);

    const documents = documentsQuery.data?.documents ?? [];
    const totalElements = documentsQuery.data?.totalElements ?? 0;
    const totalPages = documentsQuery.data?.totalPages ?? 0;
    const firstItem = totalElements === 0 ? 0 : page * PAGE_SIZE + 1;
    const lastItem = Math.min((page + 1) * PAGE_SIZE, totalElements);

    function openEditModal(document: MyDocumentResponse) {
        setEditingDocument(document);
        setEditTitle(document.title);
        setEditDescription(document.description ?? '');
    }

    async function handleUpdateDocument(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!editingDocument) return;
        if (!editTitle.trim()) {
            toast.error('Tiêu đề tài liệu không được để trống.');
            return;
        }

        try {
            await updateMutation.mutateAsync({
                documentId: editingDocument.id,
                request: {
                    title: editTitle.trim(),
                    description: editDescription.trim(),
                },
            });
            toast.success('Đã cập nhật thông tin tài liệu.');
            setEditingDocument(null);
        } catch (error) {
            toast.error(
                readApiError(
                    error,
                    'Không thể cập nhật tài liệu. Vui lòng thử lại.'
                )
            );
        }
    }

    async function handleDeleteDocument() {
        if (!documentToDelete) return;
        try {
            await deleteMutation.mutateAsync(documentToDelete.id);
            toast.success('Đã xóa tài liệu khỏi danh sách của bạn.');
            setDocumentToDelete(null);
            if (documents.length === 1 && page > 0) {
                setPage((current) => Math.max(0, current - 1));
            }
        } catch (error) {
            toast.error(
                readApiError(error, 'Không thể xóa tài liệu. Vui lòng thử lại.')
            );
        }
    }

    function getDocumentMenuItems(document: MyDocumentResponse) {
        return [
            {
                key: 'view',
                label: 'Xem chi tiết',
                icon: Eye,
                onSelect: () =>
                    toast.info(
                        'Tính năng xem chi tiết tài liệu sẽ sớm ra mắt.'
                    ),
            },
            ...(document.status === 'REJECTED'
                ? [
                      {
                          key: 'rejection-reason',
                          label: 'Xem lý do từ chối',
                          icon: MessageSquareText,
                          onSelect: () => setRejectionDocument(document),
                      },
                  ]
                : []),
            {
                key: 'edit',
                label: 'Chỉnh sửa thông tin',
                icon: Pencil,
                onSelect: () => openEditModal(document),
            },
            {
                key: 'delete',
                label: 'Xóa tài liệu',
                icon: Trash2,
                tone: 'danger' as const,
                onSelect: () => setDocumentToDelete(document),
            },
        ];
    }

    return (
        <div className="space-y-4">
            <section className="rounded-2xl border border-line-subtle bg-surface p-4 sm:p-5">
                <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="text-base font-bold text-heading">
                            Tài liệu đã đóng góp ({totalElements})
                        </h2>
                        <p className="mt-1 text-sm text-foreground-secondary">
                            Quản lý thông tin các tài liệu bạn đã gửi lên.
                        </p>
                    </div>
                </div>

                <div className="mb-4 flex flex-col gap-2 sm:flex-row">
                    <Input
                        aria-label="Tìm kiếm tài liệu"
                        className="h-10 flex-1"
                        onChange={(event) => setSearchInput(event.target.value)}
                        placeholder="Tìm kiếm tài liệu..."
                        startIcon={
                            <Search aria-hidden="true" className="size-4" />
                        }
                        value={searchInput}
                    />
                    <select
                        aria-label="Lọc theo trạng thái"
                        className="h-10 rounded-xl border border-line bg-surface px-3 text-sm text-foreground outline-none transition focus:border-brand focus:ring-3 focus:ring-focus/30 sm:w-52"
                        onChange={(event) => {
                            setStatusFilter(event.target.value as StatusFilter);
                            setPage(0);
                        }}
                        value={statusFilter}
                    >
                        {STATUS_OPTIONS.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                </div>

                {documentsQuery.isPending && !documentsQuery.data ? (
                    <div className="flex min-h-48 items-center justify-center gap-2 text-sm text-muted">
                        <span className="size-4 animate-spin rounded-full border-2 border-brand border-t-transparent" />
                        Đang tải danh sách tài liệu...
                    </div>
                ) : documentsQuery.isError ? (
                    <div className="flex min-h-48 flex-col items-center justify-center gap-3 text-center">
                        <AlertCircle className="size-8 text-feedback-danger" />
                        <p className="text-sm text-foreground-secondary">
                            Không thể tải danh sách tài liệu.
                        </p>
                        <Button
                            onClick={() => void documentsQuery.refetch()}
                            size="compact"
                            variant="secondary"
                        >
                            Thử lại
                        </Button>
                    </div>
                ) : documents.length === 0 ? (
                    <div className="flex min-h-48 flex-col items-center justify-center gap-2 text-center">
                        <span className="grid size-12 place-items-center rounded-2xl bg-brand-subtle text-brand">
                            <FileText className="size-6" />
                        </span>
                        <p className="font-semibold text-heading">
                            {keyword || statusFilter !== 'ALL'
                                ? 'Không tìm thấy tài liệu phù hợp'
                                : 'Bạn chưa có tài liệu nào'}
                        </p>
                        <p className="max-w-md text-sm text-muted">
                            {keyword || statusFilter !== 'ALL'
                                ? 'Thử thay đổi từ khóa hoặc bộ lọc trạng thái.'
                                : 'Các tài liệu bạn đóng góp sẽ xuất hiện tại đây.'}
                        </p>
                    </div>
                ) : (
                    <>
                        <div className="overflow-x-auto rounded-xl border border-line-subtle">
                            <table className="w-full min-w-[760px] border-collapse text-left text-sm">
                                <thead className="bg-surface-subtle text-xs font-semibold text-foreground-secondary">
                                    <tr>
                                        <th className="w-12 px-3 py-3">#</th>
                                        <th className="px-3 py-3">Tiêu đề</th>
                                        <th className="px-3 py-3">Danh mục</th>
                                        <th className="w-32 px-3 py-3">
                                            Ngày gửi
                                        </th>
                                        <th className="w-36 px-3 py-3">
                                            Trạng thái
                                        </th>
                                        <th className="w-12 px-3 py-3 text-right">
                                            <span className="sr-only">
                                                Thao tác
                                            </span>
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-line-subtle">
                                    {documents.map((document, index) => (
                                        <tr
                                            className="transition-colors hover:bg-surface-subtle/60"
                                            key={document.id}
                                        >
                                            <td className="px-3 py-3 text-muted">
                                                {page * PAGE_SIZE + index + 1}
                                            </td>
                                            <td className="max-w-sm px-3 py-3">
                                                <p className="line-clamp-2 font-semibold text-heading">
                                                    {document.title}
                                                </p>
                                                {document.fileName && (
                                                    <p className="mt-0.5 truncate text-xs text-muted">
                                                        {document.fileName}
                                                    </p>
                                                )}
                                            </td>
                                            <td className="px-3 py-3">
                                                <div className="flex max-w-56 flex-wrap gap-1">
                                                    {document.categories
                                                        .length > 0 ? (
                                                        <>
                                                            {document.categories
                                                                .slice(0, 2)
                                                                .map(
                                                                    (
                                                                        category
                                                                    ) => (
                                                                        <span
                                                                            className="rounded-full bg-brand-subtle px-2 py-1 text-xs font-medium text-brand"
                                                                            key={
                                                                                category
                                                                            }
                                                                        >
                                                                            {
                                                                                category
                                                                            }
                                                                        </span>
                                                                    )
                                                                )}
                                                            {document.categories
                                                                .length > 2 && (
                                                                <span className="rounded-full bg-surface-subtle px-2 py-1 text-xs text-muted">
                                                                    +
                                                                    {document
                                                                        .categories
                                                                        .length -
                                                                        2}
                                                                </span>
                                                            )}
                                                        </>
                                                    ) : (
                                                        <span className="text-muted">
                                                            —
                                                        </span>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="whitespace-nowrap px-3 py-3 text-foreground-secondary">
                                                {formatDate(
                                                    document.submittedAt
                                                )}
                                            </td>
                                            <td className="px-3 py-3">
                                                <DocumentStatusBadge
                                                    status={document.status}
                                                />
                                            </td>
                                            <td className="px-2 py-2 text-right">
                                                <DropdownMenu
                                                    items={getDocumentMenuItems(
                                                        document
                                                    )}
                                                    label={`Thao tác với tài liệu ${document.title}`}
                                                />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <p className="text-xs text-muted">
                                Hiển thị {firstItem}–{lastItem} trong{' '}
                                {totalElements} tài liệu
                            </p>
                            {totalPages > 1 && (
                                <div className="flex items-center justify-end gap-1">
                                    <Button
                                        aria-label="Trang trước"
                                        disabled={
                                            page === 0 ||
                                            documentsQuery.isFetching
                                        }
                                        onClick={() =>
                                            setPage((current) =>
                                                Math.max(0, current - 1)
                                            )
                                        }
                                        size="icon"
                                        variant="secondary"
                                    >
                                        <ChevronLeft className="size-4" />
                                    </Button>
                                    <span className="min-w-20 text-center text-sm font-medium text-foreground">
                                        Trang {page + 1}/{totalPages}
                                    </span>
                                    <Button
                                        aria-label="Trang sau"
                                        disabled={
                                            page + 1 >= totalPages ||
                                            documentsQuery.isFetching
                                        }
                                        onClick={() =>
                                            setPage((current) =>
                                                Math.min(
                                                    totalPages - 1,
                                                    current + 1
                                                )
                                            )
                                        }
                                        size="icon"
                                        variant="secondary"
                                    >
                                        <ChevronRight className="size-4" />
                                    </Button>
                                </div>
                            )}
                        </div>
                    </>
                )}
            </section>

            <Modal
                description="Chỉ cập nhật thông tin mô tả của tài liệu. Tệp đã tải lên và danh mục được giữ nguyên."
                footer={
                    <>
                        <Button
                            disabled={updateMutation.isPending}
                            onClick={() => setEditingDocument(null)}
                            variant="secondary"
                        >
                            Hủy
                        </Button>
                        <Button
                            disabled={
                                updateMutation.isPending || !editTitle.trim()
                            }
                            onClick={() => {
                                const form = document.getElementById(
                                    'my-document-edit-form'
                                ) as HTMLFormElement | null;
                                form?.requestSubmit();
                            }}
                        >
                            {updateMutation.isPending
                                ? 'Đang lưu...'
                                : 'Lưu thay đổi'}
                        </Button>
                    </>
                }
                isCloseDisabled={updateMutation.isPending}
                isOpen={editingDocument !== null}
                onClose={() => setEditingDocument(null)}
                size="md"
                title="Chỉnh sửa thông tin tài liệu"
            >
                <form
                    className="space-y-4"
                    id="my-document-edit-form"
                    onSubmit={(event) => void handleUpdateDocument(event)}
                >
                    <div>
                        <label
                            className="mb-1.5 block text-sm font-medium text-foreground"
                            htmlFor="my-document-title"
                        >
                            Tiêu đề{' '}
                            <span className="text-feedback-danger">*</span>
                        </label>
                        <Input
                            id="my-document-title"
                            maxLength={255}
                            onChange={(event) =>
                                setEditTitle(event.target.value)
                            }
                            required
                            value={editTitle}
                        />
                    </div>
                    <div>
                        <label
                            className="mb-1.5 block text-sm font-medium text-foreground"
                            htmlFor="my-document-description"
                        >
                            Mô tả
                        </label>
                        <textarea
                            className="min-h-28 w-full resize-y rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-foreground outline-none transition placeholder:text-muted focus:border-brand focus:ring-3 focus:ring-focus/30"
                            id="my-document-description"
                            maxLength={255}
                            onChange={(event) =>
                                setEditDescription(event.target.value)
                            }
                            placeholder="Nhập mô tả ngắn cho tài liệu..."
                            value={editDescription}
                        />
                        <p className="mt-1 text-right text-xs text-muted">
                            {editDescription.length}/255
                        </p>
                    </div>
                </form>
            </Modal>

            <ConfirmDialog
                confirmLabel="Xóa tài liệu"
                description={
                    <>
                        Bạn có chắc muốn xóa tài liệu{' '}
                        <strong>{documentToDelete?.title}</strong>? Tài liệu sẽ
                        không còn xuất hiện trong danh sách của bạn.
                    </>
                }
                isOpen={documentToDelete !== null}
                isPending={deleteMutation.isPending}
                onClose={() => setDocumentToDelete(null)}
                onConfirm={() => void handleDeleteDocument()}
                title="Xác nhận xóa tài liệu"
                tone="danger"
            />

            <Modal
                footer={
                    <Button onClick={() => setRejectionDocument(null)}>
                        Đóng
                    </Button>
                }
                isOpen={rejectionDocument !== null}
                onClose={() => setRejectionDocument(null)}
                size="sm"
                title="Lý do từ chối tài liệu"
            >
                <p className="text-sm leading-6 text-foreground-secondary">
                    {rejectionDocument?.rejectionReason?.trim() ||
                        'Chưa có thông tin lý do từ chối.'}
                </p>
            </Modal>
        </div>
    );
}
