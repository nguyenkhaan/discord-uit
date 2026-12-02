import { Check, ChevronDown, LoaderCircle, Plus, Search } from 'lucide-react';
import { useId, useRef, useState } from 'react';

import { Input } from '@/components/common/Input';
import type { SelectOption } from '@/components/common/select.types';
import {
    filterSelectOptions,
    getDropdownStateAfterTriggerClick,
    getMultiSelectSummary,
    toggleSelectValue,
} from '@/components/common/select.utils';
import { useDismissibleDropdown } from '@/components/common/useDismissibleDropdown';
import { shouldOfferTaxonomyCreation } from '@/features/admin/admin-document-taxonomy.utils';
import { cn } from '@/lib/utils';

interface AdminTaxonomyMultiSelectProps {
    label: string;
    placeholder: string;
    searchPlaceholder: string;
    options: SelectOption[];
    value: string[];
    onChange: (values: string[]) => void;
    /** Nhãn của dòng tạo mới, ví dụ `Tạo collection "AI"`. */
    getCreateLabel: (name: string) => string;
    /** Trả về true khi đã tạo (hoặc chọn) thành công để xóa từ khóa tìm kiếm. */
    onCreate: (name: string) => Promise<boolean>;
    isCreating: boolean;
}

/**
 * Multi-select riêng cho trang phân loại tài liệu admin: giống MultiSelectBox
 * nhưng đề xuất tạo nhanh collection/tag khi từ khóa chưa tồn tại.
 */
export function AdminTaxonomyMultiSelect({
    label,
    placeholder,
    searchPlaceholder,
    options,
    value,
    onChange,
    getCreateLabel,
    onCreate,
    isCreating,
}: AdminTaxonomyMultiSelectProps) {
    const generatedId = useId().replaceAll(':', '');
    const controlId = `admin-taxonomy-select-${generatedId}`;
    const menuId = `${controlId}-menu`;
    const rootRef = useRef<HTMLDivElement>(null);
    const [isOpen, setIsOpen] = useState(false);
    const [query, setQuery] = useState('');
    const trimmedQuery = query.trim();
    const filteredOptions = filterSelectOptions(options, query);
    const canCreate = shouldOfferTaxonomyCreation(options, trimmedQuery);
    const summary = getMultiSelectSummary(
        options.filter((option) => value.includes(option.value)),
        placeholder
    );

    useDismissibleDropdown(rootRef, isOpen, () => setIsOpen(false));

    async function createFromQuery() {
        if (!canCreate || isCreating) return;
        if (await onCreate(trimmedQuery)) setQuery('');
    }

    return (
        <div className="relative min-w-0" ref={rootRef}>
            <label
                className="mb-2 block text-sm font-semibold text-heading"
                htmlFor={controlId}
            >
                {label}
            </label>
            <button
                aria-controls={menuId}
                aria-expanded={isOpen}
                aria-haspopup="listbox"
                className={cn(
                    'flex min-h-12 w-full items-center justify-between gap-3 rounded-xl border border-line bg-transparent px-3.5 text-left text-sm transition-[border-color,box-shadow] hover:border-line-brand-hover focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-focus',
                    isOpen && 'border-brand shadow-focus',
                    value.length === 0 && 'text-muted'
                )}
                id={controlId}
                onClick={() =>
                    setIsOpen(getDropdownStateAfterTriggerClick(isOpen))
                }
                onKeyDown={(event) => {
                    if (event.key === 'Escape' && isOpen) {
                        event.preventDefault();
                        setIsOpen(false);
                    }
                }}
                type="button"
            >
                <span className="min-w-0 truncate">{summary}</span>
                <ChevronDown
                    aria-hidden="true"
                    className={cn(
                        'size-4 shrink-0 text-muted transition-transform',
                        isOpen && 'rotate-180'
                    )}
                />
            </button>

            {isOpen && (
                <div className="absolute left-0 right-0 top-[calc(100%+0.5rem)] z-40 overflow-hidden rounded-xl border border-line bg-surface shadow-card">
                    <div className="border-b border-line-subtle p-2">
                        <Input
                            aria-controls={menuId}
                            aria-label={searchPlaceholder}
                            autoComplete="off"
                            autoFocus
                            className="h-10 text-sm"
                            onChange={(event) => setQuery(event.target.value)}
                            onKeyDown={(event) => {
                                if (event.key === 'Escape') {
                                    event.preventDefault();
                                    setIsOpen(false);
                                } else if (
                                    event.key === 'Enter' &&
                                    canCreate &&
                                    filteredOptions.length === 0
                                ) {
                                    event.preventDefault();
                                    void createFromQuery();
                                }
                            }}
                            placeholder={searchPlaceholder}
                            startIcon={<Search className="size-4" />}
                            type="search"
                            value={query}
                        />
                    </div>
                    <div
                        aria-label={`${label} options`}
                        aria-multiselectable
                        className="max-h-64 overflow-y-auto p-1"
                        id={menuId}
                        role="listbox"
                    >
                        {canCreate && (
                            <button
                                className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-semibold text-brand transition-colors hover:bg-brand-subtle focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-focus disabled:cursor-wait disabled:opacity-60"
                                disabled={isCreating}
                                onClick={() => void createFromQuery()}
                                type="button"
                            >
                                {isCreating ? (
                                    <LoaderCircle
                                        aria-hidden="true"
                                        className="size-4 shrink-0 animate-spin motion-reduce:animate-none"
                                    />
                                ) : (
                                    <Plus
                                        aria-hidden="true"
                                        className="size-4 shrink-0"
                                    />
                                )}
                                <span className="min-w-0 truncate">
                                    {getCreateLabel(trimmedQuery)}
                                </span>
                            </button>
                        )}
                        {filteredOptions.length === 0 && !canCreate && (
                            <p className="px-3 py-6 text-center text-sm text-muted">
                                Không tìm thấy lựa chọn.
                            </p>
                        )}
                        {filteredOptions.map((option) => {
                            const selected = value.includes(option.value);
                            return (
                                <button
                                    aria-selected={selected}
                                    className={cn(
                                        'flex min-h-11 w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-focus',
                                        selected
                                            ? 'bg-brand-subtle text-brand'
                                            : 'text-foreground hover:bg-surface-subtle'
                                    )}
                                    key={option.value}
                                    onClick={() =>
                                        onChange(
                                            toggleSelectValue(
                                                value,
                                                option.value,
                                                option.disabled
                                            )
                                        )
                                    }
                                    role="option"
                                    type="button"
                                >
                                    <span
                                        className={cn(
                                            'grid size-4 shrink-0 place-items-center rounded border',
                                            selected
                                                ? 'border-brand bg-brand text-on-brand'
                                                : 'border-line'
                                        )}
                                    >
                                        {selected && (
                                            <Check
                                                aria-hidden="true"
                                                className="size-3"
                                            />
                                        )}
                                    </span>
                                    <span className="min-w-0 flex-1">
                                        <span className="block truncate font-medium">
                                            {option.label}
                                        </span>
                                        {option.description && (
                                            <span className="mt-0.5 block truncate text-xs text-muted">
                                                {option.description}
                                            </span>
                                        )}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}
