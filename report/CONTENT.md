# Mục lục Báo cáo Đồ án SE347: UIT Connect

Tài liệu này mô tả cấu trúc mục lục chi tiết (**6 chương**) cho báo cáo đồ án môn **SE347 -- Công nghệ Web và ứng dụng**, được xây dựng dựa trên khảo sát trực tiếp tài liệu đặc tả (`docs/`) và mã nguồn thực tế (`app/frontend`, `app/backend`, `app/realtime-gateway`, `app/ai`, `docker-compose.yaml`, `.github/workflows/`).

---

## 1. Cây mục lục tổng quan

```text
Báo cáo Đồ án môn SE347: UIT Connect
├── Phần đầu (sections/front/)
│   ├── Trang bìa (cover.tex)
│   ├── Lời cảm ơn (thanks.tex)
│   ├── Mục lục
│   ├── Danh sách hình vẽ
│   ├── Danh sách bảng
│   ├── Danh sách từ viết tắt (abbreviations.tex)
│   └── Tóm tắt đồ án (summary.tex)
│
├── Chương 1. Tổng quan đề tài (sections/chapters/01-overview.tex)
│   ├── 1.1 Bối cảnh và đặt vấn đề
│   ├── 1.2 Mục tiêu đề tài và giới thiệu sản phẩm UIT Connect
│   ├── 1.3 Đối tượng người dùng và phạm vi đề tài
│   │   ├── 1.3.1 Trong phạm vi thực hiện
│   │   └── 1.3.2 Ngoài phạm vi thực hiện
│   └── 1.4 Tổ chức nhóm, phân công công việc và kế hoạch thực hiện
│
├── Chương 2. Cơ sở lý thuyết và công nghệ sử dụng (sections/chapters/02-technology-stack.tex)
│   ├── 2.1 Kiến trúc ứng dụng Web hiện đại
│   │   ├── 2.1.1 Single Page Application (SPA) và RESTful API
│   │   └── 2.1.2 Giao tiếp thời gian thực (WebSocket / Socket.IO) và WebRTC
│   ├── 2.2 Công nghệ Frontend (React 19, TypeScript, Vite, Tailwind CSS, TanStack Query, TipTap, PDF.js)
│   ├── 2.3 Công nghệ Backend và Bảo mật (Java 17, Spring Boot 4, Spring Security, JPA, JWT RS256/JWKS)
│   ├── 2.4 Công nghệ Realtime và Truyền thông đa phương tiện (Bun, Express, Socket.IO, LiveKit)
│   ├── 2.5 Cơ sở dữ liệu, Lưu trữ đối tượng và Hàng đợi sự kiện (PostgreSQL, Upstash Redis, MinIO, Apache Kafka)
│   └── 2.6 Công nghệ AI và Nhận diện quang học OCR (Python 3.12, FastAPI, PyMuPDF, RapidOCR, LLM API)
│
├── Chương 3. Thiết kế hệ thống (sections/chapters/03-system-design.tex)
│   ├── 3.1 Kiến trúc tổng thể hệ thống
│   │   ├── 3.1.1 Kiến trúc 5 lớp logic và mô hình triển khai đa thành phần
│   │   ├── 3.1.2 Mô hình Modular Monolith của Backend (15 module nghiệp vụ)
│   │   └── 3.1.3 Ranh giới tin cậy (Trust Boundaries) giữa các thành phần
│   ├── 3.2 Thiết kế Cơ sở dữ liệu
│   │   ├── 3.2.1 Sơ đồ quan hệ thực thể (ERD) tổng quát
│   │   ├── 3.2.2 Chi tiết các nhóm bảng nghiệp vụ (37 bảng dữ liệu)
│   │   └── 3.2.3 Ràng buộc toàn vẹn, chỉ mục và quản lý Migration
│   ├── 3.3 Thiết kế Bảo mật và Quyền riêng tư
│   │   ├── 3.3.1 Xác thực JWT RS256/JWKS, Refresh Token Rotation và thu hồi JTI (Redis)
│   │   ├── 3.3.2 Phân quyền RBAC, ServerAccessGuard và giới hạn tần suất (Rate Limiting)
│   │   └── 3.3.3 Cơ chế bí danh ẩn danh theo bài viết và kiểm soát Audit Log
│   └── 3.4 Thiết kế giao diện người dùng (UI/UX)
│       ├── 3.4.1 Sơ đồ điều hướng (User Space và Admin Dashboard)
│       └── 3.4.2 Hệ thống thiết kế (Design System, Responsive, Light/Dark Theme)
│
├── Chương 4. Hiện thực hệ thống Web cốt lõi (sections/chapters/04-implementation-core.tex)
│   ├── 4.1 Cấu trúc mã nguồn Monorepo và quản lý trạng thái Frontend
│   ├── 4.2 Phân hệ Tài khoản, Xác thực và Email giao dịch
│   ├── 4.3 Phân hệ Server, Nhắn tin thời gian thực và Presence
│   │   ├── 4.3.1 Luồng gửi/sửa/xóa tin nhắn, đính kèm và biểu cảm qua Realtime Gateway
│   │   └── 4.3.2 Theo dõi trạng thái trực tuyến (PresenceStore, Heartbeat và Grace Period)
│   ├── 4.4 Phân hệ Gọi video và Chia sẻ màn hình (LiveKit WebRTC)
│   │   ├── 4.4.1 Khởi tạo phiên gọi, cấp phát LiveKit Token và đồng bộ Webhook
│   │   └── 4.4.2 Kiểm soát 1 người chia sẻ màn hình và quyền Call Coordinator
│   ├── 4.5 Phân hệ Diễn đàn học thuật và Ẩn danh có kiểm soát
│   └── 4.6 Phân hệ Báo cáo vi phạm, Thông báo và Trang quản trị (Admin Dashboard)
│
├── Chương 5. Hiện thực Thư viện tài liệu và Phân loại bằng AI/OCR (sections/chapters/05-document-ai.tex)
│   ├── 5.1 Luồng tải lên, kiểm tra toàn vẹn tệp và lưu trữ MinIO/S3
│   │   ├── 5.1.1 Presigned URL, xác thực ETag/Magic Bytes và Upload Validation Worker
│   │   └── 5.1.2 Xem trước tài liệu trực tiếp trên trình duyệt (PDF.js và docx-preview)
│   ├── 5.2 Xử lý bất đồng bộ với Apache Kafka, Outbox và cơ chế Idempotency
│   │   ├── 5.2.1 Outbox Publisher và 4 Kafka Topics phân loại tài liệu
│   │   └── 5.2.2 Quản lý Lease Fencing và chống xử lý trùng lặp (classification_job)
│   ├── 5.3 Pipeline trích xuất văn bản và OCR có điều kiện
│   │   ├── 5.3.1 Trích xuất trực tiếp PDF, DOCX, PPTX, TXT và chống ZIP bomb
│   │   └── 5.3.2 Chính sách kích hoạt OCR và cô lập tiến trình RapidOCR PP-OCRv6
│   └── 5.4 Gợi ý phân loại bằng LLM và quy trình duyệt Human-in-the-Loop
│
├── Chương 6. Kiểm thử và Triển khai hệ thống (sections/chapters/06-testing-deployment.tex)
│   ├── 6.1 Kiểm thử tự động trên toàn hệ thống
│   │   ├── 6.1.1 Kiểm thử Backend (77 lớp / 271 test cases JUnit)
│   │   ├── 6.1.2 Kiểm thử Frontend (76 bộ test) và Realtime Gateway (13 bộ test)
│   │   └── 6.1.3 Kiểm thử AI Service (14 bộ / 59 test cases pytest)
│   ├── 6.2 Kết quả giao diện thực tế các chức năng chính
│   └── 6.3 Đóng gói Container, CI/CD và Triển khai Production
│       ├── 6.3.1 Môi trường phát triển Docker Compose
│       ├── 6.3.2 Quy trình CI/CD với GitHub Actions (Test -> Build/Push -> Deploy)
│       └── 6.3.3 Kiến trúc triển khai thực tế trên Render, Supabase, Upstash và LiveKit Cloud
│
└── Tài liệu tham khảo (references.bib)
```

