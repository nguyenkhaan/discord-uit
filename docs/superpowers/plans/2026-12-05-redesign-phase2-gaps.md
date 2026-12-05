# UI Redesign — Phase 2 gaps

Ghi các phần thiếu dữ liệu hoặc endpoint theo định dạng: `- [Uxx] <khối UI> — cần <dữ liệu/endpoint> — hiện tại: <cách đang hiển thị>`.

1. - [U01/Shell] Chủ đề theo dõi (sidebar) — cần API chủ đề người dùng theo dõi — hiện tại: hiển thị tối đa ba chủ đề phổ biến.
2. - [A05] Chi tiết lời mời — `InviteLinkService` đang trả raw MinIO key cho `groupImageUrl` (chưa ký presigned URL) và chưa trả người mời, mô tả server, số thành viên — hiện tại: ảnh server lỗi/placeholder, chỉ hiện tên server và thông tin link cơ bản.
3. - [U01] Tiếp tục xem — cần lịch sử xem và tiến độ tài liệu — hiện tại: trạng thái rỗng.
4. - [U01] Danh sách người trong hàng story — cần dữ liệu thành viên chung server và trạng thái online — hiện tại: chỉ hiển thị server.
5. - [U01] Chi tiết cuộc gọi trực tiếp — cần thời lượng, số người, thành viên và người chia sẻ màn hình — hiện tại: chỉ hiển thị server đang gọi.
6. - [U01] Hình ảnh bài viết trong feed — cần dữ liệu ảnh đính kèm bài viết — hiện tại: hiển thị nội dung văn bản.
7. - [U01] Lưu bài viết (bookmark) và người chia sẻ tài liệu trong feed — cần API bookmark và tên người tải lên công khai — hiện tại: nút lưu bị khoá, thẻ tài liệu hiển thị "Thư viện tài liệu".
8. - [U02] Thumbnail, người chia sẻ và số trang tài liệu — cần API cung cấp ảnh xem trước, người tải lên và `pageCount` — hiện tại: thumbnail minh họa chung, không hiển thị người chia sẻ hoặc số trang.
9. - [U03] Ảnh bìa bộ sưu tập, số môn học và số tài liệu có đáp án — `Collection` chưa có ảnh bìa và mô hình môn học/đáp án — hiện tại: ảnh placeholder, tự đếm `có đáp án` phía client theo tag `co-dap-an` trên tối đa 100 tài liệu.
10. - [U03] Sắp xếp theo lượt tải — cần API ghi nhận và sắp xếp theo số lượt tải — hiện tại: nút "Tải nhiều" bị khoá.
11. - [U04] Người chia sẻ, số trang và lượt tải — cần dữ liệu trong API chi tiết tài liệu — hiện tại: không hiển thị.
12. - [U04] Cột thumbnail các trang và "Trang x / y" — cần trình xem PDF hỗ trợ điều hướng trang (`pdfjs-dist`) và `pageCount` — hiện tại: `<iframe />` tràn viền không có cột trang.
13. - [U04] Lưu tài liệu và báo cáo tài liệu — cần API lưu/báo cáo từ trang tài liệu — hiện tại: cả hai nút đang bị khoá.
14. - [U05] Số trang tệp đang tải lên — cần trích số trang ở pipeline xử lý sau khi tải lên — hiện tại: chỉ hiển thị dung lượng và loại tệp.
15. - [U05] Giới hạn tệp — thiết kế ghi "PDF, DOCX · tối đa 20 MB", backend/validate hiện cho PDF, DOCX, PPTX, TXT tối đa 5 MB — hiện tại: hiển thị đúng giới hạn thật 5 MB.
16. - [U06/U01] Số vote và ảnh trên thẻ bài viết — cần `reactions` (kèm trạng thái vote của người xem) và ảnh bìa trong `ForumPostSummaryResponse` — hiện tại: nút vote dẫn vào bài viết để bình chọn, không hiện số; không có ảnh.
17. - [U06/U01/U07] Báo cáo bài viết — cần API báo cáo nội dung — hiện tại: nút báo cáo bị khoá.
18. - [U06] Tab "Chưa có trả lời" — cần API lọc bài chưa có bình luận (`commentCount = 0`) trước phân trang — hiện tại: lọc phía client trên các trang đã tải.
19. - [U06] Thống kê "Bài của tôi" — cần endpoint đếm bài của tôi theo trạng thái — hiện tại: đếm trên trang đầu của danh sách bài của tôi.
20. - [U06] "Bài viết gần đây" — chưa có lịch sử xem phía server — hiện tại: lưu trong trình duyệt (localStorage `uitc-forum-recent`).
21. - [U07] Ảnh bìa bài viết — cần dữ liệu ảnh bìa từ API bài viết — hiện tại: hình placeholder theo thiết kế.
22. - [U07] Hồ sơ tác giả công khai (cột phải) — cần API hồ sơ công khai và thống kê số bài viết/bình luận công khai — hiện tại: chỉ tên/biệt danh và nhãn thành viên.
23. - [U07] Bài liên quan — đang lấy bài đã duyệt cùng chủ đề đầu tiên nhưng hiển thị nhãn "Bài liên quan" và thumbnail placeholder — hiện tại: đã loại bài hiện tại và bài chưa duyệt.
24. - [U08] Ảnh bìa và ảnh chèn trong bài — cần hỗ trợ tải ảnh và lưu dữ liệu media cho bài viết — hiện tại: ảnh bìa là placeholder, chưa thể chèn ảnh.
25. - [U08] Lưu nháp tự động — chưa có API lưu nháp — hiện tại: hiển thị trạng thái chưa hỗ trợ.
26. - [U09] Ảnh bìa server và avatar các thành viên trên thẻ server — API danh sách chỉ trả `groupImageUrl` và số thành viên — hiện tại: ảnh bìa và nhóm avatar là placeholder.
27. - [U09] Số người trong cuộc gọi — API tổng quan chỉ trả danh sách server đang gọi, chưa có số người — hiện tại: hiện LIVE và nút tham gia khi có cuộc gọi, chưa hiện số người.
28. - [U09] Lời mời server — `MyDirectInviteResponse` chỉ trả tên server, email người mời và thời gian, không có ảnh server hoặc số thành viên — hiện tại: dùng placeholder.
29. - [U10/P01c] Header server, trạng thái online, tìm tin nhắn và cuộc gọi — thiếu presence online (`"N đang online"`), thiếu API tìm tin nhắn server-side; header/panel chưa gọi `useActiveCall` để hiện thời lượng/số người gọi — hiện tại: hiển thị `"N thành viên"`, nút tìm bị khoá, ảnh bìa placeholder.
30. - [U10] Ảnh, tệp và link đã chia sẻ toàn lịch sử — chưa có API liệt kê/đếm attachment và link toàn lịch sử chat — hiện tại: chỉ tổng hợp từ các tin nhắn đã tải.
31. - [U10] Tệp đính kèm khác ảnh trong chat — chat hiện chỉ hỗ trợ PNG, JPEG, WEBP — hiện tại: nút đính kèm tệp là placeholder, nút ảnh vẫn hoạt động.
32. - [U10] Sự kiện hệ thống cuộc gọi trong hội thoại — chưa ghi/hiển thị sự kiện bắt đầu và kết thúc cuộc gọi trong lịch sử chat — hiện tại: chưa hiển thị.
33. - [U11] Tìm người theo tên/MSSV và link mời đã tạo — API chỉ tra cứu chính xác theo email; link mời lưu dạng hash SHA-256 một chiều nên không dựng lại được URL sau khi tạo — hiện tại: tìm theo email, tóm tắt link mời kèm nút sang tab Link mời.
34. - [U12] Chọn loa đầu ra — phụ thuộc trình duyệt hỗ trợ `setSinkId`; giao diện hiện luôn hiển thị ô chọn loa kể cả trên trình duyệt không hỗ trợ.
35. - [U13] Quyền tắt mic — backend chỉ cho người điều phối cuộc gọi đang hiện diện, không dựa trên vai trò chủ server — hiện tại: chỉ hiện điều khiển khi đủ quyền, nhưng còn một số câu chữ ghi "người chủ" / "người khởi tạo".
36. - [U12/U13] Hiển thị thành viên và ảnh server ở sảnh/phòng gọi — `ActiveCallResponse` đã có `participants` nhưng `CallLobby` chưa hiển thị; `CallLobby`/`CallRoomPage`/`ServerInviteModal` còn dùng placeholder thay vì `server.groupImageUrl`.
37. - [U14] Lọc thông báo theo tab — API chỉ hỗ trợ phân trang, chưa lọc theo loại hoặc trạng thái — hiện tại: lọc trong trang đã tải nên phân trang theo tab không chính xác.
38. - [U14] Đánh dấu tất cả đã đọc — chưa có API tương ứng — hiện tại: nút placeholder bị vô hiệu hóa.
39. - [U14] Tên, ảnh người gửi và hình thu nhỏ đối tượng — API thông báo chỉ trả `actorUserId` và `relatedEntityId` — hiện tại: dùng avatar và hình minh họa placeholder.
40. - [U14] Thông báo trạng thái tài liệu — API chỉ trả ID submission, chưa có hỗ trợ highlight submission tại `/settings?tab=documents` — hiện tại: liên kết chung đến tab Tài liệu của tôi.
41. - [U15] Đổi ảnh bìa và ảnh đại diện hồ sơ — `UserAccount` chưa có `avatarUrl`/`coverImageUrl` và chưa có API tải lên/cập nhật — hiện tại: hiển thị placeholder và nút bị vô hiệu hóa.
42. - [M01] Tìm kiếm admin toàn hệ thống — chưa có API tìm chung — hiện tại: `HeaderSearch` chuyển từ khóa đến `/admin/accounts?q=` và lọc trên dữ liệu mock.
43. - [M01] KPI tổng quan, báo cáo chờ xử lý, đăng ký 7 ngày và count sidebar — chưa có API thống kê admin — hiện tại: sidebar dùng số báo cáo mock (`12`), KPI/bảng báo cáo/biểu đồ dùng placeholder `"—"`.
44. - [M02] Danh sách và quản trị tài khoản toàn hệ thống — chưa có API danh sách/cập nhật trạng thái admin và chưa có số bài/tài liệu theo user — hiện tại: dữ liệu mock (lệch enum với `UserAccount` thật), thao tác hàng loạt bị khóa.
45. - [M03] Danh sách và quản trị trạng thái server toàn hệ thống — chưa có API danh sách server admin và khóa/mở khóa từ admin (`ServerStatus` cũng chưa chặn chat/invite ở backend) — hiện tại: dữ liệu mock (lệch enum với `Server` thật), nút khóa/xóa bị vô hiệu hóa.
46. - [M04] Danh sách và xử lý báo cáo vi phạm toàn hệ thống — đã có entity JPA `Report`/`ReportEvidence` nhưng chưa có repository/service/controller — hiện tại: dùng dữ liệu mock, nút gỡ nội dung và xem danh tính bị vô hiệu hóa.
47. - [M05] Cột "Gợi ý phân loại" theo từng dòng — `DocumentSubmissionResponse` chưa trả gợi ý AI — hiện tại: hiển thị tên collection đang gắn, hoặc `"—"`.
48. - [M05/M06] Số trang tài liệu (`pageCount`) — `DocumentSubmissionResponse` chưa có số trang — hiện tại: hiển thị `"—"` kèm chú thích `"API chưa trả số trang"`.
49. - [M06] Ô "Danh mục" trong Phân loại cuối cùng — API chỉ có collection và tag — hiện tại: đã bỏ ô này, danh mục thể hiện qua tag.
50. - [M07] Cột "Tạo bởi" của tag — `Tag` và `TagResponse` chưa có trường nguồn tạo — hiện tại: hiển thị placeholder `"Chưa rõ"`.
51. - [M07] Cột "Danh mục" của collection — API chỉ có `tagSlugs` — hiện tại: tiêu đề vẫn ghi `"Danh mục"`, hiển thị tên các tag dạng `"A, B, +N"`.
52. - [M07] Phân trang và tìm kiếm server-side cho collection/tag (> 100 mục) — backend `AdminTaxonomyController` đã hỗ trợ `page`, `size`, `query`, nhưng frontend đang hardcode `size=100` và lọc tag phía client.
53. - [M09] Gửi thông báo quản trị — `POST /admin/notifications/messages` hiện chỉ nhận 1 `recipientUserId` và `content` tối đa 255 ký tự (không có `title`, gửi theo nhóm/tất cả hoặc đếm người nhận) — hiện tại: các lựa chọn chưa hỗ trợ đang bị khóa.

