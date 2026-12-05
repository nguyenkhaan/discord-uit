import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

const merge = extendTailwindMerge({
    extend: {
        classGroups: {
            'font-size': [
                {
                    text: [
                        'caption',
                        'label',
                        'body',
                        'section',
                        'title',
                        'body-sm',
                        'body-lg',
                        'display',
                    ],
                },
            ],
        },
    },
});

export function cn(...classValues: ClassValue[]) {
    return merge(clsx(classValues));
}
