# UI Redesign — Phase 2 gaps

Ghi các phần thiếu dữ liệu hoặc endpoint theo định dạng: `- [Uxx] <khối UI> — cần <dữ liệu/endpoint> — hiện tại: <cách đang hiển thị>`.

- [U01] Chủ đề theo dõi — cần API chủ đề người dùng theo dõi — hiện tại: hiển thị tối đa ba chủ đề phổ biến.

- [A05] Thông tin người mời, mô tả server và thành viên — cần dữ liệu từ endpoint chi tiết lời mời — hiện tại: chỉ hiển thị tên server và thông tin link hiện có.

- [U01] Tiếp tục xem — cần lịch sử xem và tiến độ tài liệu — hiện tại: trạng thái rỗng.
- [U01] Danh sách người trong hàng story — cần dữ liệu thành viên và trạng thái online — hiện tại: chỉ hiển thị server.
- [U01] Chi tiết cuộc gọi trực tiếp — cần thời lượng, thành viên và người chia sẻ màn hình — hiện tại: chỉ hiển thị server đang gọi.
- [U01] Hình ảnh bài viết trong feed — cần dữ liệu ảnh đính kèm bài viết — hiện tại: hiển thị nội dung văn bản.

- [U02] Thumbnail, tác giả và số trang tài liệu — cần API cung cấp ảnh xem trước, tác giả và số trang — hiện tại: thumbnail minh họa chung, không hiển thị tác giả hoặc số trang.

- [U03] Ảnh bìa bộ sưu tập, số môn học và số tài liệu có đáp án — cần dữ liệu tương ứng từ API — hiện tại: ảnh placeholder và chỉ hiển thị tổng tài liệu.
- [U03] Sắp xếp theo lượt tải — cần API cung cấp số lượt tải — hiện tại: hiển thị theo thứ tự API.

- [U04] Tác giả, số trang và lượt tải — cần dữ liệu trong API chi tiết tài liệu — hiện tại: không hiển thị.
- [U04] Lưu tài liệu và báo cáo tài liệu — cần chức năng lưu/báo cáo từ trang tài liệu — hiện tại: chưa hiển thị nút.

- [U05] Số trang tệp đang tải lên — cần trích số trang (client hoặc API) — hiện tại: chỉ hiển thị dung lượng và loại tệp.
- [U05] Giới hạn tệp — thiết kế ghi "PDF, DOCX · tối đa 20 MB", backend/validate hiện cho PDF, DOCX, PPTX, TXT tối đa 5 MB — hiện tại: hiển thị đúng giới hạn thật, cần chốt lại giới hạn ở Phase 2.

## Quyết định

- Header điện thoại thêm avatar để truy cập hồ sơ, đăng xuất, tạo mới và đổi giao diện.
- Giữ header điện thoại trên thư viện và server cho đến khi các header riêng được triển khai ở Task 9 và Task 17, để không mất quyền truy cập tài khoản.
- U05 bỏ ô Slug (không có trong thiết kế); slug do backend sinh vì trường này tuỳ chọn.
- Từ U02 trở đi khung trong trang rộng tối đa 1440px (U02–U05 đã áp); chữ và component có thể lớn hơn HTML một chút cho desktop. U01 Trang chủ giữ nguyên.
