import { Plus, RotateCcw } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

import { Button } from '@/components/common/Button';
import { Card } from '@/components/common/Card';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { Notice } from '@/components/common/Notice';
import { Skeleton } from '@/components/common/Skeleton';
import { AdminCollectionsCard } from '@/features/admin/components/AdminCollectionsCard';
import { AdminPageHeader } from '@/features/admin/components/AdminPageHeader';
import { AdminTagsCard } from '@/features/admin/components/AdminTagsCard';
import { AdminTaxonomyFormModal } from '@/features/admin/components/AdminTaxonomyFormModal';
import {
    useAdminCollectionsQuery,
    useAdminTagsQuery,
    useAllAdminTagsQuery,
    useCreateCollectionMutation,
    useCreateTagMutation,
    useDeleteCollectionMutation,
    useDeleteTagMutation,
    useUpdateCollectionMutation,
    useUpdateTagMutation,
} from '@/features/taxonomy/taxonomy.hooks';
import type {
    TaxonomyCollection,
    TaxonomyFormValues,
    TaxonomyItem,
    TaxonomyKind,
} from '@/features/taxonomy/taxonomy.type';
import { getTaxonomyErrorMessage } from '@/features/taxonomy/taxonomy.utils';
import { showToast } from '@/lib/toast';
import { cn } from '@/lib/utils';

function isCollection(item: TaxonomyItem): item is TaxonomyCollection {
    return 'keywords' in item;
}

/** Khung chờ giữ đúng bố cục hai bảng của M07. */
function AdminTaxonomySkeleton() {
    return (
        <div
            aria-label="Đang tải collections và tags"
            role="status"
            className="flex flex-col gap-6 xl:flex-row xl:items-start"
        >
            {['flex-1', 'xl:w-[460px] xl:shrink-0'].map((width) => (
                <Card
                    key={width}
                    padding="none"
                    className={cn('flex flex-col gap-3 p-4', width)}
                >
                    <Skeleton className="h-5 w-28" />
                    {[0, 1, 2, 3, 4].map((row) => (
                        <Skeleton key={row} className="h-9 w-full" />
                    ))}
                </Card>
            ))}
        </div>
    );
}