---

## 2. Chi tiết nội dung từng chương và nguồn tham chiếu trong repo

### Chương 1. Tổng quan đề tài (`sections/chapters/01-overview.tex`)
- **Mục tiêu**: Đặt bài toán xuất phát từ thực tế học tập của sinh viên UIT, xác định rõ mục tiêu, phạm vi và cách tổ chức nhóm.
- **Nội dung chính**:
  - **1.1 Bối cảnh và đặt vấn đề**: Tình trạng phân tán công cụ khi làm việc nhóm (chat một nơi, họp một nơi, lưu tài liệu rời rạc), khó tra cứu học liệu và tốn công phân loại thủ công.
  - **1.2 Mục tiêu đề tài và giới thiệu sản phẩm UIT Connect**: Xây dựng nền tảng web tích hợp 4 trụ cột (Server chat/call, Thư viện tài liệu có AI/OCR, Diễn đàn học thuật hỗ trợ ẩn danh, Trang quản trị kiểm duyệt).
  - **1.3 Đối tượng người dùng và phạm vi đề tài**:
    - *Trong phạm vi*: Tài khoản/xác thực, Server riêng tư, Chat realtime, Video call + share màn hình, Thư viện tài liệu + AI gợi ý phân loại, Diễn đàn + ẩn danh, Báo cáo vi phạm, Thông báo, Admin Dashboard.
    - *Ngoài phạm vi*: Nhắn tin 1-1 (DM), danh bạ server công khai, nhiều kênh con trong 1 server, nhiều cuộc gọi đồng thời/server, chia sẻ nhiều màn hình cùng lúc, ghi hình cuộc gọi mặc định, lớp học hàng trăm người.
  - **1.4 Tổ chức nhóm, phân công công việc và kế hoạch thực hiện**: Giới thiệu 4 thành viên (`Nguyễn Khả An`, `Hà Gia Bảo`, `Hà Tuấn Hùng`, `Phạm Đan Trường`), vai trò và tiến độ các giai đoạn triển khai (`docs/plans/phase_00.md` -- `phase_08.md`).
