import { Checkbox } from '@/components/common/Checkbox';
export function AdminSelectAllCheckbox({
    checked,
    indeterminate,
    onChange,
}: {
    checked: boolean;
    indeterminate: boolean;
    onChange: () => void;
}) {
    return (
        <Checkbox
            label="Chọn tất cả trên trang này"
            checked={indeterminate ? 'indeterminate' : checked}
            onCheckedChange={onChange}
        />
    );
}
