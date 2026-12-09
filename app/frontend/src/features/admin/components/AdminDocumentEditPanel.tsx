import { useId, useState } from 'react';

import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { SelectBox } from '@/components/common/SelectBox';
import { Skeleton } from '@/components/common/Skeleton';
import type { SelectOption } from '@/components/common/select.types';
import { AdminDocumentClassificationPanel } from '@/features/admin/components/AdminDocumentClassificationPanel';
import { AdminTaxonomyMultiSelect } from '@/features/admin/components/AdminTaxonomyMultiSelect';
import { hasTaxonomySelectionChanged } from '@/features/admin/admin-document-taxonomy.utils';
import {
    DOCUMENT_STATUS_DESCRIPTIONS,
    DOCUMENT_STATUS_LABELS,
    getAssignableDocumentStatuses,
    getCurrentDocumentStatus,
    getDocumentEditBlocker,
} from '@/features/admin/admin-document-status.utils';
import {
    useReviewAdminSubmissionMutation,
    useUpdateAdminDocumentMutation,
} from '@/features/documents/document.hooks';
import type {
    AdminDocumentClassification,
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

const KEEP_STATUS = 'KEEP';

const TITLE_MAX_LENGTH = 200;

interface EditDraft {
    submissionId: string;
    title: string;
    collectionSlugs: string[];
    tagSlugs: string[];
}

interface AdminDocumentEditPanelProps {
    submission: DocumentSubmission;
    collections: TaxonomyCollection[];
    tags: TaxonomyTag[];
    isTaxonomyLoading: boolean;
    isTaxonomyError: boolean;
    onRetryTaxonomy: () => void;
    classification: AdminDocumentClassification | undefined;
    isClassificationLoading: boolean;
    isClassificationError: boolean;
    onRetryClassification: () => void;
}

/** Giữ lại lựa chọn hiện tại của tài liệu kể cả khi slug không còn trong taxonomy. */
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

function EditPanelSkeleton() {
    return (
        <div
            aria-label="Đang tải dữ liệu phân loại"
            className="flex flex-col gap-3"
            role="status"
        >
            <Skeleton className="h-3.5 w-28" />
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-20 w-full" />
        </div>
    );
}

/**
 * Nửa dưới của sidebar M06: phân loại cuối cùng, lý do từ chối và hai nút quyết
 * định. Thẻ gợi ý AI nằm trong đây để nút "Áp dụng" ghi thẳng vào form.
 */
export function AdminDocumentEditPanel({
    submission,
    collections,
    tags,
    isTaxonomyLoading,
    isTaxonomyError,
    onRetryTaxonomy,
    classification,
    isClassificationLoading,
    isClassificationError,
    onRetryClassification,
}: AdminDocumentEditPanelProps) {
    const updateMutation = useUpdateAdminDocumentMutation();
    const reviewMutation = useReviewAdminSubmissionMutation();
    const createCollectionMutation = useCreateCollectionMutation();
    const createTagMutation = useCreateTagMutation();
    const [draft, setDraft] = useState<EditDraft | null>(null);
    const [rejectionReason, setRejectionReason] = useState('');
    const [targetStatus, setTargetStatus] =
        useState<DocumentAdminStatus | null>(null);
    const [statusReason, setStatusReason] = useState('');
    const reasonId = useId();
    const titleId = useId();
    const statusReasonId = useId();

    const collectionNames = new Map(
        collections.map((collection) => [collection.slug, collection.name])
    );

    const currentDraft: EditDraft =
        draft?.submissionId === submission.submissionId
            ? draft
            : {
                  submissionId: submission.submissionId,
                  title: submission.title,
                  collectionSlugs: submission.collectionSlugs,
                  tagSlugs: submission.tagSlugs,
              };
    const hasTaxonomyChanges = hasTaxonomySelectionChanged(currentDraft, {
        collectionSlugs: submission.collectionSlugs,
        tagSlugs: submission.tagSlugs,
    });
    const trimmedTitle = currentDraft.title.trim();
    const hasTitleChange = trimmedTitle !== submission.title;
    const isPendingReview =
        submission.submissionStatus === 'PENDING_REVIEW' &&
        submission.visibilityStatus !== 'REMOVED';
    const isBusy = updateMutation.isPending || reviewMutation.isPending;
    const currentStatus = getCurrentDocumentStatus(submission);
    const statusOptions = [
        {
            value: KEEP_STATUS,
            label: `Giữ nguyên · ${DOCUMENT_STATUS_LABELS[currentStatus]}`,
        },
        ...getAssignableDocumentStatuses(currentStatus).map((status) => ({
            value: status,
            label: DOCUMENT_STATUS_LABELS[status],
            description: DOCUMENT_STATUS_DESCRIPTIONS[status],
        })),
    ];
    const hasEdits =
        hasTaxonomyChanges || hasTitleChange || targetStatus !== null;
    const editBlocker = getDocumentEditBlocker({
        submission,
        collectionSlugs: currentDraft.collectionSlugs,
        hasTaxonomyChanges,
        title: { changed: hasTitleChange, value: currentDraft.title },
        target: targetStatus,
        reason: statusReason,
    });
    const approveDisabledReason =
        submission.mediaStatus !== 'READY'
            ? 'Tệp đang xử lý, chưa thể duyệt và công khai.'
            : !trimmedTitle
              ? 'Tên công khai không được để trống.'
              : currentDraft.collectionSlugs.length === 0
              ? 'Chọn ít nhất 1 collection để duyệt và công khai.'
              : undefined;

    function updateDraft(changes: Partial<Omit<EditDraft, 'submissionId'>>) {
        setDraft({ ...currentDraft, ...changes });
    }

    // Tạo mới chạy bất đồng bộ nên ghi vào draft mới nhất thay vì bản đang render.
    function selectCreated(
        field: 'collectionSlugs' | 'tagSlugs',
        slug: string
    ) {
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

    function applySuggestions() {
        if (!classification) return;
        const suggestedCollections = classification.collectionSuggestions.map(
            (item) => item.slug
        );
        const suggestedTags = classification.tagSuggestions.map(
            (item) => item.slug
        );
        updateDraft({
            collectionSlugs: [
                ...new Set([
                    ...currentDraft.collectionSlugs,
                    ...suggestedCollections,
                ]),
            ],
            tagSlugs: [
                ...new Set([...currentDraft.tagSlugs, ...suggestedTags]),
            ],
        });
        showToast('Đã điền gợi ý vào phân loại cuối cùng.');
    }

    async function createCollectionFromSearch(name: string): Promise<boolean> {
        try {
            const created = await createCollectionMutation.mutateAsync({
                name,
                slug: slugify(name),
                description: '',
                keywords: [],
            });
            selectCreated('collectionSlugs', created.slug);
            showToast(
                `Đã tạo collection “${created.name}” và gán cho tài liệu.`
            );
            return true;
        } catch (error) {
            showToast(
                getTaxonomyErrorMessage(error, 'Không thể tạo collection mới.')
            );
            return false;
        }
    }

    async function createTagFromSearch(name: string): Promise<boolean> {
        try {
            const created = await createTagMutation.mutateAsync({
                name,
                slug: slugify(name),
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

    async function saveDraftFields() {
        await updateMutation.mutateAsync({
            submissionId: submission.submissionId,
            title: hasTitleChange ? trimmedTitle : undefined,
            taxonomy: hasTaxonomyChanges
                ? {
                      collectionSlugs: currentDraft.collectionSlugs,
                      tagSlugs: currentDraft.tagSlugs,
                  }
                : undefined,
        });
    }

    function discardChanges() {
        setDraft(null);
        setTargetStatus(null);
        setStatusReason('');
    }

    async function saveChanges() {
        if (editBlocker) return;
        try {
            await updateMutation.mutateAsync({
                submissionId: submission.submissionId,
                title: hasTitleChange ? trimmedTitle : undefined,
                taxonomy: hasTaxonomyChanges
                    ? {
                          collectionSlugs: currentDraft.collectionSlugs,
                          tagSlugs: currentDraft.tagSlugs,
                      }
                    : undefined,
                statusChange: targetStatus
                    ? { status: targetStatus, reason: statusReason.trim() }
                    : undefined,
            });
            showToast(
                targetStatus
                    ? `Đã chuyển trạng thái sang “${DOCUMENT_STATUS_LABELS[targetStatus]}”.`
                    : 'Đã lưu thay đổi.'
            );
            discardChanges();
        } catch (error) {
            showToast(
                getApiErrorMessage(
                    error,
                    {
                        409: 'Không thể đổi trạng thái: tài liệu đã thay đổi hoặc file chưa sẵn sàng.',
                    },
                    'Không thể lưu thay đổi. Vui lòng thử lại.'
                )
            );
        }
    }

    async function review(decision: 'APPROVED' | 'REJECTED') {
        if (decision === 'REJECTED' && !rejectionReason.trim()) {
            showToast('Nhập lý do từ chối để người gửi biết cần sửa gì.');
            return;
        }
        try {
            if (hasTaxonomyChanges || hasTitleChange) await saveDraftFields();
            await reviewMutation.mutateAsync({
                submissionId: submission.submissionId,
                decision,
                rejectionReason:
                    decision === 'REJECTED'
                        ? rejectionReason.trim()
                        : undefined,
            });
            setDraft(null);
            setRejectionReason('');
            showToast(
                decision === 'APPROVED'
                    ? 'Đã duyệt và công khai tài liệu.'
                    : 'Đã từ chối tài liệu.'
            );
        } catch (error) {
            showToast(
                getApiErrorMessage(
                    error,
                    {},
                    'Không thể xử lý tài liệu. Vui lòng thử lại.'
                )
            );
        }
    }

    return (
        <div className="flex min-h-0 flex-1 flex-col gap-4">
            <section className="flex flex-col gap-1.5">
                <label
                    className="text-caption text-faint"
                    htmlFor={titleId}
                >
                    Tên công khai
                </label>
                <Input
                    disabled={isBusy}
                    id={titleId}
                    maxLength={TITLE_MAX_LENGTH}
                    onChange={(event) =>
                        updateDraft({ title: event.target.value })
                    }
                    placeholder="Tên hiển thị trên thư viện"
                    status={trimmedTitle ? undefined : 'error'}
                    value={currentDraft.title}
                />
                <p className="text-caption text-faint">
                    {hasTitleChange
                        ? 'Chưa lưu · chỉ đổi tên hiển thị, không đổi tệp gốc.'
                        : 'Tên người dùng thấy trên thư viện tài liệu.'}
                </p>
            </section>

            <AdminDocumentClassificationPanel
                classification={classification}
                formatCollection={(slug) => collectionNames.get(slug) ?? slug}
                formatTag={(slug) => `#${slug}`}
                isError={isClassificationError}
                isLoading={isClassificationLoading}
                mediaStatus={submission.mediaStatus}
                onApply={applySuggestions}
                onRetryLoad={onRetryClassification}
                submissionId={submission.submissionId}
            />

            <section
                aria-labelledby="final-taxonomy"
                className="flex flex-col gap-3"
            >
                <h2 className="text-caption text-faint" id="final-taxonomy">
                    Phân loại cuối cùng
                </h2>
                {isTaxonomyLoading ? (
                    <EditPanelSkeleton />
                ) : isTaxonomyError ? (
                    <div className="flex items-center gap-2" role="alert">
                        <p className="flex-1 text-label text-neg">
                            Không tải được collection và tag.
                        </p>
                        <Button
                            onClick={onRetryTaxonomy}
                            size="sm"
                            variant="secondary"
                        >
                            Thử lại
                        </Button>
                    </div>
                ) : (
                    <>
                        <AdminTaxonomyMultiSelect
                            getCreateLabel={(name) =>
                                `Tạo collection “${name}”`
                            }
                            isCreating={createCollectionMutation.isPending}
                            label="Collection"
                            onChange={(values) =>
                                updateDraft({ collectionSlugs: values })
                            }
                            onCreate={createCollectionFromSearch}
                            options={withFallbackOptions(
                                collections.map((collection) => ({
                                    value: collection.slug,
                                    label: collection.name,
                                    description: collection.slug,
                                })),
                                currentDraft.collectionSlugs,
                                submission.collectionSlugs
                            )}
                            placeholder="Chọn collection"
                            searchPlaceholder="Tìm hoặc tạo collection…"
                            value={currentDraft.collectionSlugs}
                        />
                        <AdminTaxonomyMultiSelect
                            getCreateLabel={(name) => `Tạo tag “${name}”`}
                            isCreating={createTagMutation.isPending}
                            label="Tags"
                            onChange={(values) =>
                                updateDraft({ tagSlugs: values })
                            }
                            onCreate={createTagFromSearch}
                            options={withFallbackOptions(
                                tags.map((tag) => ({
                                    value: tag.slug,
                                    label: `#${tag.slug}`,
                                    description: tag.name,
                                })),
                                currentDraft.tagSlugs,
                                submission.tagSlugs
                            )}
                            placeholder="Thêm tag…"
                            searchPlaceholder="Tìm hoặc tạo tag…"
                            showChips
                            value={currentDraft.tagSlugs}
                        />
                    </>
                )}
            </section>

            {isPendingReview && (
                <div>
                    <label
                        className="mb-1.5 block text-label font-medium text-default"
                        htmlFor={reasonId}
                    >
                        Lý do từ chối{' '}
                        <span className="font-normal text-faint">
                            · người gửi sẽ thấy
                        </span>
                    </label>
                    <textarea
                        className="min-h-[60px] w-full rounded-lg border border-control bg-surface px-2.5 py-2 text-label text-default outline-none transition-[border-color,box-shadow] placeholder:text-faint focus:border-accent focus:ring-3 focus:ring-accent-soft"
                        id={reasonId}
                        maxLength={2000}
                        onChange={(event) =>
                            setRejectionReason(event.target.value)
                        }
                        placeholder="Bắt buộc khi từ chối"
                        value={rejectionReason}
                    />
                </div>
            )}

            {!isPendingReview && (
                <section
                    aria-labelledby="document-status"
                    className="flex flex-col gap-3"
                >
                    <h2 className="text-caption text-faint" id="document-status">
                        Trạng thái tài liệu
                    </h2>
                    <SelectBox
                        aria-label="Đổi trạng thái tài liệu"
                        disabled={isBusy}
                        onChange={(value) =>
                            setTargetStatus(
                                !value || value === KEEP_STATUS
                                    ? null
                                    : (value as DocumentAdminStatus)
                            )
                        }
                        options={statusOptions}
                        searchPlaceholder="Tìm trạng thái…"
                        value={targetStatus ?? KEEP_STATUS}
                    />
                    {targetStatus && (
                        <div>
                            <label
                                className="mb-1.5 block text-label font-medium text-default"
                                htmlFor={statusReasonId}
                            >
                                Lý do thay đổi{' '}
                                <span className="font-normal text-faint">
                                    · người gửi sẽ thấy
                                </span>
                            </label>
                            <textarea
                                className="min-h-[60px] w-full rounded-lg border border-control bg-surface px-2.5 py-2 text-label text-default outline-none transition-[border-color,box-shadow] placeholder:text-faint focus:border-accent focus:ring-3 focus:ring-accent-soft"
                                id={statusReasonId}
                                maxLength={2000}
                                onChange={(event) =>
                                    setStatusReason(event.target.value)
                                }
                                placeholder="Bắt buộc khi đổi trạng thái"
                                value={statusReason}
                            />
                        </div>
                    )}
                </section>
            )}

            <div className="mt-auto flex flex-col gap-2 pt-1">
                {isPendingReview && approveDisabledReason && (
                    <p className="text-caption text-faint">
                        {approveDisabledReason}
                    </p>
                )}
                {!isPendingReview && hasEdits && editBlocker && (
                    <p className="text-caption text-faint">{editBlocker}</p>
                )}
                <div className="flex gap-2">
                    {isPendingReview ? (
                        <>
                            <Button
                                className="flex-1"
                                disabled={isBusy}
                                onClick={() => void review('REJECTED')}
                                variant="danger"
                            >
                                Từ chối
                            </Button>
                            <Button
                                className="flex-1"
                                disabled={isBusy || Boolean(approveDisabledReason)}
                                title={approveDisabledReason}
                                onClick={() => void review('APPROVED')}
                            >
                                Duyệt và công khai
                            </Button>
                        </>
                    ) : (
                        <>
                            {hasEdits && (
                                <Button
                                    disabled={isBusy}
                                    onClick={discardChanges}
                                    variant="secondary"
                                >
                                    Hủy thay đổi
                                </Button>
                            )}
                            <Button
                                className="flex-1"
                                disabled={Boolean(editBlocker) || isBusy}
                                onClick={() => void saveChanges()}
                                variant={
                                    targetStatus === 'REMOVED' ||
                                    targetStatus === 'REJECTED'
                                        ? 'danger'
                                        : undefined
                                }
                            >
                                {updateMutation.isPending
                                    ? 'Đang lưu…'
                                    : targetStatus
                                      ? `Lưu · ${DOCUMENT_STATUS_LABELS[targetStatus]}`
                                      : 'Lưu thay đổi'}
                            </Button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