- **Hình/Bảng gợi ý**: Bảng phân công thành viên; Bảng tóm tắt lộ trình phát triển.
- **Nguồn tham chiếu**: `docs/deployment/submission.txt`, `README.md`, `docs/documents/idea.md`, `docs/documents/requirement.md` (§1, §13), `docs/plans/`.

---

### Chương 2. Cơ sở lý thuyết và công nghệ sử dụng (`sections/chapters/02-technology-stack.tex`)
- **Mục tiêu**: Trình bày nền tảng lý thuyết Web hiện đại và lý do lựa chọn từng công nghệ trong hệ thống.
- **Nội dung chính**:
  - **2.1 Kiến trúc ứng dụng Web hiện đại**: Mô hình SPA + RESTful API; giao tiếp song công thời gian thực WebSocket/Socket.IO và WebRTC (SFU media server).
  - **2.2 Công nghệ Frontend**: React 19 (React Compiler), TypeScript, Vite 8, Tailwind CSS 4, React Router 7, TanStack React Query, Axios + OpenAPI TypeScript contract (`openapi-typescript`), TipTap v3 (ProseMirror JSON), PDF.js (`pdfjs-dist`), `docx-preview`.
  - **2.3 Công nghệ Backend và Bảo mật**: Java 17, Spring Boot 4.1.1, Spring WebMVC, Spring Security, Spring Data JPA, Spring Kafka, Spring Mail + Thymeleaf, `jjwt` (RS256/JWKS), OpenAPI/Swagger (`springdoc-openapi`).
  - **2.4 Công nghệ Realtime và Truyền thông đa phương tiện**: Bun 1.4, Express 5, Socket.IO 4.8, `jose` (xác thực JWKS), Zod, LiveKit Server & Client SDK (WebRTC SFU).
  - **2.5 Cơ sở dữ liệu, Lưu trữ đối tượng và Hàng đợi sự kiện**: PostgreSQL (CSDL quan hệ + Full-Text Search), Upstash Redis (REST API cho trạng thái online, JTI revocation, rate limiting), MinIO / S3-compatible Object Storage, Apache Kafka 4.3 (KRaft mode).
  - **2.6 Công nghệ AI và OCR**: Python 3.12, FastAPI, `aiokafka`, `PyMuPDF`, `RapidOCR` (PP-OCRv6 trên ONNX Runtime + OpenCV), LLM API chuẩn OpenAI-compatible (Groq / OpenRouter / OpenAI).
- **Hình/Bảng gợi ý**: Bảng tổng hợp Tech Stack theo 4 dịch vụ (`app/frontend`, `app/backend`, `app/realtime-gateway`, `app/ai`) kèm phiên bản và vai trò.
- **Nguồn tham chiếu**: `app/frontend/package.json`, `app/backend/build.gradle`, `app/realtime-gateway/package.json`, `app/ai/pyproject.toml`, `docs/deployment/submission.txt`.

