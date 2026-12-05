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
- [U06] Số vote và ảnh trên thẻ bài viết — cần `reactions` và ảnh đại diện trong `ForumPostSummaryResponse` — hiện tại: nút vote dẫn vào bài viết để bình chọn, không hiện số; không có ảnh.
- [U06] Báo cáo bài viết — cần API báo cáo nội dung — hiện tại: nút báo cáo bị khoá.
- [U06] Tab "Chưa có trả lời" — cần API lọc bài chưa có bình luận — hiện tại: lọc trên các trang đã tải.
- [U06] Thống kê "Bài của tôi" — cần endpoint đếm bài của tôi theo trạng thái — hiện tại: đếm trên trang đầu của danh sách bài của tôi.
- [U06] "Bài viết gần đây" — chưa có lịch sử xem phía server — hiện tại: lưu trong trình duyệt (localStorage `uitc-forum-recent`).
- [U07] Ảnh bìa bài viết — cần dữ liệu ảnh bìa từ API bài viết — hiện tại: hình placeholder theo thiết kế.
- [U07] Hồ sơ tác giả và thống kê bài viết/bình luận — cần API hồ sơ và thống kê công khai — hiện tại: avatar placeholder, tên hoặc biệt danh và nhãn thành viên.
- [U07] Bài liên quan — cần API đề xuất liên quan — hiện tại: bài công khai cùng chủ đề đầu tiên.
- [U08] Ảnh bìa và ảnh chèn trong bài — cần hỗ trợ tải ảnh và lưu dữ liệu media cho bài viết — hiện tại: ảnh bìa là placeholder, chưa thể chèn ảnh.
- [U08] Lưu nháp tự động — chưa có API lưu nháp — hiện tại: hiển thị trạng thái chưa hỗ trợ.
- [U09] Ảnh bìa server và avatar các thành viên trong danh sách — API danh sách chỉ trả ảnh đại diện server và số thành viên — hiện tại: ảnh bìa và nhóm avatar là placeholder.
- [U09] Số người trong cuộc gọi — API tổng quan chỉ trả danh sách server đang gọi, chưa có số người — hiện tại: hiện LIVE và nút tham gia khi có cuộc gọi, chưa hiện số người.
- [U09] Lời mời server — API chỉ trả tên server, email người mời và thời gian, không có ảnh server hoặc số thành viên — hiện tại: dùng placeholder và nhãn thông tin chưa có.
- [U10/P01c] Ảnh bìa server, trạng thái online, số người và thời lượng cuộc gọi — API chưa cung cấp đầy đủ — hiện tại: ảnh bìa placeholder, hiển thị LIVE nếu có cuộc gọi mà không giả lập số liệu.
- [U10] Ảnh và link đã chia sẻ — hiện tại chỉ tổng hợp từ các tin nhắn đã tải, chưa có API danh sách đầy đủ.
- [U10] Tệp đính kèm khác ảnh — chat hiện chỉ hỗ trợ PNG, JPEG, WEBP — hiện tại: nút đính kèm tệp là placeholder, nút ảnh vẫn hoạt động.
- [U10] Sự kiện hệ thống cuộc gọi trong hội thoại — chưa có nguồn sự kiện trong lịch sử chat — hiện tại: chưa hiển thị.
- [U11] Tìm và gợi ý người theo tên/MSSV hoặc danh sách đã mời — API chỉ hỗ trợ tìm chính xác email — hiện tại: giữ tìm email và hiển thị người tìm được.
- [U12] Chọn loa đầu ra — phụ thuộc trình duyệt hỗ trợ lựa chọn thiết bị âm thanh đầu ra; khi không hỗ trợ dùng loa mặc định.
- [U13] Quyền tắt mic — backend chỉ cho người điều phối cuộc gọi đang hiện diện, không dựa trên vai trò chủ server — hiện tại: chỉ hiện điều khiển khi người điều phối đủ điều kiện.
- [U14] Lọc thông báo theo tab — API chỉ hỗ trợ phân trang, chưa lọc theo loại hoặc trạng thái — hiện tại: lọc trong trang đã tải; cần chuyển sang lọc ở server để phân trang chính xác theo tab.
- [U14] Đánh dấu tất cả đã đọc — chưa có API tương ứng — hiện tại: nút placeholder bị vô hiệu hóa.
- [U14] Tên, ảnh người gửi và hình thu nhỏ đối tượng — API thông báo chỉ trả actorUserId và relatedEntityId — hiện tại: dùng avatar và hình minh họa placeholder.
- [U14] Thông báo trạng thái tài liệu — API chỉ trả ID submission, chưa có trang chi tiết theo submission; hiện tại liên kết đến tab tài liệu của tôi.
- [U15] Đổi ảnh bìa và ảnh đại diện — chưa có API cập nhật ảnh hồ sơ — hiện tại: hiển thị placeholder và nút bị vô hiệu hóa.
- [M01] Tìm kiếm admin toàn hệ thống — chưa có API tìm người dùng, tài liệu và báo cáo chung — hiện tại: chuyển từ khóa đến `/admin/accounts?q=`; trang tài khoản lọc trên dữ liệu mock theo tham số này.
- [M01] Báo cáo chờ xử lý ở sidebar — chưa có API báo cáo — hiện tại: dùng số mock sẵn có; KPI và bảng báo cáo mới nhất dùng placeholder.
- [M01] Tài khoản mới trong 7 ngày và biểu đồ nội dung 14 ngày — chưa có API thống kê — hiện tại: hiển thị placeholder, không tạo dữ liệu giả.
- [M01] Số lượng tài khoản, server và tài liệu toàn hệ thống trên sidebar — chưa có API thống kê phù hợp — hiện tại: không hiển thị số.
- [M02] Danh sách và quản trị tài khoản toàn hệ thống — chưa có API danh sách / cập nhật trạng thái — hiện tại: dữ liệu mock sẵn có; thao tác cá nhân chỉ thay đổi dữ liệu minh họa, thao tác hàng loạt là placeholder.
- [M02] Loại tài khoản và số bài / tài liệu — dữ liệu mock hiện có không chứa các trường này — hiện tại: hiển thị dấu gạch, bộ lọc loại chỉ có lựa chọn Tất cả.
- [M03] Danh sách server toàn hệ thống — chưa có API danh sách — hiện tại: dùng dữ liệu mock sẵn có; thời gian hoạt động gần nhất, số báo cáo và tin nhắn 30 ngày là placeholder.
- [M03] Khóa / mở khóa server từ admin — chưa có API quản trị trạng thái — hiện tại: nút placeholder bị vô hiệu hóa. API xóa thật yêu cầu ID server thật; dữ liệu mock không có UUID nên nút xóa bị vô hiệu hóa để tránh gửi ID giả.
- [M04] Danh sách và xử lý báo cáo vi phạm toàn hệ thống — chưa có API — hiện tại: dùng dữ liệu mock sẵn có; thay đổi trạng thái chỉ áp dụng trong phiên minh họa.
- [M04] Bản chụp nội dung, số báo cáo trùng, ghi chú xử lý và danh tính ẩn danh — dữ liệu báo cáo mock chưa có các trường này — hiện tại: dùng placeholder; nút gỡ nội dung và xem danh tính bị vô hiệu hóa (x)

