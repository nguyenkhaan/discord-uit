import { FileText, Link2, MessageCircle, Video } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LandingIllustration } from '@/features/landing/components/LandingIllustration';
const features = [
    {
        id: 'thu-vien',
        eyebrow: 'Thư viện tài liệu',
        title: 'Đề thi, slide và lời giải, đã được kiểm duyệt',
        paragraphs: [
            'Sinh viên tải tài liệu lên, hệ thống kiểm tra tự động và gợi ý phân loại, sau đó quản trị viên duyệt trước khi công khai. Tìm theo tiêu đề, tag, bộ sưu tập hoặc cả nội dung bên trong tệp.',
            'Mỗi tài liệu có bản xem trước để bạn biết mình sắp tải gì, và có thể chia sẻ thẳng vào server của nhóm.',
        ],
    },
    {
        id: 'dien-dan',
        eyebrow: 'Diễn đàn',
        title: 'Hỏi điều bạn ngại hỏi trên lớp',
        paragraphs: [
            'Đăng câu hỏi, chia sẻ kinh nghiệm qua môn hay tìm thành viên cho đồ án. Gắn tối đa 5 chủ đề để đúng người thấy bài của bạn.',
            'Có thể đăng ẩn danh với một biệt danh riêng cho từng bài. Mọi bài viết được duyệt trước khi hiển thị, giúp diễn đàn sạch spam.',
        ],
    },
    {
        id: 'server',
        eyebrow: 'Server nhóm',
        title: 'Phòng học riêng cho nhóm của bạn',
        paragraphs: [
            'Mỗi nhóm đồ án, lớp hay CLB có một server riêng tư. Chỉ người được mời mới vào được, không ai tìm thấy server của bạn từ bên ngoài.',
        ],
    },
] as const;
export function LandingFeatureSection({ index }: { index: 0 | 1 | 2 }) {
    const f = features[index];
    return (
        <section
            id={f.id}
            className="relative mx-auto grid min-h-[620px] max-w-[1440px] items-center gap-10 px-5 py-20 lg:grid-cols-2 lg:gap-[90px] xl:px-12"
        >
            <div className={index === 1 ? 'lg:order-2' : ''}>
                <LandingIllustration
                    index={index === 0 ? 1 : index === 1 ? 2 : 3}
                />
            </div>
            <div className="flex max-w-[520px] flex-col gap-5">
                <span className="text-caption font-bold tracking-[.16em] text-[var(--l-eyebrow)] uppercase">
                    {f.eyebrow}
                </span>
                <h2 className="text-[clamp(2rem,4vw,42px)] leading-[1.12] font-extrabold tracking-[-.025em] text-[var(--l-text)]">
                    {f.title}
                </h2>
                <i className="h-[3px] w-14 rounded bg-[#F2626B]" />
                {f.paragraphs.map((p) => (
                    <p
                        key={p}
                        className="text-base leading-[1.7] text-[var(--l-muted)]"
                    >
                        {p}
                    </p>
                ))}
                {index === 2 && (
                    <div className="space-y-3">
                        {[
                            [
                                MessageCircle,
                                'Chat theo thời gian thực',
                                'Trả lời, reaction, gửi ảnh và tài liệu từ thư viện.',
                            ],
                            [
                                Video,
                                'Gọi video và chia sẻ màn hình',
                                'Bắt đầu cuộc gọi ngay trong server, ai cũng tham gia được.',
                            ],
                            [
                                Link2,
                                'Mời bằng link có hạn dùng',
                                'Đặt số lượt và thời hạn, thu hồi bất cứ lúc nào.',
                            ],
                        ].map(([Icon, title, desc]) => {
                            const I = Icon as typeof FileText;
                            return (
                                <div
                                    key={String(title)}
                                    className="flex gap-3.5"
                                >
                                    <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-[var(--l-line)] bg-[var(--l-surface)] text-[var(--l-eyebrow)]">
                                        <I size={18} />
                                    </span>
                                    <div>
                                        <p className="font-semibold text-[var(--l-text)]">
                                            {String(title)}
                                        </p>
                                        <p className="text-sm text-[var(--l-muted)]">
                                            {String(desc)}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
                <Link
                    to={
                        index === 0
                            ? '/documents'
                            : index === 1
                              ? '/forum/new'
                              : '/servers'
                    }
                    className="mt-2 w-fit rounded-full bg-accent px-4 py-2.5 text-body font-semibold text-on-accent hover:bg-accent-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                    {index === 0
                        ? 'Khám phá thư viện'
                        : index === 1
                          ? 'Viết bài đầu tiên'
                          : 'Tạo server cho nhóm'}
                </Link>
            </div>
        </section>
    );
}