## Quyết định

- Header điện thoại thêm avatar để truy cập hồ sơ, đăng xuất, tạo mới và đổi giao diện; `/documents` và `/servers/:serverId` đã dùng header điện thoại riêng qua `hasOwnMobileHeader`.
- U05 bỏ ô Slug (không có trong thiết kế); slug do backend sinh vì trường này tuỳ chọn.
- Khung nội dung desktop của các màn hình rộng tối đa 1440px; chữ và component có thể lớn hơn HTML một chút cho desktop.
- U06 aside làm theo thiết kế (Bài của tôi + Bài viết gần đây); chủ đề phổ biến hiển thị thành hàng chip phía trên, bỏ cột lọc cũ; từ khoá tìm qua header (`/forum?q=`).
- Pill vote (`ForumReactionButtons`) hiển thị điểm = thích − không thích; số thích/không thích riêng nằm trong `aria-label`.
- Rà soát Task 1–24 theo `docs/html`: thumbnail tài liệu dùng chung `DocumentPageThumb` (4 kiểu trang), card/bảng/nút theo `.card`, `.tbl`, `.btn`, `.act`; trang cuộc gọi U13 luôn ở theme tối.
- M07 dùng hai bảng Collections/Tags cạnh nhau giới hạn chiều cao theo phần màn hình còn lại và cuộn độc lập; tag chưa dùng hiện nút "Xóa", bấm tên tag để sửa.
- M05 dùng tab trạng thái có badge đếm + bộ lọc Collection/Tag; "Xuất CSV" xuất đúng danh sách đang lọc.
- M06 dùng bố cục hai cột toàn màn hình (`xl+`), khung preview giãn tới 1040px; gộp gợi ý AI và form phân loại vào một panel; lý do từ chối nhập ngay trên sidebar.
- **Presence / trạng thái online dùng Upstash Redis + Socket.IO** (không ghi heartbeat online vào PostgreSQL, không thêm container Redis vào `docker-compose.yaml`):
  - **Dùng chung Upstash Redis (HTTP REST)** đã cấu hình sẵn ở `app/backend` (`UpstashRedisConfig` / `RedisService`) cho cả Spring Boot và `app/realtime-gateway`; bổ sung lệnh `MGET`/pipeline trên Upstash REST để đọc hàng loạt nhanh.
  - Mở kết nối Socket.IO ở cấp xác thực (`AuthGuardLayout` hoặc provider theo auth, **không** chỉ trong `AppShell`) để giữ trạng thái online cả khi ở Call Room (`/servers/:serverId/call`), `/invite/:token` và `/admin/*`. Sửa `useServerChat` chỉ `server-leave` khi rời phòng chat, không `socket.disconnect()` singleton chung.
  - `realtime-gateway` theo dõi đa tab theo `Set<socketId>` cho từng `userId`, lưu trạng thái lên Upstash Redis kèm TTL ~60 giây (gia hạn theo heartbeat ~25–30 giây chống online ma khi crash) và grace period 5–10 giây khi về 0 socket chống nhấp nháy lúc F5.
  - Bổ sung internal endpoint phía Spring trả danh sách `serverId` của user để gateway broadcast `presence:changed` giới hạn đúng các server chung; Spring Boot đọc trực tiếp trạng thái online từ Upstash Redis (`MGET`/pipeline) có kiểm quyền theo server để phục vụ **[U01]** hàng story thành viên và **[U10/P01c]** `"N đang online"` + chấm xanh thành viên.
