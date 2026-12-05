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
- [M05] Cột "Gợi ý phân loại" theo từng dòng — danh sách tài liệu admin chưa trả gợi ý AI — hiện tại: tên collection đang gắn, hoặc "—".
- [M05] Cột "Trang" (số trang tài liệu) — `SubmissionResponse` chưa có số trang — hiện tại: "—" kèm title "API chưa trả số trang".
- [M06] Số trang trong dòng "Kích thước · Số trang" — cùng thiếu hụt như M05 — hiện tại: "3,9 MB · —".
- [M06] Ô "Danh mục" trong Phân loại cuối cùng — API chỉ có collection và tag — hiện tại: bỏ ô này, danh mục thể hiện qua tag.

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
- M05 bỏ 3 thẻ thống kê và link quay lại, dùng tab trạng thái có badge đếm + bộ lọc Collection/Tag như thiết kế; "Xuất CSV" xuất đúng danh sách đang lọc.
- M06 dùng bố cục hai cột toàn màn hình (như M04): `/admin/documents/:documentId` bỏ giới hạn 1440px, khung preview giãn tới 1040px thay vì cố định 460px cho dễ đọc trên desktop.
- M06 gộp gợi ý AI và form phân loại vào một panel để nút "Áp dụng" ghi thẳng vào Phân loại cuối cùng; lý do từ chối nhập ngay trên sidebar, không qua modal.
- **Presence / trạng thái online dùng Redis + Socket.IO** (bổ sung `redis:7-alpine` vào `docker-compose.yaml`, không ghi heartbeat online vào PostgreSQL):
  - Mở kết nối Socket.IO ở cấp ứng dụng (`AppShell`) khi đã đăng nhập để ghi nhận trạng thái online trên mọi trang (không chỉ khi vào `/servers/:serverId`).
  - `realtime-gateway` theo dõi đa tab theo `Set<socketId>` cho từng `userId`, lưu trạng thái vào Redis kèm TTL ~60 giây (gia hạn theo heartbeat ~25–30 giây để tránh online ma khi crash) và grace period 5–10 giây khi còn 0 socket để tránh nhấp nháy lúc F5.
  - Phát sự kiện realtime `presence:changed` giới hạn trong phạm vi các server mà người dùng tham gia; Spring Boot đọc trực tiếp từ Redis (`MGET`/pipeline) có kiểm quyền theo server để phục vụ các khối UI cần trạng thái online (**[U01]** hàng story thành viên, **[U10/P01c]** `"N đang online"` và chấm xanh thành viên trong server).

### Hướng xử lý từng gap

Các số thứ tự dưới đây khớp với 65 dòng gap ở phía trên. Đây là quyết định cho bước triển khai tiếp theo, chưa phải trạng thái đã hoàn thành. Với dữ liệu chưa có thật, bỏ nhãn hoặc điều khiển tương ứng thay vì hiển thị số/ảnh minh họa như dữ liệu thật.

