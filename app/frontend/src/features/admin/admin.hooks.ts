import { useState } from 'react';

const EMPTY_SELECTION = new Set<string>();

/** Quản lý các dòng đang được chọn trong bảng admin (giữ lựa chọn khi chuyển trang, tự xoá khi đổi bộ lọc) */
export function useRowSelection(pageIds: string[], scopeKey = '') {
    const [selection, setSelection] = useState<{
        key: string;
        ids: Set<string>;
    }>(() => ({ key: scopeKey, ids: new Set() }));

    const selectedIds =
        selection.key === scopeKey ? selection.ids : EMPTY_SELECTION;

    const isAllPageSelected =
        pageIds.length > 0 && pageIds.every((id) => selectedIds.has(id));
    const isSomePageSelected =
        !isAllPageSelected && pageIds.some((id) => selectedIds.has(id));

    function toggle(id: string) {
        setSelection((previous) => {
            const base =
                previous.key === scopeKey ? previous.ids : EMPTY_SELECTION;
            const next = new Set(base);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return { key: scopeKey, ids: next };
        });
    }

    function togglePage() {
        setSelection((previous) => {
            const base =
                previous.key === scopeKey ? previous.ids : EMPTY_SELECTION;
            const next = new Set(base);
            pageIds.forEach((id) =>
                isAllPageSelected ? next.delete(id) : next.add(id)
            );
            return { key: scopeKey, ids: next };
        });
    }

    function clear() {
        setSelection({ key: scopeKey, ids: new Set() });
    }

    return {
        selectedIds,
        isAllPageSelected,
        isSomePageSelected,
        toggle,
        togglePage,
        clear,
    };
}