export default function AdminDocumentsPage() {
    const [collectionPage, setCollectionPage] = useState(0);
    const [tagPage, setTagPage] = useState(0);
    const [collectionSearch, setCollectionSearch] = useState('');
    const [collectionQuery, setCollectionQuery] = useState('');
    useEffect(() => {
        const timer = window.setTimeout(() => {
            setCollectionPage(0);
            setCollectionQuery(collectionSearch.trim());
        }, 300);
        return () => window.clearTimeout(timer);
    }, [collectionSearch]);
    const [tagSearch, setTagSearch] = useState('');
    const [tagQuery, setTagQuery] = useState('');
    useEffect(() => {
        const timer = window.setTimeout(() => { setTagPage(0); setTagQuery(tagSearch.trim()); }, 300);
        return () => window.clearTimeout(timer);
    }, [tagSearch]);
    const collectionsQuery = useAdminCollectionsQuery({
        page: collectionPage,
        size: 20,
        query: collectionQuery,
    });
    const tagsQuery = useAdminTagsQuery({ page: tagPage, size: 20, query: tagQuery });
    const allTagsQuery = useAllAdminTagsQuery();
    const createCollectionMutation = useCreateCollectionMutation();
    const updateCollectionMutation = useUpdateCollectionMutation();
    const deleteCollectionMutation = useDeleteCollectionMutation();
    const createTagMutation = useCreateTagMutation();
    const updateTagMutation = useUpdateTagMutation();
    const deleteTagMutation = useDeleteTagMutation();
    const collections = useMemo(
        () => collectionsQuery.data?.items ?? [],
        [collectionsQuery.data?.items]
    );
    const tags = useMemo(
        () => tagsQuery.data?.items ?? [],
        [tagsQuery.data?.items]
    );
    const [modalKind, setModalKind] = useState<TaxonomyKind>('collection');
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingItem, setEditingItem] = useState<TaxonomyItem | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<TaxonomyItem | null>(null);
    const [deleteError, setDeleteError] = useState<string>();

    const isLoading = collectionsQuery.isLoading || tagsQuery.isLoading;
    const hasLoadError = collectionsQuery.isError || tagsQuery.isError;

    function openCreate(kind: TaxonomyKind) {
        setModalKind(kind);
        setEditingItem(null);
        setIsFormOpen(true);
    }

    function openEdit(item: TaxonomyItem) {
        setModalKind(isCollection(item) ? 'collection' : 'tag');
        setEditingItem(item);
        setIsFormOpen(true);
    }

    function closeForm() {
        setIsFormOpen(false);
        setEditingItem(null);
    }

    async function saveTaxonomy(
        values: TaxonomyFormValues
    ): Promise<string | undefined> {
        try {
            if (modalKind === 'collection') {
                if (editingItem && isCollection(editingItem)) {
                    await updateCollectionMutation.mutateAsync({
                        id: editingItem.id,
                        values,
                    });
                } else {
                    await createCollectionMutation.mutateAsync(values);
                }
            } else if (editingItem && !isCollection(editingItem)) {
                await updateTagMutation.mutateAsync({
                    id: editingItem.id,
                    values,
                });
            } else {
                await createTagMutation.mutateAsync(values);
            }
        } catch (error) {
            return getTaxonomyErrorMessage(
                error,
                'Không thể lưu taxonomy. Vui lòng thử lại.'
            );
        }

        showToast(
            `${modalKind === 'collection' ? 'Collection' : 'Tag'} đã được lưu.`
        );
        closeForm();
        return undefined;
    }

    function requestDelete(item: TaxonomyItem) {
        setDeleteError(undefined);
        setDeleteTarget(item);
    }

    async function confirmDelete() {
        if (!deleteTarget) return;
        const isReferenced =
            deleteTarget.documentCount > 0 ||
            deleteTarget.classificationCount > 0;
        if (isReferenced || deleteError) {
            setDeleteTarget(null);
            setDeleteError(undefined);
            return;
        }

        try {
            if (isCollection(deleteTarget)) {
                await deleteCollectionMutation.mutateAsync(deleteTarget.id);
            } else {
                await deleteTagMutation.mutateAsync(deleteTarget.id);
            }
        } catch (error) {
            setDeleteError(
                getTaxonomyErrorMessage(
                    error,
                    `Không thể xóa ${isCollection(deleteTarget) ? 'collection' : 'tag'}.`
                )
            );
            return;
        }
        showToast(
            `${isCollection(deleteTarget) ? 'Collection' : 'Tag'} đã được xóa.`
        );
        setDeleteTarget(null);
    }

    function retryLoad() {
        void Promise.all([collectionsQuery.refetch(), tagsQuery.refetch()]);
    }

    const deleteIsBlocked =
        deleteTarget !== null &&
        (deleteTarget.documentCount > 0 ||
            deleteTarget.classificationCount > 0 ||
            Boolean(deleteError));
    const deleteLabel = deleteTarget
        ? isCollection(deleteTarget)
            ? 'collection'
            : 'tag'
        : 'taxonomy';

    return (
        <>
            <div className="flex flex-col xl:h-[calc(100dvh-6.5rem)]">
                <AdminPageHeader
                    title="Collections & tags"
                    description="Quản lý phân loại dùng cho tài liệu và gợi ý AI."
                    action={
                        <div className="flex gap-2">
                            <Button
                                variant="secondary"
                                onClick={() => openCreate('tag')}
                            >
                                <Plus
                                    size={16}
                                    strokeWidth={1.6}
                                    aria-hidden="true"
                                />
                                Thêm tag
                            </Button>
                            <Button onClick={() => openCreate('collection')}>
                                <Plus
                                    size={16}
                                    strokeWidth={1.6}
                                    aria-hidden="true"
                                />
                                Thêm collection
                            </Button>
                        </div>
                    }
                />

                {isLoading ? (
                    <AdminTaxonomySkeleton />
                ) : hasLoadError ? (
                    <Notice tone="neg" className="items-center justify-between">
                        <span>Không tải được collections và tags.</span>
                        <Button
                            onClick={retryLoad}
                            size="sm"
                            variant="secondary"
                        >
                            <RotateCcw
                                size={14}
                                strokeWidth={1.6}
                                aria-hidden="true"
                            />
                            Thử lại
                        </Button>
                    </Notice>
                ) : (
                    <div className="flex min-h-0 flex-1 flex-col gap-6 xl:flex-row xl:items-start">
                        <AdminCollectionsCard
                            collections={collections}
                            tags={allTagsQuery.data ?? []}
                            query={collectionSearch}
                            onQueryChange={setCollectionSearch}
                            page={collectionPage}
                            totalElements={collectionsQuery.data?.totalElements ?? 0}
                            totalPages={collectionsQuery.data?.totalPages ?? 0}
                            onPageChange={setCollectionPage}
                            onEdit={openEdit}
                            onDelete={requestDelete}
                        />
                        <AdminTagsCard
                            tags={tags}
                            query={tagSearch}
                            onQueryChange={setTagSearch}
                            page={tagPage}
                            totalElements={tagsQuery.data?.totalElements ?? 0}
                            totalPages={tagsQuery.data?.totalPages ?? 0}
                            onPageChange={setTagPage}
                            onEdit={openEdit}
                            onDelete={requestDelete}
                        />
                    </div>
                )}
            </div>

            <AdminTaxonomyFormModal
                isOpen={isFormOpen}
                item={editingItem}
                kind={modalKind}
                key={`${modalKind}-${editingItem?.id ?? 'new'}-${isFormOpen ? 'open' : 'closed'}`}
                onClose={closeForm}
                onSave={saveTaxonomy}
            />

            <ConfirmDialog
                confirmLabel={
                    deleteIsBlocked ? 'Đã hiểu' : `Xóa ${deleteLabel}`
                }
                description={
                    deleteIsBlocked
                        ? (deleteError ??
                          `Không thể xóa ${deleteLabel} "${deleteTarget?.name}" vì đang được document hoặc AI classification sử dụng.`)
                        : `Bạn chắc chắn muốn xóa ${deleteLabel} "${deleteTarget?.name}"? Thao tác này không thể hoàn tác.`
                }
                isOpen={deleteTarget !== null}
                isPending={
                    deleteCollectionMutation.isPending ||
                    deleteTagMutation.isPending
                }
                onClose={() => setDeleteTarget(null)}
                onConfirm={confirmDelete}
                title={
                    deleteIsBlocked
                        ? 'Không thể xóa taxonomy'
                        : `Xóa ${deleteLabel}?`
                }
                tone={deleteIsBlocked ? 'primary' : 'danger'}
            />
        </>
    );
}
