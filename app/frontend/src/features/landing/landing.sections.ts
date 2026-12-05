/** Các section của landing theo thứ tự trên trang; `id` là anchor của từng section. */
export const LANDING_SECTIONS = [
    { id: 'tinh-nang', label: 'Tính năng' },
    { id: 'thu-vien', label: 'Thư viện' },
    { id: 'dien-dan', label: 'Diễn đàn' },
    { id: 'server', label: 'Server' },
    { id: 'hoi-dap', label: 'Hỏi đáp' },
] as const;

export const LANDING_SECTION_IDS = LANDING_SECTIONS.map(
    (section) => section.id
);
