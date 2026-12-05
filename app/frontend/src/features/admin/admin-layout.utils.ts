/**
 * Trang admin chiếm trọn bề ngang (không giới hạn 1440px, không padding):
 * màn báo cáo vi phạm và màn duyệt tài liệu — cả hai là bố cục hai cột toàn màn.
 */
export function isFullWidthAdminPath(pathname: string): boolean {
    if (pathname === '/admin/reports') return true;
    const match = /^\/admin\/documents\/([^/]+)\/?$/.exec(pathname);
    return match !== null && match[1] !== 'list';
}
