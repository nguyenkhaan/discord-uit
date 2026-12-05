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
            hasStartIcon: { true: 'pl-9', false: 'pl-2.5' },
            hasEndAdornment: { true: 'pr-9', false: 'pr-2.5' },
        },
        defaultVariants: {
            status: 'default',
            size: 'md',
            hasStartIcon: false,
            hasEndAdornment: false,
        },
    }
);