---

### Chương 3. Thiết kế hệ thống (`sections/chapters/03-system-design.tex`)
- **Mục tiêu**: Trình bày kiến trúc kỹ thuật, thiết kế CSDL, bảo mật và giao diện người dùng (UI/UX).
- **Nội dung chính**:
  - **3.1 Kiến trúc tổng thể hệ thống**:
    - Kiến trúc 5 lớp logic (Client, Edge/Realtime, Business, Background Processing, Data & External Services).
    - Lý do chọn **Modular Monolith** cho Spring Boot Backend (15 module nghiệp vụ trong `modules/`) kết hợp tách riêng `realtime-gateway` (Bun) và `ai` worker (Python).
    - Ranh giới tin cậy (Trust Boundaries): xác thực ở server, không để browser giữ credential dịch vụ ngoài, presigned URL ngắn hạn, LiveKit token giới hạn theo phòng & quyền.
  - **3.2 Thiết kế Cơ sở dữ liệu**:
    - Sơ đồ ERD tổng thể và bảng mô tả **37 bảng** (36 JPA Entities + `account_token` trong tài liệu thiết kế) chia theo 8 miền nghiệp vụ: Identity & Sessions, Media, Servers & Invites, Chat, Calls/LiveKit, Documents/Taxonomy/AI Classification, Forum, Moderation/Audit/Notifications/Outbox.
    - Các ràng buộc & chỉ mục quan trọng: `uq_server_membership_active`, ràng buộc tối đa 1 cuộc gọi `ACTIVE`/server, ràng buộc duy nhất `(forum_post_id, user_id)` & `(forum_post_id, display_alias)`, `client_request_id` chống gửi trùng tin nhắn, quản lý 19 file Flyway/SQL migration.
  - **3.3 Thiết kế Bảo mật và Quyền riêng tư**:
    - Chuỗi bộ lọc bảo mật (`GatewayServiceAuthenticationFilter` -> `RateLimitFilter` -> `JwtRequestFilter`).
    - JWT RS256 ký bằng khóa RSA ≥2048-bit, công khai khóa công khai tại `/.well-known/jwks.json`; Refresh Token lưu hash SHA-256 + xoay vòng khóa (`findByTokenHashForUpdate`); thu hồi Access Token ngay lập tức qua Upstash Redis JTI (`ADR-001`, fail-closed).
    - Kiểm soát truy cập `@PreAuthorize` (`ROLE_ADMIN`, `@serverAccess.isMember/isOwner` trả 404 tránh lộ tồn tại server).
    - Cơ chế ẩn danh nhất quán trong từng bài viết và ghi `audit_log` bắt buộc trước khi trả danh tính thực.
  - **3.4 Thiết kế giao diện người dùng (UI/UX)**:
    - Sơ đồ điều hướng toàn ứng dụng (Public/Auth, User Space trong `AppShell`, Full-screen Call Room, Admin Dashboard trong `AdminLayout`).
    - Hệ thống thiết kế: Responsive Desktop/Mobile (`AppSidebar`, `MobileTabBar`), hỗ trợ Light/Dark/System theme.
- **Hình/Bảng gợi ý**: Sơ đồ kiến trúc tổng thể hệ thống; Sơ đồ ERD; Sơ đồ luồng xác thực JWT/JWKS & thu hồi JTI; Sơ đồ điều hướng màn hình.
- **Nguồn tham chiếu**: `docs/documents/architecture.md`, `docs/DATABASE.txt`, `app/backend/src/main/resources/db/migration/`, `docs/decisions/ADR-001-redis-jti-access-token-revocation.md`, `docs/guides/`, `docs/wireframes/`.

---

