import {
    Check,
    ChevronDown,
    LoaderCircle,
    Plus,
    Search,
    X,
} from 'lucide-react';
import { useId, useRef, useState } from 'react';

import { Chip } from '@/components/common/Chip';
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
    /** Hiện lựa chọn thành chip có nút gỡ (ô Tags của M06) thay vì một dòng tóm tắt. */
    showChips?: boolean;
    disabled?: boolean;
}

const TRIGGER_SHELL =
    'flex w-full items-center gap-2 rounded-lg border border-control bg-surface px-2.5 text-left text-label text-default transition-[border-color,box-shadow] focus-within:border-accent focus-within:ring-3 focus-within:ring-accent-soft';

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
    showChips = false,
    disabled = false,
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
    const selectedOptions = options.filter((option) =>
        value.includes(option.value)
    );
    const summary = getMultiSelectSummary(selectedOptions, placeholder);

    useDismissibleDropdown(rootRef, isOpen, () => setIsOpen(false));

    async function createFromQuery() {
        if (!canCreate || isCreating) return;
        if (await onCreate(trimmedQuery)) setQuery('');
    }

    const triggerProps = {
        'aria-controls': menuId,
        'aria-expanded': isOpen,
        'aria-haspopup': 'listbox' as const,
        disabled,
        id: controlId,
        onClick: () => setIsOpen(getDropdownStateAfterTriggerClick(isOpen)),
        onKeyDown: (event: { key: string; preventDefault: () => void }) => {
            if (event.key === 'Escape' && isOpen) {
                event.preventDefault();
                setIsOpen(false);
            }
        },
        type: 'button' as const,
    };

    return (
        <div className="relative min-w-0" ref={rootRef}>
            <label
                className="mb-1.5 block text-label font-medium text-default"
                htmlFor={controlId}
            >
                {label}
            </label>

            {showChips ? (
                <div
                    className={cn(
                        TRIGGER_SHELL,
                        'min-h-9 flex-wrap gap-1.5 py-1.5',
                        disabled && 'opacity-50'
                    )}
                >
                    {selectedOptions.map((option) => (
                        <Chip key={option.value} className="max-w-full">
                            <span className="min-w-0 truncate">
                                {option.label}
                            </span>
                            <button
                                className="-mr-1 inline-flex size-4 shrink-0 items-center justify-center rounded-full text-faint transition-colors hover:text-strong focus-visible:outline-2 focus-visible:outline-accent"
                                disabled={disabled}
                                onClick={() =>
                                    onChange(
                                        value.filter(
                                            (item) => item !== option.value
                                        )
                                    )
                                }
                                type="button"
                            >
                                <X
                                    aria-hidden="true"
                                    size={12}
                                    strokeWidth={1.8}
                                />
                                <span className="sr-only">
                                    Bỏ {option.label}
                                </span>
                            </button>
                        </Chip>
                    ))}
                    <button
                        {...triggerProps}
                        className="min-w-24 flex-1 py-0.5 text-left text-faint outline-none"
                    >
                        {placeholder}
                    </button>
                </div>
            ) : (
                <button
                    {...triggerProps}
                    className={cn(
                        TRIGGER_SHELL,
                        'h-9 justify-between',
                        value.length === 0 && 'text-faint',
                        disabled && 'opacity-50'
                    )}
                >
                    <span className="min-w-0 truncate">{summary}</span>
                    <ChevronDown
                        aria-hidden="true"
                        className={cn(
                            'shrink-0 text-faint transition-transform',
                            isOpen && 'rotate-180'
                        )}
                        size={14}
                        strokeWidth={1.6}
                    />
                </button>
            )}

            {isOpen && (
                <div className="absolute inset-x-0 top-[calc(100%+0.25rem)] z-40 overflow-hidden rounded-lg border border-line bg-surface shadow-e2">
                    <div className="border-b border-rule p-2">
                        <Input
                            aria-controls={menuId}
                            aria-label={searchPlaceholder}
                            autoComplete="off"
                            autoFocus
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
                            startIcon={<Search size={14} strokeWidth={1.6} />}
                            type="search"
                            value={query}
                        />
                    </div>
                    <div
                        aria-label={`Lựa chọn ${label}`}
                        aria-multiselectable
                        className="max-h-64 overflow-y-auto p-1"
                        id={menuId}
                        role="listbox"
                    >
                        {canCreate && (
                            <button
                                className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-left text-label font-medium text-accent-ink transition-colors hover:bg-hovered focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-wait disabled:opacity-60"
                                disabled={isCreating}
                                onClick={() => void createFromQuery()}
                                type="button"
                            >
                                {isCreating ? (
                                    <LoaderCircle
                                        aria-hidden="true"
                                        className="shrink-0 animate-spin motion-reduce:animate-none"
                                        size={14}
                                        strokeWidth={1.6}
                                    />
                                ) : (
                                    <Plus
                                        aria-hidden="true"
                                        className="shrink-0"
                                        size={14}
                                        strokeWidth={1.6}
                                    />
                                )}
                                <span className="min-w-0 truncate">
                                    {getCreateLabel(trimmedQuery)}
                                </span>
                            </button>
                        )}
                        {filteredOptions.length === 0 && !canCreate && (
                            <p className="px-2.5 py-5 text-center text-label text-muted">
                                Không tìm thấy lựa chọn.
                            </p>
                        )}
                        {filteredOptions.map((option) => {
                            const selected = value.includes(option.value);
                            return (
                                <button
                                    aria-selected={selected}
                                    className={cn(
                                        'flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-label transition-colors focus-visible:outline-2 focus-visible:outline-accent',
                                        selected
                                            ? 'bg-accent-soft text-accent-ink'
                                            : 'text-default hover:bg-hovered'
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
                                                ? 'border-accent bg-accent text-on-accent'
                                                : 'border-control'
                                        )}
                                    >
                                        {selected && (
                                            <Check
                                                aria-hidden="true"
                                                size={12}
                                                strokeWidth={2.4}
                                            />
                                        )}
                                    </span>
                                    <span className="min-w-0 flex-1">
                                        <span className="block truncate font-medium">
                                            {option.label}
                                        </span>
                                        {option.description && (
                                            <span className="mt-0.5 block truncate text-caption text-faint">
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
