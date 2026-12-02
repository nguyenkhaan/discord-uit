import { AlertTriangle, FolderOpen, Hash, PencilLine, Save } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/common/Button';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import type { SelectOption } from '@/components/common/select.types';
import { SelectBox } from '@/components/common/SelectBox';
import { Skeleton } from '@/components/common/Skeleton';
import { AdminBadge } from '@/features/admin/components/AdminBadge';
import { AdminTaxonomyMultiSelect } from '@/features/admin/components/AdminTaxonomyMultiSelect';
import {
    DOCUMENT_STATUS_DESCRIPTIONS,
    DOCUMENT_STATUS_LABELS,
    getAssignableDocumentStatuses,
    getCurrentDocumentStatus,
    getDocumentEditBlocker,
    getDocumentStatusTone,
} from '@/features/admin/admin-document-status.utils';
import { hasTaxonomySelectionChanged } from '@/features/admin/admin-document-taxonomy.utils';
import { useUpdateAdminDocumentMutation } from '@/features/documents/document.hooks';
import type {
    DocumentAdminStatus,
    DocumentSubmission,
} from '@/features/documents/document.type';
import {
    useCreateCollectionMutation,
    useCreateTagMutation,
} from '@/features/taxonomy/taxonomy.hooks';
import type {
    TaxonomyCollection,
    TaxonomyTag,
} from '@/features/taxonomy/taxonomy.type';
import {
    getTaxonomyErrorMessage,
    slugify,
} from '@/features/taxonomy/taxonomy.utils';
import { getApiErrorMessage } from '@/lib/api-error';
import { showToast } from '@/lib/toast';
import { cn } from '@/lib/utils';

interface EditDraft {
    submissionId: string;
    collectionSlugs: string[];
    tagSlugs: string[];
    target: DocumentAdminStatus | null;
    reason: string;
}

interface AdminDocumentEditPanelProps {
    submission: DocumentSubmission;
    collections: TaxonomyCollection[];
    tags: TaxonomyTag[];
    isTaxonomyLoading: boolean;
    isTaxonomyError: boolean;
    onRetryTaxonomy: () => void;
}

function withFallbackOptions(
    options: SelectOption[],
    ...slugGroups: string[][]
): SelectOption[] {
    const knownSlugs = new Set(options.map((option) => option.value));
    const fallbackSlugs = [...new Set(slugGroups.flat())];
    return [
        ...options,
        ...fallbackSlugs
            .filter((slug) => !knownSlugs.has(slug))
            .map((slug) => ({
                value: slug,
                label: slug,
                description: 'Đang giữ lựa chọn hiện tại',
            })),
    ];
}

function AssignedValues({
    label,
    emptyLabel,
    icon,
    values,
}: {
    label: string;
    emptyLabel: string;
    icon: 'collection' | 'tag';
    values: string[];
}) {
    const Icon = icon === 'collection' ? FolderOpen : Hash;
    return (
        <div>
            <p className="text-xs font-semibold uppercase text-muted">{label}</p>
            {values.length === 0 ? (
                <p className="mt-2 text-sm text-muted">{emptyLabel}</p>
            ) : (
                <div className="mt-2 flex flex-wrap gap-2">
                    {values.map((value) => (
                        <span
                            className={cn(
                                'inline-flex max-w-full items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold',
                                icon === 'collection'
                                    ? 'bg-brand-subtle text-brand'
                                    : 'bg-violet-subtle text-feedback-violet'
                            )}
                            key={value}
                            title={value}
                        >
                            <Icon
                                aria-hidden="true"
                                className="size-3.5 shrink-0"
                            />
                            <span className="max-w-full truncate">{value}</span>
                        </span>
                    ))}
                </div>
            )}
        </div>
    );
}

