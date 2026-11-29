import axios from 'axios';

export function getTaxonomyErrorMessage(error: unknown, fallback: string): string {
    if (axios.isAxiosError(error)) {
        const message = error.response?.data;
        if (
            typeof message === 'object' &&
            message !== null &&
            'message' in message &&
            typeof message.message === 'string' &&
            message.message.trim()
        ) {
            return message.message;
        }
    }
    return fallback;
}

/** Chuyển tên tiếng Việt thành slug hợp lệ với backend (`[a-z0-9]+(-[a-z0-9]+)*`). */
export function slugify(value: string): string {
    return value
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'D')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}