- **Chuẩn hoá Domain Model Admin theo entity backend thật** (xóa dần mock ở Phase 2):
  - **M02 Tài khoản:** bám theo `UserAccount` thật (`systemRole: USER | ADMIN`, `accountType: PERSONAL | UIT`, `accountStatus: UNVERIFIED | ACTIVE | BANNED`); bỏ các giá trị chỉ có ở mock (`LECTURER`, `WARNED`, `studentCode`).
  - **M03 Server:** bám theo `Server` thật (`ServerStatus: ACTIVE | LOCKED | CLOSED`); bỏ các giá trị chỉ có ở mock (`SUSPENDED`, `category`); đồng thời cưỡng chế `LOCKED`/`CLOSED` thống nhất ở backend cho chat, cuộc gọi và lời mời.
  - **M04 Báo cáo:** dùng lại entity JPA `Report` và `ReportEvidence` có sẵn (`ReportStatus: OPEN | IN_REVIEW | RESOLVED | DISMISSED`, `ReportTargetType: FORUM_POST | DOCUMENT | COMMENT | CHAT_MESSAGE | SERVER | USER_ACCOUNT | CALL_BEHAVIOR`) cùng các action gỡ nội dung và reveal danh tính đã có audit.
- **Quy ước kỹ thuật cho Tài liệu, Cuộc gọi và Link mời ở Phase 2:**
  - Thống nhất gọi `uploadedBy`/`submittedBy` là **"Người chia sẻ"** (không nhầm với tác giả gốc của tài liệu) xuyên suốt U01, U02, U04.
  - Tách riêng `/preview-url` (inline, không cộng lượt tải) khỏi `/download-url` (attachment, cộng `downloadCount`) để lượt mở xem trước không bị tính nhầm là lượt tải.
  - Trích `pageCount` từ `app/ai` (`text_extractors.py`, đã có sẵn cho PDF/TXT và bổ sung đếm slide/trang cho PPTX/DOCX) truyền qua `ClassificationCompletedEvent` lưu vào DB; cột thumbnail từng trang PDF trên U04 render phía client bằng `pdfjs-dist` từ Blob PDF đã tải (chỉ lưu 1 ảnh bìa trang 1 cho U02 nếu cần, không đẩy hàng chục ảnh trang lẻ lên MinIO).
  - Overview cuộc gọi đang diễn ra (U01/U09) đọc `startedAt`/`participantCount` từ Postgres (`CallSession`/`CallParticipation`), không gọi LiveKit RPC N lần mỗi lần tải trang.
  - Link mời (A05/U11): sửa `InviteLinkService` ký presigned URL cho `groupImageUrl`; giữ bảo mật SHA-256 `tokenHash` một chiều (chỉ trả URL đầy đủ 1 lần khi tạo link, không dựng lại URL từ hash).