### Chương 4. Hiện thực hệ thống Web cốt lõi (`sections/chapters/04-implementation-core.tex`)
- **Mục tiêu**: Trình bày chi tiết cách hiện thực các tính năng web chính trên Frontend, Backend và Realtime Gateway.
- **Nội dung chính**:
  - **4.1 Cấu trúc mã nguồn Monorepo và quản lý trạng thái Frontend**: Tổ chức Monorepo 4 thư mục; Frontend dùng TanStack React Query (server state, `useInfiniteQuery` cho lịch sử chat), `AuthProvider`/`ThemeProvider`/`PresenceProvider`, `useReducer` (`chatReducer`) cho đồng bộ tin nhắn lạc quan/thời gian thực.
  - **4.2 Phân hệ Tài khoản, Xác thực và Email giao dịch**: Đăng ký email cá nhân (chặn `@uit.edu.vn`), xác thực email dùng token SHA-256 trên Redis + 6 template Thymeleaf gửi qua SMTP/Mailpit, đăng xuất 1 phiên / đăng xuất tất cả thiết bị (`logout-all`), đổi email 2 bước, cập nhật avatar/ảnh bìa.
  - **4.3 Phân hệ Server, Nhắn tin thời gian thực và Presence**:
    - Quản lý server riêng tư, lời mời trực tiếp & liên kết mời có hạn dùng/lượt dùng, tự động thăng cấp Owner khi cần.
    - Luồng `chat-send`: Socket.IO client -> Realtime Gateway (xác thực JWKS + kiểm tra phiên Spring + Zod strict + sliding-window rate limit 5 tin/10s theo `userId`) -> Spring Boot lưu DB & phát sự kiện -> broadcast `chat-created`. Hỗ trợ trả lời, đính kèm ảnh, biểu cảm (reaction), sửa/thu hồi, tìm kiếm lịch sử và chia sẻ thẻ tài liệu/bài viết vào chat.
    - Trạng thái trực tuyến (`PresenceStore`): quản lý đa tab theo `userId`, heartbeat 25s gia hạn TTL 60s trên Upstash Redis, độ trễ 8s (`gracePeriodMs`) khi ngắt kết nối để tránh nhấp nháy lúc tải lại trang.
  - **4.4 Phân hệ Gọi video và Chia sẻ màn hình (LiveKit WebRTC)**:
    - Tiền sảnh chọn thiết bị (`CallLobby`), khởi tạo/tham gia cuộc gọi qua token ngắn hạn từ Spring Boot, đồng bộ trạng thái phòng qua `LiveKitWebhookController` (chống trùng lặp bằng `livekit_webhook_event`).
    - Cơ chế khóa duy nhất 1 người chia sẻ màn hình (đăng ký slot qua Backend -> chờ cấp quyền `ParticipantPermissionsChanged` -> phát track) và quyền điều phối của Call Coordinator (tắt tiếng, dừng chia sẻ màn hình).
  - **4.5 Phân hệ Diễn đàn học thuật và Ẩn danh có kiểm soát**: Soạn thảo bài viết bằng TipTap v3 (ProseMirror JSON, nhúng ảnh, tự lưu nháp `localStorage`), bình luận phân cấp, chế độ ẩn danh tự sinh bí danh nhất quán theo từng bài (`AnonymousAliasService` dùng `REQUIRES_NEW` xử lý xung đột), quy trình duyệt bài và hộp thoại tra cứu danh tính yêu cầu nhập mục đích (`AuditLog`).
  - **4.6 Phân hệ Báo cáo vi phạm, Thông báo và Trang quản trị (Admin Dashboard)**: Gửi báo cáo đa đối tượng kèm lưu `report_evidence` bất biến, chuông thông báo + hành động chấp nhận/từ chối lời mời server ngay trong danh sách thông báo, Admin Dashboard quản trị tổng quan, tài khoản, server, nội dung và phát thông báo hệ thống.
- **Hình/Bảng gợi ý**: Sơ đồ tuần tự (Sequence Diagram) cho luồng `chat-send` & `presence`; Sơ đồ tuần tự luồng gọi video & khóa chia sẻ màn hình LiveKit; Sơ đồ trạng thái bài viết diễn đàn & ẩn danh.
- **Nguồn tham chiếu**: `app/frontend/src/`, `app/backend/src/main/java/com/cloudian/backend/modules/`, `app/realtime-gateway/src/`.

---

