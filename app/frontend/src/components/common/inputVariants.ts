import { cva } from 'class-variance-authority';

export const inputVariants = cva(
    'block w-full rounded-lg border bg-surface text-default outline-none transition-[border-color,box-shadow] placeholder:text-faint disabled:cursor-not-allowed disabled:opacity-50 focus:border-accent focus:ring-3 focus:ring-accent-soft',
    {
        variants: {
            status: { default: 'border-control', error: 'border-neg' },
            size: {
                md: 'h-9 text-label',
                lg: 'h-11 rounded-xl text-body shadow-e1',
            },
            hasStartIcon: { true: 'pl-[34px]', false: 'pl-2.5' },
            hasEndAdornment: { true: 'pr-[34px]', false: 'pr-2.5' },
        },
        compoundVariants: [
            { size: 'lg', hasStartIcon: true, className: 'pl-[38px]' },
            { size: 'lg', hasStartIcon: false, className: 'pl-3.5' },
            { size: 'lg', hasEndAdornment: true, className: 'pr-[38px]' },
            { size: 'lg', hasEndAdornment: false, className: 'pr-3.5' },
        ],
        defaultVariants: {
            status: 'default',
            size: 'md',
            hasStartIcon: false,
            hasEndAdornment: false,
        },
    }
);