- [U04] Cột thumbnail các trang và "Trang x / y" — cần số trang và ảnh từng trang của tài liệu — hiện tại: khung xem tràn viền không có cột trang.
- [U04] Lưu và báo cáo tài liệu — cần API — hiện tại: nút bị khoá.
- [U07] Hồ sơ tác giả trong cột phải (khoá/ngành, số bài, số bình luận) — cần API hồ sơ công khai — hiện tại: chỉ tên và trạng thái ẩn danh.
- [U09] Avatar thành viên trên thẻ server — cần danh sách thành viên rút gọn trong `ServerResponse` — hiện tại: avatar minh hoạ.
- [U10] "N đang online" và tìm trong cuộc trò chuyện — cần presence và API tìm tin nhắn — hiện tại: chỉ số thành viên, nút tìm bị khoá.
- [U10] Số tệp trong "Ảnh & tệp" — cần thống kê tệp đính kèm theo server — hiện tại: chỉ đếm ảnh và link trong tin đã tải.
- [U11] Tìm người theo tên/MSSV và hiển thị link mời — API chỉ tra cứu theo email, link đã tạo không trả lại URL — hiện tại: ô tìm theo email, dòng tóm tắt link mời kèm nút sang tab Link mời.
- [U12/U13] Thời lượng cuộc gọi lấy từ `startedAt`; danh sách avatar người trong cuộc gọi ở header chỉ có khi đã kết nối.
- [U01] Lưu bài viết (bookmark) và người tải tài liệu trong feed — cần API — hiện tại: nút lưu bị khoá, thẻ tài liệu hiển thị "Thư viện tài liệu".
- [M01] Báo cáo, tài khoản mới 7 ngày, biểu đồ 14 ngày — cần API thống kê admin — hiện tại: "—" kèm "Chưa có dữ liệu".

- [M07] Cột "Tạo bởi" của tag (Quản trị viên / AI gợi ý) — cần trường nguồn tạo (`source`/`createdBy`) trong `TagResponse` — hiện tại: placeholder "Chưa rõ".
- [M07] Cột "Danh mục" của collection (môn học) — API chỉ có `tagSlugs` — hiện tại: tên các tag gắn với collection, dạng "A, B, +N".
- [M07] Số lượng collection/tag lớn hơn 100 — trang đang tải `size=100` một lần, chưa phân trang — hiện tại: tìm tag phía client.

## Quyết định

- Header điện thoại thêm avatar để truy cập hồ sơ, đăng xuất, tạo mới và đổi giao diện.
- Giữ header điện thoại trên thư viện và server cho đến khi các header riêng được triển khai ở Task 9 và Task 17, để không mất quyền truy cập tài khoản.
- U05 bỏ ô Slug (không có trong thiết kế); slug do backend sinh vì trường này tuỳ chọn.
- Khung nội dung desktop của các màn hình rộng tối đa 1440px; chữ và component có thể lớn hơn HTML một chút cho desktop. Các màn hình đã triển khai trước đó được điều chỉnh theo phạm vi yêu cầu.
- U06 aside làm theo thiết kế (Bài của tôi + Bài viết gần đây) thay cho mô tả trong plan (chủ đề phổ biến + bài nổi bật); chủ đề phổ biến hiển thị thành hàng chip phía trên.
- U06 bỏ cột lọc cũ; từ khoá tìm qua ô tìm kiếm trên header (`/forum?q=`), có dòng "Kết quả cho …" để xoá từ khoá.
- Pill vote (`ForumReactionButtons`) hiển thị điểm = thích − không thích; số thích/không thích riêng nằm trong `aria-label`.
- Rà soát Task 1–24 theo docs/html: thumbnail tài liệu dùng chung `DocumentPageThumb` (4 kiểu trang), card/bảng/nút theo `.card`, `.tbl`, `.btn`, `.act`; trang cuộc gọi U13 luôn ở theme tối như thiết kế.
- M07 bỏ 3 thẻ thống kê và tab cũ, dùng hai bảng Collections/Tags cạnh nhau như thiết kế; tag chưa dùng hiện nút "Xóa", bấm tên tag để sửa.