### Chương 5. Hiện thực Thư viện tài liệu và Phân loại bằng AI/OCR (`sections/chapters/05-document-ai.tex`)
- **Mục tiêu**: Trình bày sâu quy trình kỹ thuật của phân hệ lưu trữ tài liệu, kiểm tra tệp, xử lý bất đồng bộ Kafka và phân loại tự động bằng OCR + LLM.
- **Nội dung chính**:
  - **5.1 Luồng tải lên, kiểm tra toàn vẹn tệp và lưu trữ MinIO/S3**:
    - Luồng tải lên qua Presigned URL tới MinIO (`upload-init` -> upload trực tiếp -> `complete`), gửi lại tài liệu sau chỉnh sửa (`resubmit-init`).
    - Kiểm tra chữ ký byte (magic bytes cho PDF, DOCX, PPTX, TXT), xác minh `ETag` và kích thước tệp (≤10 MB), `Upload Validation Worker` chuyển trạng thái `QUARANTINED -> READY`.
    - Xem trước trực tiếp trên trình duyệt: `PdfPageViewer` (PDF.js tải lười trang bằng `IntersectionObserver` + thanh thumbnail) và `DocumentFileViewer` (`docx-preview` & TXT), tải xuống an toàn bằng liên kết ký ngắn hạn.
  - **5.2 Xử lý bất đồng bộ với Apache Kafka, Outbox và cơ chế Idempotency**:
    - Outbox Publisher phát sự kiện lên `document.classification.requested.v1`; AI Worker phản hồi qua `completed.v1`, `failed.v1` và `dlq.v1` (DLQ chỉ chứa metadata đã làm sạch, không sao chép signed URL).
    - Cơ chế **Idempotency & Lease Fencing** trên bảng `classification_job`: nhận lease 300s, gia hạn định kỳ 1s, lưu kết quả trung gian `RESULT_PENDING` trước khi publish Kafka rồi mới commit offset (`enable_auto_commit=False`).
  - **5.3 Pipeline trích xuất văn bản và OCR có điều kiện**:
    - Tải tệp an toàn từ signed URL (kiểm tra allowlist host, chặn redirect, không ghi log URL).
    - Trích xuất trực tiếp PDF (`PyMuPDF`), DOCX/PPTX (`zipfile` + XML kèm chặn ZIP bomb ≤1.000 mục / ≤50 MB), TXT.
    - Chính sách OCR có điều kiện (`ocr_policy.py`: kích hoạt khi trang rỗng, <40 ký tự chữ/số hoặc tỷ lệ chữ/số <0,5; giới hạn ≤20 trang OCR, timeout 120s).
    - Cô lập tiến trình con cho render trang PDF (`pdf_render_worker.py`, giới hạn mật độ điểm ảnh) và chạy **RapidOCR PP-OCRv6** tiếng Việt (`rapid_ocr_worker.py` trên ONNX Runtime CPU).
  - **5.4 Gợi ý phân loại bằng LLM và quy trình duyệt Human-in-the-Loop**:
    - Tích hợp LLM qua API OpenAI-compatible (Groq / OpenRouter / OpenAI, `temperature=0`, JSON mode), thiết kế prompt tách biệt dữ liệu tài liệu không tin cậy để hạn chế prompt injection.
    - Kiểm chứng đầu ra nghiêm ngặt bằng Pydantic (`extra="forbid"`, kiểm tra slug tồn tại trong `TaxonomySnapshot`).
    - Quản trị viên rà soát gợi ý trên `AdminDocumentReviewPage`, điều chỉnh bộ sưu tập/thẻ và quyết định phê duyệt hoặc từ chối kèm lý do; chỉ tài liệu đã duyệt mới hiển thị công khai và được đánh chỉ mục PostgreSQL Full-Text Search.
- **Hình/Bảng gợi ý**: Sơ đồ luồng end-to-end từ Upload -> Kafka -> OCR/LLM -> Admin Review; Sơ đồ trạng thái của `Document` và `classification_job`; Bảng danh sách ngưỡng an toàn & giới hạn pipeline AI/OCR.
- **Nguồn tham chiếu**: `app/backend/src/main/java/com/cloudian/backend/modules/document/`, `app/ai/src/`, `docs/guides/ai-classification.md`, `docs/superpowers/specs/*document*`.

---