### Hướng xử lý từng gap

Các số thứ tự dưới đây khớp 1-1 với 53 dòng gap ở phía trên. Đây là quyết định cho kế hoạch triển khai Phase 2. Với phần quyết định **Bỏ**, gỡ bỏ nhãn/khối UI tương ứng để không còn dữ liệu minh họa hoặc điều khiển chết.

1. **[U01/Shell] Chủ đề theo dõi:** Đổi nhãn ở `AppSidebar` thành **"Chủ đề phổ biến"** (đã liên kết sẵn tới `/forum?topic=...`). Chưa làm theo dõi chủ đề ở Phase 2; chỉ bổ sung khi có đủ nút Theo dõi/Bỏ theo dõi, bảng quan hệ user–topic và API đọc danh sách.
2. **[A05] Chi tiết lời mời:** Sửa `InviteLinkService` ký presigned URL cho `groupImageUrl`, đồng thời bổ sung `description`, `memberCount` và tên người tạo link (từ `ServerInvite.createdBy`, ẩn email nếu không được công khai) vào `InviteLinkDetailsResponse`; bỏ ảnh bìa placeholder cứng trên `InviteJoinCard`.
3. **[U01] Tiếp tục xem:** **Bỏ ở Phase 2** — xóa hoàn toàn chức năng và khối UI "Tiếp tục xem" khỏi trang chủ.
4. **[U01] Hàng story:** Dùng cơ chế **Redis presence** đã chốt ở phần Quyết định (Spring đọc trạng thái online từ Redis theo quyền thành viên server chung + cập nhật realtime qua Socket.IO) và avatar thật từ mục 41 để hiển thị hàng server + thành viên đang online.
5. **[U01] Cuộc gọi trực tiếp:** Mở rộng `HomeOverviewResponse` bằng `startedAt` và `participantCount` đọc từ Postgres (`CallSession`/`CallParticipation`) để tránh gọi LiveKit RPC N lần; khi cần danh sách chi tiết thành viên/người chia sẻ màn hình, đọc từ endpoint active call của server đó.
6. **[U01] Ảnh bài viết trong feed:** Dùng thumbnail ảnh bìa từ luồng upload media diễn đàn (mục 24) khi bài có media đã duyệt; ẩn vùng ảnh nếu bài chỉ có văn bản.
7. **[U01] Bookmark và người chia sẻ tài liệu:** Hiển thị tên công khai của người chia sẻ tài liệu từ `uploadedBy` (thống nhất nhãn "Người chia sẻ" với mục 8, 11). **Bỏ Lưu/Bookmark ở Phase 2** — gỡ nút Bookmark bị khóa khỏi thẻ bài viết trên U01.
8. **[U02] Thumbnail, người chia sẻ và số trang tài liệu:** Lưu `pageCount` từ pipeline `app/ai` vào DB và trả kèm tên công khai người chia sẻ trong danh sách tài liệu công khai; tài liệu chưa xử lý xong hoặc không có ảnh bìa dùng biểu tượng theo loại tệp.
9. **[U03] Thống kê bộ sưu tập:** `Collection` không có `groupImageUrl`, giữ nền/biểu tượng cố định. Bỏ chỉ số "số môn học" và thống nhất bỏ hoặc gắn định nghĩa server-side rõ ràng cho "có đáp án" thay vì tự đếm tag `co-dap-an` trên 100 mục ở client.
10. **[U03] Sắp xếp theo lượt tải:** Tách `/preview-url` khỏi `/download-url`, ghi nhận `downloadCount` trên lượt tải thật và hỗ trợ sort theo lượt tải trên toàn tập kết quả ở server rồi bật nút "Tải nhiều".
11. **[U04] Người chia sẻ, số trang và lượt tải:** Dùng chung `pageCount`, tên người chia sẻ (mục 8) và `downloadCount` thật (mục 10) trong API chi tiết tài liệu.
12. **[U04] Cột thumbnail các trang và "Trang x / y":** Chuyển trình xem PDF trên U04 sang `pdfjs-dist` phía client để render cột thumbnail từng trang và đồng bộ `"Trang x / y"` trực tiếp từ Blob PDF đã tải (kết hợp `pageCount` từ mục 8); với DOCX/PPTX/TXT giữ viewer hiện tại và ẩn rail trang.
13. **[U04] Lưu và báo cáo tài liệu:** Nút **Báo cáo** nối vào hệ thống báo cáo vi phạm chung (mục 46). **Bỏ Lưu tài liệu ở Phase 2** — gỡ nút Bookmark bị khóa khỏi U04.
14. **[U05] Số trang tệp tải lên:** Không trích số trang phía client trước khi upload; server trích `pageCount` sau xử lý (mục 8).
15. **[U05] Giới hạn tệp:** Giữ nguyên ràng buộc đang chạy **PDF, DOCX, PPTX, TXT · tối đa 5 MB**; cập nhật tài liệu thiết kế từ 20 MB về 5 MB.
16. **[U06/U01] Số vote và ảnh trên thẻ bài viết:** Bổ sung tổng điểm reaction (`likeCount`, `dislikeCount`, `myReaction`) và thumbnail ảnh bìa (từ mục 24) vào `ForumPostSummaryResponse` để bật vote trực tiếp ngay trên danh sách diễn đàn (U06) và feed trang chủ (U01).
17. **[U06/U01/U07] Báo cáo bài viết:** Nối nút báo cáo trên thẻ bài (U01, U06) và chi tiết bài (U07) vào hệ thống báo cáo vi phạm chung (mục 46) với kiểm tra chống gửi trùng.
18. **[U06] Tab "Chưa có trả lời":** Thêm tham số lọc `unanswered=true` (`commentCount = 0`) vào truy vấn server trước phân trang.
19. **[U06] Thống kê "Bài của tôi":** Bổ sung endpoint đếm số bài của tôi theo trạng thái (tương tự `ForumPostStatusCountResponse` của admin) để hiển thị chính xác độc lập với phân trang.
20. **[U06] Bài viết gần đây:** Giữ `localStorage` và ghi rõ "Gần đây trên thiết bị này"; tự lọc bỏ bài đã xóa/không còn quyền xem khi mở.
21. **[U07] Ảnh bìa bài viết:** Hiển thị ảnh bìa thật từ luồng media diễn đàn (mục 24); ẩn khung ảnh nếu bài không có ảnh bìa (không hiện placeholder giả).
22. **[U07] Hồ sơ tác giả công khai:** **Làm ở Phase 2** — bổ sung API trả thông tin công khai của tác giả (tên, avatar từ mục 41, số bài viết công khai, số bình luận công khai); bài ẩn danh chỉ hiện biệt danh và không liên kết hay suy ra tài khoản thật.
23. **[U07] Bài liên quan:** Giữ truy vấn cùng chủ đề đã có (đã loại bài hiện tại và bài chưa duyệt), đổi tiêu đề thành **"Cùng chủ đề"** và dùng ảnh bìa thật (mục 24) hoặc ẩn thumbnail khi bài không có ảnh.
24. **[U08] Ảnh bìa và ảnh chèn trong bài:** **Làm ở Phase 2** — xây luồng upload media dùng chung cho diễn đàn (ảnh bìa + ảnh chèn trong nội dung bài), kiểm tra định dạng/dung lượng/quyền sở hữu, gắn với bài viết và cấp presigned URL cho bài đã duyệt.
25. **[U08] Lưu nháp tự động:** Lưu nháp cục bộ theo user và bài (`localStorage`), cho phép khôi phục/xóa, ghi rõ chỉ lưu trên thiết bị này.
26. **[U09] Ảnh server và avatar thành viên:** Dùng `groupImageUrl` thật (hoặc biểu tượng mặc định); mở rộng response danh sách server trả tối đa vài thành viên rút gọn (tên + avatar từ mục 41) để tránh N request khi hiển thị nhóm avatar trên thẻ.
27. **[U09] Số người trong cuộc gọi:** Dùng `participantCount` từ API overview cuộc gọi đã mở rộng ở mục 5 (đọc từ Postgres) để hiện số người ngay trên thẻ danh sách server.
28. **[U09] Lời mời server:** Mở rộng `MyDirectInviteResponse` bằng `groupImageUrl` (đã ký presigned URL) và `memberCount` của server được mời; bỏ ảnh placeholder giả.
29. **[U10/P01c] Header server, online, tìm chat và cuộc gọi:** Dùng `groupImageUrl` và gọi `useActiveCall(serverId)` (hoặc overview mục 5) để hiện thời lượng/số người gọi; hiển thị `"N đang online"` và chấm xanh thành viên qua **Redis presence** (phần Quyết định); bổ sung API tìm kiếm tin nhắn server-side theo server và từ khóa (phân trang, áp quyền xem, bỏ tin đã xóa) để bật nút tìm.
30. **[U10] Ảnh, tệp và link đã chia sẻ toàn lịch sử:** **Làm ở Phase 2** — bổ sung API phân trang và thống kê tổng số ảnh, tệp (PDF/TXT/DOCX) và link từ toàn bộ lịch sử tin nhắn của server theo quyền đọc của user.
31. **[U10] Tệp đính kèm khác ảnh trong chat:** **Làm ở Phase 2** — mở rộng allowlist đính kèm chat thêm **PDF, TXT, DOCX** (ngoài PNG, JPEG, WEBP), kiểm tra MIME/dung lượng phía server, trả metadata tên/kích thước/loại tệp + URL tải xuống có kiểm quyền và bật nút đính kèm tệp trên composer.
32. **[U10] Sự kiện hệ thống cuộc gọi trong hội thoại:** **Làm ở Phase 2** — ghi nhận sự kiện bắt đầu/kết thúc cuộc gọi thành message hệ thống trong lịch sử chat của server (phân trang chung với tin nhắn thường).
33. **[U11] Tìm người và link mời đã tạo:** Giữ tìm chính xác theo email (bảo vệ quyền riêng tư, chống quét tài khoản); giữ bảo mật SHA-256 `tokenHash` một chiều cho link mời (chỉ sao chép URL 1 lần lúc tạo hoặc tạo link mới) và bổ sung danh sách lời mời trực tiếp đã gửi của server nếu cần quản lý.
34. **[U12] Chọn loa đầu ra:** Kiểm tra `'setSinkId' in HTMLMediaElement.prototype`; chỉ hiển thị bộ chọn loa khi trình duyệt hỗ trợ và xử lý fallback về loa mặc định khi thiết bị bị rút ra hoặc lỗi quyền.
35. **[U13] Quyền tắt mic:** Giữ đúng quyền backend (người điều phối cuộc gọi đang hiện diện), xử lý 403 nếu vai trò thay đổi, và sửa thống nhất các câu chữ còn ghi `"người chủ"` / `"người khởi tạo"` thành `"người điều phối"`.
36. **[U12/U13] Hiển thị thành viên và ảnh server ở cuộc gọi:** Hiển thị `activeCall.participants` (đã có trong `ActiveCallResponse`) ngay ở `CallLobby` (dùng avatar thật từ mục 41 nếu có); thay placeholder bằng `server.groupImageUrl` thật ở `CallLobby`, `CallRoomPage` và `ServerInviteModal`.
37. **[U14] Lọc thông báo theo tab:** Thêm tham số lọc loại/trạng thái (`tab` / `unreadOnly` / `kinds`) vào API danh sách thông báo để lọc trước phân trang và trả tổng số chính xác.
38. **[U14] Đánh dấu tất cả đã đọc:** Bổ sung endpoint đánh dấu tất cả thông báo chưa đọc của user hiện tại trong một lệnh, trả về `unreadCount = 0` và bật nút trên UI.
39. **[U14] Người gửi và hình thu nhỏ thông báo:** Trả display name và avatar công khai của actor (từ mục 41) khi được phép (dùng nhãn hệ thống nếu ẩn danh/đã xóa); chỉ hiển thị thumbnail với thông báo có media thật, bỏ hình minh họa giả.
40. **[U14] Thông báo trạng thái tài liệu:** Liên kết tới `/settings?tab=documents&submissionId=<id>` và highlight đúng mục submission tương ứng trong `MyDocumentsTab`.
41. **[U15] Ảnh bìa và ảnh đại diện hồ sơ:** **Làm ở Phase 2** — bổ sung cột `avatarUrl`, `coverImageUrl` trên `UserAccount`, API upload/cập nhật ảnh đại diện và ảnh bìa (kiểm tra định dạng/dung lượng, trả presigned URL trong `/me` và các response công khai), và bật 2 nút chỉnh sửa trên `ProfileHeader`.
42. **[M01] Tìm kiếm admin:** Đổi ô tìm kiếm trên `AdminHeader` thành **"Tìm tài khoản"** và nối với API tìm kiếm tài khoản thật ở mục 44 (bỏ lời hứa tìm toàn hệ thống khi chưa cần).
43. **[M01] KPI tổng quan, đăng ký 7 ngày và count sidebar:** **Làm ở Phase 2** — xây API thống kê admin trả tổng tài khoản/server/tài liệu (cho sidebar), số báo cáo chờ xử lý (từ mục 46), **số tài khoản mới và chuỗi biểu đồ người dùng đăng ký 7 ngày** (theo múi giờ `Asia/Ho_Chi_Minh`); **bỏ** biểu đồ nội dung 14 ngày khỏi UI và xóa số báo cáo mock ở sidebar.
44. **[M02] Quản trị tài khoản:** **Làm ở Phase 2** — xây API danh sách phân trang/tìm/lọc theo `UserAccount` thật (`systemRole`, `accountType`, `accountStatus`), trả thêm **số bài viết và số tài liệu** của mỗi user, và API cập nhật trạng thái (khóa/mở khóa, chặn tự khóa và chặn khóa admin cuối, có audit); xóa toàn bộ `mockUsers` và bỏ thao tác hàng loạt.
45. **[M03] Quản trị server:** **Làm ở Phase 2** — xây API danh sách server admin phân trang với UUID thật và API khóa/mở khóa (`ACTIVE`/`LOCKED`/`CLOSED`, có lý do + audit + cưỡng chế backend ở chat/call/invite); **bỏ** các cột/chỉ số phụ không làm (`hoạt động gần nhất`, `số báo cáo`, `tin nhắn 30 ngày`, `category`) và xóa `mockServers`.
46. **[M04] Báo cáo vi phạm:** **Làm ở Phase 2** — hoàn thiện repository/service/controller trên entity `Report`/`ReportEvidence` có sẵn (tạo báo cáo từ U04/U06/U07, danh sách admin phân trang/lọc, snapshot nội dung, đếm báo cáo trùng, ghi chú xử lý, gỡ nội dung tái sử dụng các action admin hiện có, xem danh tính ẩn danh qua `AdminForumIdentityController` có audit); xóa `mockReports`.
47. **[M05] Cột "Gợi ý phân loại":** **Làm ở Phase 2** — trả tóm tắt gợi ý phân loại AI mới nhất (cùng trạng thái xử lý) trong danh sách tài liệu admin; bổ sung phân trang server-side cho `GET /admin/documents/submissions` nếu cần.
48. **[M05/M06] Số trang tài liệu:** Dùng chung `pageCount` từ mục 8 trong `DocumentSubmissionResponse`; hiển thị số trang trên cả M05 và M06 (tài liệu chưa trích được hiển thị `"—"`).
49. **[M06] Ô "Danh mục":** Giữ cấu trúc `collection` + `tag` hiện có và không thêm ô `"Danh mục"`.
50. **[M07] Cột "Tạo bởi" của tag:** **Bỏ ở Phase 2** — gỡ cột `"Tạo bởi"` khỏi bảng `AdminTagsCard` (không cần thêm trường `source` vào `Tag`).
51. **[M07] Cột "Danh mục" của collection:** Đổi tiêu đề cột ở `AdminCollectionsCard` từ `"Danh mục"` thành **"Tag"** cho khớp đúng dữ liệu `tagSlugs`.
52. **[M07] Hơn 100 collection/tag:** Chỉ cần nối frontend `AdminDocumentsPage`/`AdminTagsCard` sang phân trang và tìm kiếm `query` server-side mà `AdminTaxonomyController` **đã hỗ trợ sẵn** (bỏ hardcode `size=100` và lọc tag client-side).
53. **[M09] Gửi thông báo quản trị:** **Giữ gọn gửi cho 1 người dùng cụ thể** theo API `POST /admin/notifications/messages` hiện có (255 ký tự, không thêm gửi toàn bộ/theo nhóm hay cột `title`). Bỏ các lựa chọn/ô đang bị khóa (`Tất cả`, `Theo nhóm`, `Loại tài khoản`, `Trạng thái`, `Tiêu đề`) khỏi `AdminNotificationForm` và sửa lỗi class `text-positive`/`text-negative` → `text-pos`/`text-neg` cùng `variant="secondary"` cho nút `Hủy`.