function EditPanelSkeleton() {
    return (
        <section
            aria-label="Đang tải dữ liệu chỉnh sửa tài liệu"
            className="rounded-2xl bg-surface p-5 shadow-soft"
            role="status"
        >
            <Skeleton className="h-5 w-40" />
            <Skeleton className="mt-2 h-4 w-64" />
            <div className="mt-5 grid gap-4">
                <Skeleton className="h-12 w-full rounded-xl" />
                <Skeleton className="h-12 w-full rounded-xl" />
                <Skeleton className="h-12 w-full rounded-xl" />
                <Skeleton className="h-24 w-full rounded-xl" />
            </div>
        </section>
    );
}

export function AdminDocumentEditPanel({
    submission,
    collections,
    tags,
    isTaxonomyLoading,
    isTaxonomyError,
    onRetryTaxonomy,
}: AdminDocumentEditPanelProps) {
    const updateMutation = useUpdateAdminDocumentMutation();
    const createCollectionMutation = useCreateCollectionMutation();
    const createTagMutation = useCreateTagMutation();
    const [draft, setDraft] = useState<EditDraft | null>(null);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);

    if (isTaxonomyLoading) return <EditPanelSkeleton />;

    if (isTaxonomyError) {
        return (
            <section
                className="rounded-2xl bg-surface p-5 shadow-soft"
                role="alert"
            >
                <h2 className="font-bold text-heading">Chỉnh sửa tài liệu</h2>
                <p className="mt-2 text-sm text-feedback-danger">
                    Không tải được danh sách collection và tag.
                </p>
                <Button
                    className="mt-4"
                    onClick={onRetryTaxonomy}
                    size="compact"
                    variant="secondary"
                >
                    Thử lại
                </Button>
            </section>
        );
    }

    const currentDraft: EditDraft =
        draft?.submissionId === submission.submissionId
            ? draft
            : {
                  submissionId: submission.submissionId,
                  collectionSlugs: submission.collectionSlugs,
                  tagSlugs: submission.tagSlugs,
                  target: null,
                  reason: '',
              };
    const currentStatus = getCurrentDocumentStatus(submission);
    const hasTaxonomyChanges = hasTaxonomySelectionChanged(currentDraft, {
        collectionSlugs: submission.collectionSlugs,
        tagSlugs: submission.tagSlugs,
    });
    const blocker = getDocumentEditBlocker({
        submission,
        collectionSlugs: currentDraft.collectionSlugs,
        hasTaxonomyChanges,
        target: currentDraft.target,
        reason: currentDraft.reason,
    });
    const hasChanges = hasTaxonomyChanges || currentDraft.target !== null;

    const collectionNames = new Map(
        collections.map((collection) => [collection.slug, collection.name])
    );
    const tagNames = new Map(tags.map((tag) => [tag.slug, tag.name]));
    const collectionOptions = withFallbackOptions(
        collections.map((collection) => ({
            value: collection.slug,
            label: collection.name,
            description: collection.slug,
        })),
        currentDraft.collectionSlugs,
        submission.collectionSlugs
    );
    const tagOptions = withFallbackOptions(
        tags.map((tag) => ({
            value: tag.slug,
            label: tag.name,
            description: tag.slug,
        })),
        currentDraft.tagSlugs,
        submission.tagSlugs
    );
    const statusOptions = getAssignableDocumentStatuses(currentStatus).map(
        (status) => ({
            value: status,
            label: DOCUMENT_STATUS_LABELS[status],
            description: DOCUMENT_STATUS_DESCRIPTIONS[status],
        })
    );
    const isDestructive =
        currentDraft.target === 'REJECTED' || currentDraft.target === 'REMOVED';

    function updateDraft(changes: Partial<Omit<EditDraft, 'submissionId'>>) {
        setDraft({ ...currentDraft, ...changes });
    }

    // Creation is async, so the selection is appended to the latest draft rather than the one rendered.
    function selectCreated(field: 'collectionSlugs' | 'tagSlugs', slug: string) {
        setDraft((previous) => {
            const base =
                previous?.submissionId === submission.submissionId
                    ? previous
                    : currentDraft;
            return base[field].includes(slug)
                ? base
                : { ...base, [field]: [...base[field], slug] };
        });
    }

    async function createCollectionFromSearch(name: string): Promise<boolean> {
        const slug = slugify(name);
        try {
            const created = await createCollectionMutation.mutateAsync({
                name,
                slug,
                description: '',
                keywords: [],
            });
            selectCreated('collectionSlugs', created.slug);
            showToast(`Đã tạo collection “${created.name}” và gán cho tài liệu.`);
            return true;
        } catch (error) {
            showToast(
                getTaxonomyErrorMessage(error, 'Không thể tạo collection mới.')
            );
            return false;
        }
    }

    async function createTagFromSearch(name: string): Promise<boolean> {
        const slug = slugify(name);
        try {
            const created = await createTagMutation.mutateAsync({
                name,
                slug,
                description: name,
                keywords: [],
            });
            selectCreated('tagSlugs', created.slug);
            showToast(`Đã tạo tag “${created.name}” và gán cho tài liệu.`);
            return true;
        } catch (error) {
            showToast(getTaxonomyErrorMessage(error, 'Không thể tạo tag mới.'));
            return false;
        }
    }

    function confirmDescription(): string {
        const parts: string[] = [];
        if (hasTaxonomyChanges) parts.push('Cập nhật collection và tag.');
        if (currentDraft.target) {
            parts.push(
                `Chuyển trạng thái từ “${DOCUMENT_STATUS_LABELS[currentStatus]}” sang “${DOCUMENT_STATUS_LABELS[currentDraft.target]}”. Người gửi sẽ nhận thông báo với lý do: ${currentDraft.reason.trim()}`
            );
        }
        return parts.join(' ');
    }

    async function saveChanges() {
        if (blocker) return;
        try {
            await updateMutation.mutateAsync({
                submissionId: submission.submissionId,
                taxonomy: hasTaxonomyChanges
                    ? {
                          collectionSlugs: currentDraft.collectionSlugs,
                          tagSlugs: currentDraft.tagSlugs,
                      }
                    : undefined,
                statusChange: currentDraft.target
                    ? {
                          status: currentDraft.target,
                          reason: currentDraft.reason.trim(),
                      }
                    : undefined,
            });
            setIsConfirmOpen(false);
            setDraft(null);
            showToast(
                currentDraft.target
                    ? 'Đã lưu thay đổi và gửi thông báo cho người gửi.'
                    : 'Đã lưu collection và tag.'
            );
        } catch (error) {
            setIsConfirmOpen(false);
            showToast(
                getApiErrorMessage(
                    error,
                    {
                        400: 'Thông tin chưa hợp lệ. Kiểm tra collection, tag và lý do thay đổi.',
                        409: 'Tài liệu vừa thay đổi hoặc đã có bản gửi mới. Hãy tải lại trang.',
                    },
                    'Không thể lưu thay đổi. Vui lòng thử lại.'
                )
            );
        }
    }

    return (
        <section
            aria-labelledby="document-edit-heading"
            className="rounded-2xl bg-surface p-5 shadow-soft"
        >
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                    <PencilLine
                        aria-hidden="true"
                        className="mt-0.5 size-5 shrink-0 text-brand"
                    />
                    <div>
                        <h2
                            className="font-bold text-heading"
                            id="document-edit-heading"
                        >
                            Chỉnh sửa tài liệu
                        </h2>
                    </div>
                </div>
                <AdminBadge tone={getDocumentStatusTone(currentStatus)} withDot>
                    {DOCUMENT_STATUS_LABELS[currentStatus]}
                </AdminBadge>
            </div>

            <div className="mt-5 grid gap-4">
                <AssignedValues
                    emptyLabel="Chưa gán collection nào."
                    icon="collection"
                    label="Collection hiện tại"
                    values={submission.collectionSlugs.map(
                        (slug) => collectionNames.get(slug) ?? slug
                    )}
                />
                <AssignedValues
                    emptyLabel="Chưa gán tag nào."
                    icon="tag"
                    label="Tag hiện tại"
                    values={submission.tagSlugs.map(
                        (slug) => tagNames.get(slug) ?? slug
                    )}
                />
            </div>

            <div className="mt-5 grid gap-4 border-t border-line-subtle pt-5">
                <AdminTaxonomyMultiSelect
                    getCreateLabel={(name) => `Tạo collection “${name}”`}
                    isCreating={createCollectionMutation.isPending}
                    label="Collections"
                    onChange={(values) =>
                        updateDraft({ collectionSlugs: values })
                    }
                    onCreate={createCollectionFromSearch}
                    options={collectionOptions}
                    placeholder="Chọn một hoặc nhiều collection"
                    searchPlaceholder="Tìm hoặc tạo collection..."
                    value={currentDraft.collectionSlugs}
                />
                <AdminTaxonomyMultiSelect
                    getCreateLabel={(name) => `Tạo tag “${name}”`}
                    isCreating={createTagMutation.isPending}
                    label="Tags"
                    onChange={(values) => updateDraft({ tagSlugs: values })}
                    onCreate={createTagFromSearch}
                    options={tagOptions}
                    placeholder="Chọn một hoặc nhiều tag"
                    searchPlaceholder="Tìm hoặc tạo tag..."
                    value={currentDraft.tagSlugs}
                />
            </div>

            <div className="mt-5 grid gap-4 border-t border-line-subtle pt-5">
                <SelectBox
                    id="document-status-target"
                    label="Trạng thái mới"
                    onChange={(value) =>
                        updateDraft({
                            target: value as DocumentAdminStatus | null,
                        })
                    }
                    options={statusOptions}
                    placeholder="Giữ nguyên trạng thái"
                    value={currentDraft.target}
                />
                <div>
                    <label
                        className="mb-2 block text-sm font-medium text-foreground-secondary"
                        htmlFor="document-status-reason"
                    >
                        Lý do thay đổi{' '}
                        <span className="font-normal text-muted">
                            {currentDraft.target
                                ? '(bắt buộc, sẽ gửi cho người gửi)'
                                : '(bắt buộc khi đổi trạng thái)'}
                        </span>
                    </label>
                    <textarea
                        className="min-h-24 w-full rounded-lg border border-line bg-surface px-3 py-2 text-sm text-foreground outline-none transition-colors placeholder:text-placeholder focus:border-brand focus:ring-3 focus:ring-focus/20"
                        id="document-status-reason"
                        maxLength={2000}
                        onChange={(event) =>
                            updateDraft({ reason: event.target.value })
                        }
                        placeholder="Ví dụ: Tài liệu trùng nội dung với tài liệu đã có trong thư viện"
                        value={currentDraft.reason}
                    />
                </div>
            </div>

            <div className="mt-5 flex flex-col gap-3 border-t border-line-subtle pt-4">
                {hasChanges && blocker && (
                    <p className="flex gap-2 text-sm text-feedback-warning">
                        <AlertTriangle
                            aria-hidden="true"
                            className="mt-0.5 size-4 shrink-0"
                        />
                        {blocker}
                    </p>
                )}
                <div className="flex flex-wrap justify-end gap-2">
                    {hasChanges && (
                        <Button
                            disabled={updateMutation.isPending}
                            onClick={() => setDraft(null)}
                            size="compact"
                            variant="secondary"
                        >
                            Hủy thay đổi
                        </Button>
                    )}
                    <Button
                        disabled={Boolean(blocker) || updateMutation.isPending}
                        onClick={() => setIsConfirmOpen(true)}
                        size="compact"
                    >
                        <Save aria-hidden="true" className="size-4" />
                        {updateMutation.isPending ? 'Đang lưu...' : 'Lưu thay đổi'}
                    </Button>
                </div>
            </div>

            <ConfirmDialog
                confirmLabel="Lưu thay đổi"
                description={confirmDescription()}
                isOpen={isConfirmOpen}
                isPending={updateMutation.isPending}
                onClose={() => setIsConfirmOpen(false)}
                onConfirm={() => void saveChanges()}
                title="Xác nhận lưu thay đổi?"
                tone={isDestructive ? 'danger' : 'primary'}
            />
        </section>
    );
}