### Chương 6. Kiểm thử và Triển khai hệ thống (`sections/chapters/06-testing-deployment.tex`)
- **Mục tiêu**: Trình bày bằng chứng kiểm chứng chất lượng phần mềm, minh họa sản phẩm hoàn chỉnh và quy trình triển khai thực tế.
- **Nội dung chính**:
  - **6.1 Kiểm thử tự động trên toàn hệ thống**:
    - Backend (`app/backend/src/test`): **77 lớp kiểm thử / 271 test cases** (JUnit 5, Spring WebMVC Test) phủ các phân hệ Document/Kafka (69), Server Invite (24), Chat (22), Realtime (16), User (16), Security/JWT (16), Notification (15), Server (13), Taxonomy (13), Forum (12), Call/LiveKit (11), Auth (9), Report/Home/Admin...
    - Frontend (`app/frontend/tests`): **76 tệp kiểm thử** (`node:test`).
    - Realtime Gateway (`app/realtime-gateway/tests`): **13 tệp kiểm thử** (`bun:test`) gồm xác thực JWKS, rate limiter, presence store và callback tích hợp Socket.IO.
    - AI Service (`app/ai/tests`): **14 tệp / 59 test cases** (`pytest`) phủ event contract, file probe, extractors, OCR policy/worker, LLM client và idempotency/lease fencing.
  - **6.2 Kết quả giao diện thực tế các chức năng chính**: Bộ ảnh chụp màn hình sản phẩm đang chạy thực tế cho các luồng tiêu biểu (Trang chủ, Server Chat & Video Call, Thư viện tài liệu & Xem trước PDF, Diễn đàn & Bài viết ẩn danh, Admin Dashboard & Duyệt tài liệu gợi ý từ AI).
  - **6.3 Đóng gói Container, CI/CD và Triển khai Production**:
    - Môi trường phát triển cục bộ với `docker-compose.yaml` (Redis, Mailpit, MinIO, Apache Kafka KRaft + `kafka-init`, LiveKit).
    - Đóng gói Docker multi-stage chạy bằng non-root user (`app`/`bun`) cho 3 dịch vụ backend/realtime/ai (tải sẵn model RapidOCR khi build image AI).
    - Quy trình CI/CD trên GitHub Actions (`.github/workflows/publish-images.yml`): chạy song song 3 job test -> build & push image gắn tag `:sha-<commit>` lên Docker Hub -> gọi Render Deploy Hook.
    - Hạ tầng Production tại `https://discord.cloudian.io.vn`: 5 dịch vụ trên Render (`cloudian-kafka` private, `cloudian-storage` MinIO, `discord-uit-backend`, `discord-uit-realtime`, `discord-uit-ai` private) kết hợp Supabase PostgreSQL, Upstash Redis, LiveKit Cloud và SMTP TLS.
- **Hình/Bảng gợi ý**: Bảng thống kê số lượng test cases theo từng dịch vụ; Sơ đồ pipeline CI/CD GitHub Actions -> Docker Hub -> Render; Sơ đồ kiến trúc triển khai Production; Ảnh chụp màn hình giao diện thực tế (đặt vào `figures/06-testing-deployment/`).
- **Nguồn tham chiếu**: `app/*/tests/`, `app/backend/src/test/`, `app/*/Dockerfile`, `docker-compose.yaml`, `.github/workflows/publish-images.yml`, `docs/deployment/render-deployment.md`.

---

## 3. Gợi ý cấu trúc file và phân công biên soạn

| Chương | File LaTeX (`report/sections/chapters/`) | Thư mục hình (`report/figures/`) | Tỷ trọng gợi ý | Phụ trách |
|---|---|---|---|---|
| Phần đầu | `front/{cover,thanks,abbreviations,summary}.tex` | `00-cover/` | ~6 trang | Nhóm |
| Chương 1 | `01-overview.tex` | `01-overview/` | ~4--5 trang | *(chưa phân công)* |
| Chương 2 | `02-technology-stack.tex` | `02-technology-stack/` | ~6--8 trang | *(chưa phân công)* |
| Chương 3 | `03-system-design.tex` | `03-system-design/` | ~8--10 trang | *(chưa phân công)* |
| Chương 4 | `04-implementation-core.tex` | `04-implementation-core/` | ~10--12 trang | *(chưa phân công)* |
| Chương 5 | `05-document-ai.tex` | `05-document-ai/` | ~8--10 trang | *(chưa phân công)* |
| Chương 6 | `06-testing-deployment.tex` | `06-testing-deployment/` | ~8--10 trang | *(chưa phân công)* |

> **Lưu ý khi viết báo cáo**: Luôn đối chiếu lại mã nguồn thực tế trước khi trích dẫn tên endpoint, tên bảng, số lượng test hoặc luồng xử lý; không đưa secret, mật khẩu thật, API key hay chuỗi kết nối CSDL vào báo cáo.
