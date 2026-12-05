import { SelectBox } from '@/components/common/SelectBox';
import type { AdminSelectOption } from '@/features/admin/admin.type';

export function AdminFilterSelect<T extends string>({
    label,
    value,
    options,
    onChange,
}: {
    label: string;
    value: T;
    options: readonly AdminSelectOption<T>[];
    onChange: (value: T) => void;
}) {
    return (
        <SelectBox
            aria-label={label}
            className="min-w-36"
            value={value}
            options={options.map((option) => ({
                value: option.value,
                label: `${label}: ${option.label}`,
            }))}
            onChange={(next) => {
                const option = options.find((item) => item.value === next);
                if (option) onChange(option.value);
            }}
        />
    );
}
