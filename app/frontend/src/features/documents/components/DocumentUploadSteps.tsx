import { Check } from 'lucide-react';
import { Fragment } from 'react';

import { Card } from '@/components/common/Card';
import { cn } from '@/lib/utils';

const STEPS = [
    'Chọn tệp',
    'Thông tin',
    'Kiểm tra tự động',
    'Quản trị viên duyệt',
] as const;

/**
 * Thanh tiến trình gửi tài liệu (U05). `currentStep` tính từ 1; các bước trước
 * đó hiện dấu tích, đoạn nối của bước đã qua tô màu accent.
 */
export function DocumentUploadSteps({ currentStep }: { currentStep: number }) {
    return (
        <Card padding="none" className="flex items-center px-4 py-4 sm:px-6">
            <ol className="flex w-full items-center">
                {STEPS.map((step, index) => {
                    const number = index + 1;
                    const done = number < currentStep;
                    const reached = number <= currentStep;
                    return (
                        <Fragment key={step}>
                            {index > 0 && (
                                <li
                                    aria-hidden="true"
                                    className={cn(
                                        'mx-2 h-0.5 min-w-3 flex-1 sm:mx-3',
                                        reached ? 'bg-accent' : 'bg-line'
                                    )}
                                />
                            )}
                            <li
                                aria-current={
                                    number === currentStep ? 'step' : undefined
                                }
                                className="flex shrink-0 items-center gap-2"
                            >
                                <span
                                    className={cn(
                                        'flex size-7 items-center justify-center rounded-full text-label font-bold',
                                        reached
                                            ? 'bg-accent text-white'
                                            : 'bg-raised text-muted'
                                    )}
                                >
                                    {done ? (
                                        <Check
                                            size={16}
                                            strokeWidth={1.6}
                                            aria-label="Đã xong"
                                        />
                                    ) : (
                                        number
                                    )}
                                </span>
                                <span
                                    className={cn(
                                        'hidden text-caption font-semibold sm:inline',
                                        reached ? 'text-strong' : 'text-faint'
                                    )}
                                >
                                    {step}
                                </span>
                            </li>
                        </Fragment>
                    );
                })}
            </ol>
        </Card>
    );
}