1. **[U01] Chủ đề theo dõi:** Bỏ nhãn "Đang theo dõi" trong giai đoạn này, đổi thành "Chủ đề phổ biến" và liên kết chip tới trang chủ đề. Chỉ xây theo dõi khi bổ sung đồng thời nút Theo dõi/Bỏ theo dõi trên UI, lưu quan hệ user–topic và API đọc danh sách; API đọc riêng lẻ không tạo được luồng sử dụng.
2. **[A05] Chi tiết lời mời:** Dùng `InviteLinkDetailsResponse` cho tên và ảnh server; chỉ hiển thị các trường thật có. Nếu màn này bắt buộc có người mời, mô tả và số thành viên, mở rộng response bằng dữ liệu server/inviter với quy tắc ẩn email người mời khi không được phép công khai; không suy ra người mời từ người tạo link nếu backend chưa lưu.
3. **[U01] Tiếp tục xem:** Trước mắt bỏ khối trạng thái rỗng khỏi trang chủ. Khi cần tính năng, ghi vị trí đọc theo user/document và thời gian, trả danh sách gần đây; chỉ hiện tiến độ với định dạng tài liệu có thể xác định trang.
4. **[U01] Hàng story:** Trước mắt hiển thị hàng server gần đây, không gọi là danh sách người đang online. Khi triển khai Phase 2, dùng cơ chế **Redis presence** đã chốt ở mục Quyết định (Spring đọc trạng thái online từ Redis theo quyền thành viên server chung + cập nhật realtime qua Socket.IO) để hiển thị avatar thành viên và chấm xanh online.
5. **[U01] Cuộc gọi trực tiếp:** Dùng endpoint cuộc gọi active của từng server đang gọi để lấy `startedAt`, `participantCount`, `participants`, `activeScreenSharerUserId`; tính thời lượng trên client. Nếu nhiều server, bổ sung các trường này vào API tổng quan để tránh gọi N lần.
6. **[U01] Ảnh bài viết trong feed:** Giữ thẻ văn bản; bỏ vùng ảnh nếu bài không có media. Khi triển khai ảnh bài viết theo mục 22, trả thumbnail trong feed và chỉ hiển thị ảnh của bài có media đã được duyệt.
7. **[U02] Thumbnail/tác giả/số trang:** Thêm `pageCount` và thumbnail được sinh từ tài liệu trong pipeline xử lý, trả cùng danh sách công khai; tác giả lấy từ người gửi nhưng phải có tên công khai được phép hiển thị. Tài liệu chưa xử lý xong dùng biểu tượng theo loại tệp, không dùng thumbnail giả.
8. **[U03] Thống kê bộ sưu tập:** Dùng `groupImageUrl` nếu thật sự có ảnh bìa collection; nếu không, dùng nền/biểu tượng cố định và bỏ nút quản lý ảnh bìa. Chỉ hiện số môn học và số tài liệu có đáp án khi mô hình dữ liệu định nghĩa được hai khái niệm đó; hiện tại bỏ hai chỉ số khỏi UI.
9. **[U03] Theo lượt tải:** Ẩn tùy chọn sắp xếp này cho đến khi backend ghi số lượt tải thành công và hỗ trợ sort trên toàn bộ tập kết quả; không sort một trang đã tải.
10. **[U04] Tác giả/số trang/lượt tải:** Dùng cùng nguồn `pageCount` và tác giả của mục 7 cho chi tiết. Chỉ hiện lượt tải sau khi có bộ đếm tải thật ở mục 9; không suy ra từ số lượt mở trang.
11. **[U04] Lưu/báo cáo tài liệu:** Gộp với mục 50: tạo lưu tài liệu theo user và luồng báo cáo có lý do, quyền truy cập, trạng thái xử lý; khi API sẵn sàng mới bật hai nút. Có thể bỏ nút Lưu nếu chưa có trang/danh sách "Đã lưu" để truy cập lại.
12. **[U05] Số trang tệp tải lên:** Bỏ chỉ số số trang trước khi tải lên; phía server trích số trang sau xử lý và đưa vào metadata chung của mục 7. Không buộc client đọc PDF/DOCX chỉ để tô UI.
13. **[U05] Giới hạn tệp:** Chốt theo ràng buộc đang chạy: PDF/DOCX/PPTX/TXT, tối đa 5 MB. Sửa tài liệu thiết kế 20 MB; chỉ tăng giới hạn sau khi kiểm tra upload, lưu trữ, OCR và thời gian xử lý cùng lúc.
14. **[U06] Vote/ảnh thẻ bài:** Thêm tổng reaction vào `ForumPostSummaryResponse` để hiện điểm đã thống nhất ở Quyết định; bỏ vùng ảnh trên thẻ nếu bài chưa hỗ trợ media. Nút vote ở danh sách chỉ được bấm trực tiếp khi response có trạng thái vote của người xem; nếu không, giữ liên kết tới chi tiết với nhãn rõ nghĩa.
15. **[U06] Báo cáo bài:** Dùng chung hệ thống báo cáo vi phạm của mục 47, gồm target bài viết, lý do và chống gửi trùng/lạm dụng; bật nút sau khi luồng gửi và phản hồi thành công tồn tại.
16. **[U06] Chưa có trả lời:** Thêm bộ lọc `unanswered` vào truy vấn danh sách bài công khai, lọc `commentCount = 0` tại server trước phân trang; đồng bộ số lượng/trạng thái rỗng với bộ lọc.
17. **[U06] Bài của tôi:** Trả count theo trạng thái từ backend, độc lập với trang danh sách đang tải; dùng count này cho badge. Nếu chưa có endpoint, bỏ badge số và giữ liên kết "Bài của tôi".
18. **[U06] Bài viết gần đây:** Giữ localStorage và ghi rõ "Gần đây trên thiết bị này"; giới hạn mục, bỏ bài đã xóa/không còn quyền xem khi mở. Chỉ đồng bộ server nếu có nhu cầu đa thiết bị.
19. **[U07] Ảnh bìa bài:** Bỏ ảnh placeholder khỏi bài không có ảnh; dùng ảnh thật khi luồng media mục 22 hoàn tất. Không hiển thị ảnh mặc định như ảnh tác giả tải lên.
20. **[U07] Hồ sơ tác giả:** Chỉ hiện tên/biệt danh và nhãn hiện có. Nếu xây hồ sơ công khai, chỉ trả dữ liệu được phép công khai và count bài/bình luận công khai; bài ẩn danh không được liên kết hay suy ra tài khoản thật.
21. **[U07] Bài liên quan:** Giữ bài cùng chủ đề nhưng đặt nhãn "Cùng chủ đề", loại bài hiện tại, bài bị ẩn và bài không có quyền xem; chưa cần hệ gợi ý riêng.
22. **[U08] Ảnh bìa/ảnh chèn:** Nếu ảnh là yêu cầu sản phẩm, thêm upload media cho forum, gắn media vào bài, kiểm tra loại/kích thước/quyền sở hữu và chỉ phát URL sau duyệt. Làm một luồng ảnh dùng cho bìa và ảnh chèn; nếu chưa làm backend, ẩn các điều khiển ảnh trong editor.
23. **[U08] Lưu nháp tự động:** Trước mắt lưu nháp cục bộ theo user và bài, cho phép khôi phục/xóa, ghi rõ chỉ trên thiết bị này. Không hiện trạng thái "đã lưu" trên server; cần API nháp riêng nếu muốn đồng bộ đa thiết bị.
24. **[U09] Ảnh server/avatar thành viên:** `ServerResponse.groupImageUrl` đã có, dùng ảnh đó hoặc biểu tượng mặc định. Với nhóm avatar, có thể lấy vài thành viên từ endpoint `/servers/{id}/members` khi mở chi tiết; trên danh sách nhiều server, bỏ nhóm avatar cho đến khi có response tóm tắt để tránh N request.
25. **[U09] Số người cuộc gọi:** Lấy `participantCount` từ active call khi vào server; để hiện trên mọi thẻ danh sách, mở rộng API tổng quan đang gọi bằng count đã có ở `ActiveCallResponse`. Trong lúc chờ, chỉ hiện LIVE.
26. **[U09] Lời mời server:** Hiện tên server, email người mời và thời gian như dữ liệu hiện có; bỏ ảnh/số thành viên giả. Nếu thật sự cần ảnh và count, thêm chúng vào response lời mời từ server tương ứng.
27. **[U10/P01c] Header server/cuộc gọi:** Dùng ảnh `groupImageUrl` và dữ liệu active call hiện có (`startedAt`, `participantCount`) để hiện thời lượng/số người. Presence online dùng cơ chế **Redis presence** đã chốt ở mục Quyết định để hiển thị `"N đang online"` và chấm xanh thành viên; trước khi triển khai xong thì ghi `"N thành viên"`, không ghi `"N đang online"`.
28. **[U10] Ảnh/link đã chia sẻ:** Thêm endpoint phân trang liệt kê attachment và link theo server, từ toàn bộ lịch sử tin nhắn người xem được phép đọc; chỉ lúc đó gọi là toàn bộ. Trước mắt đổi nhãn thành "Trong tin nhắn đã tải".
29. **[U10] Tệp chat khác ảnh:** Ẩn nút tệp placeholder; giữ nút ảnh hoạt động. Nếu cần tệp, mở rộng allowlist, kiểm tra MIME/kích thước ở server, lưu và trả metadata + tải xuống có kiểm quyền, rồi mới bật UI.
30. **[U10] Sự kiện cuộc gọi trong chat:** Bỏ ô sự kiện minh họa. Nếu sản phẩm cần lịch sử cuộc gọi trong hội thoại, ghi start/end thành message hệ thống có thời gian và server ID, phân trang chung với chat; không tạo từ trạng thái LIVE hiện tại.
31. **[U11] Tìm người:** Giữ tìm chính xác email và sửa nhãn/placeholder cho đúng; tránh tìm theo tên/MSSV trước khi có chính sách quyền riêng tư, chống quét tài khoản và endpoint phù hợp. Danh sách đã mời chỉ hiển thị khi backend có API đọc invite theo server.
32. **[U12] Chọn loa:** Chỉ hiện bộ chọn nếu trình duyệt hỗ trợ liệt kê thiết bị và `setSinkId`; xử lý lỗi quyền/thiết bị rút ra và quay về loa mặc định. Không hứa hẹn lựa chọn loa trên trình duyệt không hỗ trợ.
33. **[U13] Tắt mic người khác:** Giữ đúng quyền backend: coordinator đang hiện diện. UI chỉ hiện nút theo quyền này và xử lý 403 nếu vai trò thay đổi; sửa mọi chữ "chủ server có thể tắt mic" để tránh kỳ vọng sai.
34. **[U14] Lọc tab thông báo:** Thêm tham số loại/trạng thái vào API danh sách, lọc trước phân trang và trả tổng số phù hợp; reset trang khi đổi tab. Bỏ lọc client trên một trang vì tạo danh sách thiếu.
35. **[U14] Đọc tất cả:** Thêm thao tác cập nhật tất cả thông báo chưa đọc của user hiện tại trong một lệnh, trả unread count mới; bật nút và cập nhật badge sau khi server xác nhận.
36. **[U14] Người gửi/hình thu nhỏ:** Trả display name và avatar công khai của actor khi được phép; nếu actor bị xóa/ẩn danh, dùng nhãn hệ thống. Thumbnail đối tượng chỉ thêm cho loại thông báo có media thật; bỏ hình giả.
37. **[U14] Trạng thái tài liệu:** Liên kết thông báo tới `/my-documents` với submission được chọn/highlight bằng ID; nếu trang đó không hỗ trợ ID, bỏ liên kết sâu và mở tab hiện có. Chỉ tạo trang submission riêng khi có tác vụ chi tiết cần xử lý.
38. **[U15] Ảnh hồ sơ:** Bật đổi avatar khi có upload ảnh, kiểm loại/kích thước, endpoint cập nhật và hiển thị ảnh trong `/me`; ảnh bìa chỉ triển khai nếu hồ sơ thực sự hiển thị bìa ở nơi khác. Bỏ nút bìa placeholder trong lúc chờ.
39. **[M01] Tìm kiếm admin:** Trước mắt đổi ô thành "Tìm tài khoản" và chỉ tìm trong danh sách tài khoản thật khi mục 43 có API; bỏ lời hứa tìm toàn hệ thống. Nếu cần tìm chung sau đó, làm endpoint theo từng loại kết quả và quyền admin, không lọc mock.
40. **[M01] Báo cáo chờ xử lý:** Gộp với mục 47/58: khi API báo cáo có thật, lấy count chờ xử lý và danh sách mới nhất từ server; trước đó ẩn badge/KPI/bảng mock, không dùng số minh họa.
41. **[M01] Tài khoản mới/biểu đồ:** Gộp với mục 58: chỉ thêm API aggregate theo ngày khi dashboard cần; định nghĩa rõ múi giờ và cửa sổ 7/14 ngày. Trước đó giữ "Chưa có dữ liệu" hoặc bỏ biểu đồ.
42. **[M01] Count sidebar:** Dùng một API thống kê admin trả tổng tài khoản/server/tài liệu theo định nghĩa trạng thái cụ thể; ẩn badge nếu API lỗi/chưa có, không tái dùng count một trang danh sách.
43. **[M02] Quản trị tài khoản:** Thêm API danh sách phân trang/tìm/lọc và cập nhật trạng thái với kiểm quyền, audit, quy tắc không tự khóa hoặc khóa admin cuối. Nối UI với ID thật, bỏ thao tác hàng loạt cho đến khi có yêu cầu và API an toàn; xóa dữ liệu mock khỏi màn quản trị.
44. **[M02] Loại/count nội dung:** Sau mục 43, trả loại tài khoản thật trong response và bật bộ lọc server-side. Count bài/tài liệu chỉ thêm bằng aggregate nếu thật sự dùng; trước đó bỏ cột thay vì dấu gạch trên toàn bảng.
45. **[M03] Danh sách server:** Thêm API admin phân trang với ID thật, tên, trạng thái, thành viên; nối UI và bỏ mock. Chỉ thêm last active/báo cáo/tin nhắn 30 ngày khi định nghĩa được sự kiện và nguồn đếm; hiện tại bỏ các cột placeholder.
46. **[M03] Khóa/mở khóa:** Sau mục 45, thêm API trạng thái admin với kiểm quyền, lý do và audit; xác định hành vi khi server bị khóa (đọc/chat/call/invite). Chỉ bật xóa với UUID thật và xác nhận rõ tác động; không gửi ID mock.
47. **[M04] Báo cáo:** Xây một luồng báo cáo chung cho các target được hỗ trợ, gồm tạo báo cáo, danh sách admin phân trang/lọc, xem chi tiết và xử lý; kiểm quyền và audit. Nối dashboard/M04/U06/U04 vào cùng nguồn, bỏ thay đổi trạng thái chỉ trong phiên.
48. **[M04] Bằng chứng/danh tính:** Lưu snapshot nội dung tại lúc báo cáo và ghi chú xử lý; count trùng tính theo target. Gỡ nội dung qua action kiểm quyền và audit. Danh tính bài ẩn danh chỉ xem qua quy trình reveal hiện có của forum, có lý do/audit; không đưa thẳng ID thật vào báo cáo thường.
49. **[U04] Thumbnail trang:** Dùng `pageCount` của mục 7 và thumbnail từng trang sinh server-side cho PDF đã xử lý; chọn trang đồng bộ viewer và "Trang x / y". Với DOCX/PPTX/TXT chưa chuyển sang preview phân trang, ẩn rail và chỉ hiện viewer/tải xuống.
50. **[U04] Lưu/báo cáo:** Cùng quyết định mục 11; một API lưu theo user và một luồng báo cáo chung mục 47, không xây hai phiên bản cho cùng màn.
51. **[U07] Hồ sơ tác giả cột phải:** Cùng mục 20; chỉ hiện trường công khai thật, ẩn khóa/ngành và count nếu chưa có API hoặc tác giả ẩn danh.
52. **[U09] Avatar thẻ server:** Cùng mục 24; bỏ avatar minh họa ở list cho tới khi có vài thành viên rút gọn trong response list, đã kiểm quyền và có avatar thật.
53. **[U10] Online/tìm chat:** Trạng thái `"N đang online"` và chấm xanh thành viên dùng **Redis presence** theo Quyết định (dùng `"N thành viên"` cho tới khi nối xong). Bổ sung tìm kiếm tin nhắn server-side theo server và từ khóa, phân trang, áp quyền xem và bỏ tin đã xóa trước khi bật nút tìm.
54. **[U10] Số tệp:** Cùng mục 28/29; chỉ hiện tổng đếm từ API attachment toàn lịch sử (phân biệt ảnh, tệp, link), không dùng số của tin nhắn đang tải.
55. **[U11] Tên/MSSV/link mời:** Cùng mục 31 cho tìm người. Link đã tạo phải có URL/token còn hiệu lực do backend trả cho người có quyền quản lý; nếu backend chỉ trả metadata, giữ nút sang tab Link mời và không dựng URL từ ID.
56. **[U12/U13] Thời lượng/avatar cuộc gọi:** Tính thời lượng từ `startedAt` khi có active call; lấy danh sách người từ `ActiveCallResponse`/LiveKit sau khi kết nối. Trước khi join chỉ hiện dữ liệu snapshot thật, không avatar minh họa.
57. **[U01] Bookmark/người tải tài liệu:** Bookmark bài cần nơi xem lại; nếu chưa có, bỏ nút. Nếu có, lưu theo user và trả trạng thái trong feed. Thẻ tài liệu ghi "Thư viện tài liệu" cho đến khi có người tải/uploader được phép công khai; không nhầm người tải với tác giả/người gửi.
58. **[M01] KPI/biểu đồ:** Cùng mục 40–42: một nguồn aggregate admin với các count và chuỗi ngày đã định nghĩa, dùng cho sidebar/KPI/biểu đồ; giữ trạng thái không có dữ liệu, không sinh số demo.
59. **[M07] Nguồn tag:** Chỉ hiển thị "AI gợi ý" nếu backend thật sự lưu nguồn tạo; nếu không, bỏ cột "Tạo bởi". Nếu thêm `source`, gán lúc tạo tag ở mọi luồng admin/AI và giữ giá trị `UNKNOWN` cho dữ liệu cũ, không suy đoán theo tên tag.
60. **[M07] Danh mục collection:** Vì mô hình hiện chỉ có collection và tag, đổi tiêu đề cột thành "Tag"; không gọi tag là môn học/danh mục nếu chưa có taxonomy cấp đó.
61. **[M07] Hơn 100 mục:** Dùng phân trang hoặc tìm kiếm server-side cho cả collection và tag, giữ bộ lọc khi chuyển trang; không coi `size=100` là toàn bộ dữ liệu và không tìm client trên một trang.
62. **[M05] Gợi ý AI từng dòng:** Không dùng collection đã gắn như gợi ý. Nếu cần cột này, trả tóm tắt gợi ý của lần phân loại mới nhất từ backend kèm trạng thái; nếu không, đổi cột thành "Collection hiện tại" hoặc bỏ cột.
63. **[M05] Số trang:** Dùng `pageCount` metadata từ mục 7/12 trong `DocumentSubmissionResponse`; tài liệu chưa trích được hiển thị "—" với lý do phù hợp, không gán 0.
64. **[M06] Số trang:** Cùng nguồn `pageCount` mục 63; nếu chưa có, chỉ hiển thị kích thước, bỏ phần "· —".
65. **[M06] Danh mục cuối cùng:** Giữ cấu trúc collection + tag hiện có và bỏ ô "Danh mục"; không tạo trường thứ ba chỉ để khớp ảnh thiết kế.

- **[M09] Gửi thông báo:** API hiện chỉ gửi nội dung tối đa 255 ký tự cho một UUID; cần API gửi toàn bộ/theo nhóm, lọc đối tượng, đếm người nhận và hỗ trợ tiêu đề cùng nội dung 500 ký tự. Các lựa chọn chưa hỗ trợ đang bị khóa.
