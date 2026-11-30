## Phase 6 — Public forum, moderation, anonymity, and reactions

### Feature 6.1 — Submit, AI-assist, moderate, edit, and search posts

**User stories:** FORUM-01, FORUM-02, FORUM-03, FORUM-04, FORUM-06, FORUM-09.

**Database:** `forum_post(id, author_user_id, title, content, topics, is_anonymous, status, ai_recommendation, ai_confidence, moderated_by_user_id, moderated_at, moderation_reason, created_at, updated_at, deleted_at)` và `notification.kind = FORUM_POST_APPROVED`.

#### Step 6.1.1 — BE/workers

- Validate JSON `content`, free-form `topics` đã normalize và `ai_confidence` trong `[0,1]`.
- Tạo post với `PENDING_REVIEW`. AI chỉ được set `ai_recommendation`/`ai_confidence`; thao tác approve/reject/remove của admin set `status`, `moderated_by_user_id`, `moderated_at` và `moderation_reason`.
- Khi approval, tạo notification `FORUM_POST_APPROVED` và search index entry. Author edit sẽ reset `status = PENDING_REVIEW` và loại post khỏi public search cho đến khi được re-approve.
- Chỉ search `status = APPROVED` và `deleted_at IS NULL` theo một hoặc nhiều `topics`.

#### Step 6.1.2 — FE

- Xây dựng post editor/topic input, status của post do mình tạo, public feed/detail/search và admin moderation queue, trong đó AI recommendation được gắn nhãn advisory rõ ràng.

#### Step 6.1.3 — Integration

- Kết nối author → AI job → admin decision → public feed/notification → edit/re-review.
- Acceptance: post pending/rejected/removed không bao giờ public, AI không thể quyết định status và việc edit post đã approve sẽ ẩn post cho đến khi reapproval.

#### Implementation checkpoint — 2026-11-29

- [x] BE: đăng/sửa/xoá mềm bài, `content` là JSON Tiptap được kiểm tra node/mark/link (chỉ `http`, `https`, `mailto`), `topics` tự do được chuẩn hoá (tối đa 5, mỗi chủ đề ≤ 30 ký tự).
- [x] Bài mới luôn `PENDING_REVIEW`; tác giả sửa bài sẽ reset về `PENDING_REVIEW`, xoá `ai_*` và `moderated_*` cũ, bài bị ẩn khỏi danh sách công khai.
- [x] Danh sách công khai chỉ gồm `status = APPROVED` và `deleted_at IS NULL`; tìm theo tiêu đề và một hoặc nhiều `topics`; sắp xếp Mới nhất / Hoạt động gần đây / Nhiều bình luận; có số bình luận, hoạt động gần nhất và API chủ đề phổ biến (`GET /forum/topics/popular`).
- [x] Người khác mở bài chưa duyệt nhận 404; chỉ tác giả thấy `status` và `moderation_reason`.
- [x] FE: trang diễn đàn bố cục rộng có cột tìm kiếm/lọc bên phải, trang đọc bài, trình soạn Tiptap, ô tìm kiếm trên Header đổi thành tìm bài khi ở trang diễn đàn.
- [x] Admin moderation (`/admin/forum`, API `/admin/forum/posts`): danh sách theo trạng thái và tiêu đề, số bài theo trạng thái, xem toàn bộ bài; duyệt chỉ từ `PENDING_REVIEW`, từ chối (bắt buộc lý do) chỉ từ `PENDING_REVIEW`, gỡ (bắt buộc lý do) từ `PENDING_REVIEW`/`APPROVED`; ghi `moderated_by_user_id`, `moderated_at`, `moderation_reason`; khoá dòng khi ghi, thao tác sai trạng thái trả 409.
- [x] Duyệt bài tạo notification `FORUM_POST_APPROVED` (kèm outbox) cho tác giả; thẻ thông báo có link tới bài.
- [ ] AI recommendation (`ai_recommendation`, `ai_confidence`) và AI job — tạm bỏ qua theo yêu cầu của leader vì model AI chưa train xong; cột trong database được giữ nguyên, tác giả sửa bài vẫn reset các cột này.
- [ ] Danh sách "Bài viết của bạn" (`GET /forum/posts/mine`, component `MyForumPostItem`) đã có sẵn, chờ gắn vào trang Profile.

### Feature 6.2 — Comments and thread-scoped anonymous aliases

**User stories:** FORUM-05, FORUM-07, FORUM-08.

**Database:** `comment(id, parent_id, forum_post_id, author_user_id, content, is_anonymous, status, created_at, updated_at, deleted_at)`, `anonymous_alias(id, forum_post_id, user_id, display_alias, created_at)` cùng cả hai unique constraint.

#### Step 6.2.1 — BE

- Chỉ cho phép comment/reply khi parent `forum_post.status = APPROVED` và `deleted_at IS NULL`; validate `comment.parent_id` thuộc cùng `forum_post_id`.
- Với anonymous post/comment output, tạo/reuse một `anonymous_alias` trên mỗi `(forum_post_id, user_id)` và expose `display_alias` thay cho profile data của `author_user_id`.
- Nếu user có bất kỳ lần tham gia anonymous post/comment nào trong thread, buộc các comment sau của họ trong thread đó có `is_anonymous = true`.
- Thêm admin identity-reveal endpoint yêu cầu moderation/report purpose; append `audit_log` trước khi trả về identity thật.

#### Step 6.2.2 — FE

- Xây dựng nested comment, reply/edit control, lựa chọn anonymous, alias rendering và admin reveal dialog yêu cầu purpose.
- Đảm bảo public cache không bao giờ nhận hidden author data.

#### Step 6.2.3 — Integration

- Test độ ổn định của alias với same-user/same-thread, khả năng không liên kết giữa different thread, forced continued anonymity và reveal audit.
- Acceptance: public response không thể suy ra `author_user_id`; duplicate alias bị ngăn chặn; mỗi lần reveal đều có một row `audit_log`.

#### Implementation checkpoint — 2026-11-29

- [x] BE: `GET/POST /forum/posts/{id}/comments`, `PUT/DELETE /forum/comments/{id}`; chỉ bình luận được khi bài `APPROVED` và chưa xoá; `parent_id` phải cùng `forum_post_id` và còn hiện.
- [x] Bình luận/bài ẩn danh dùng `anonymous_alias` riêng cho mỗi `(forum_post_id, user_id)`; alias khác nhau giữa các bài; response không có `author_user_id`.
- [x] Đã từng ẩn danh trong bài (kể cả tác giả bài ẩn danh) thì các bình luận sau trong bài bắt buộc `is_anonymous = true`.
- [x] Tác giả sửa/xoá mềm bình luận của mình; bình luận đã xoá/gỡ chỉ còn khung để giữ mạch trả lời.
- [x] FE: bình luận 2 tầng (trả lời sâu hơn hiện kèm "Trả lời X"), sửa/xoá, lựa chọn ẩn danh và thông báo bắt buộc ẩn danh, timeline dính bên phải (vị trí đang đọc, đầu bài, bình luận mới nhất).
- [x] Admin xem danh tính tác giả ẩn danh: `POST /admin/forum/identity-reveals` (bài hoặc bình luận) bắt buộc nhập mục đích; Spring ghi `audit_log` (`FORUM_IDENTITY_REVEAL`, giữ 365 ngày) và flush trước khi trả tên thật; response `Cache-Control: no-store`.
- [x] FE `/admin/forum`: nút "Xem danh tính" cho bài ẩn danh và từng bình luận ẩn danh, dialog bắt buộc nhập mục đích; kết quả chỉ nằm trong state của dialog, không lưu query cache.
- [x] Test: alias ổn định cùng người/cùng bài, độc lập giữa các bài, trùng alias thì thử lại; ép ẩn danh khi bình luận; audit ghi trước khi trả, thiếu mục đích hoặc nội dung không ẩn danh thì không ghi và không trả danh tính.
- [ ] Mỗi bài tải tối đa 500 bình luận một lần, chưa phân trang bình luận.

### Feature 6.3 — Forum reactions, comment removal, and cross-module chat sharing

**User stories:** SRV-08, FORUM-10 và phần hỗ trợ FORUM-11.

**Database:** `post_reaction(forum_post_id, user_id, reaction, created_at, updated_at)`, `comment_reaction(comment_id, user_id, reaction, created_at, updated_at)`, `comment.status`, `comment.deleted_at` và `chat_message.linked_content_type`, `linked_content_id`.

#### Step 6.3.1 — BE

- Implement một reaction `LIKE|DISLIKE` trên mỗi user/resource bằng composite key; hỗ trợ change/remove một cách atomic.
- Cho phép author edit khi được phép và admin/report-driven comment removal bằng cách set `comment.status = REMOVED` và `deleted_at`.
- Với `linked_content_type = DOCUMENT|FORUM_POST`, yêu cầu active server membership và validate `linked_content_id` với document có `document.visibility_status = PUBLIC` hoặc post chưa bị delete có `forum_post.status = APPROVED`.
- Chỉ trả về current preview an toàn; source vẫn nằm trong document/forum module và source đã remove sẽ không còn khả dụng ở lần read tiếp theo.

#### Step 6.3.2 — FE

- Thêm post/comment reaction control và count, removed-comment tombstone cùng action “share to server” trên cả document detail page và forum detail page, giới hạn cho active membership.

#### Step 6.3.3 — Integration

- Kết nối reaction update và cả hai sharing path tới `chat_message(linked_content_type, linked_content_id)` bằng `DOCUMENT` hoặc `FORUM_POST`.
- Acceptance: một reaction trên mỗi user/resource, content private/pending không thể được link và shared preview ngừng render source data sau khi document/post bị remove.

#### Implementation checkpoint — 2026-11-30

- [x] Like/Dislike cho bài và bình luận: `PUT`/`DELETE /forum/posts/{id}/reaction` và `/forum/comments/{id}/reaction`; upsert `INSERT … ON CONFLICT` theo khoá `(resource, user_id)` nên mỗi người chỉ có một reaction, đổi hoặc bỏ trong một câu lệnh. Chỉ bài đã duyệt và bình luận còn hiện mới react được.
- [x] Chi tiết bài và danh sách bình luận trả `reactions { likeCount, dislikeCount, myReaction }`, không trả danh sách người đã react; FE có nút 👍/👎 cập nhật ngay, lỗi thì quay lại.
- [x] Admin gỡ bình luận: `POST /admin/forum/comments/{id}/remove` bắt buộc lý do, đặt `comment.status = REMOVED` và `deleted_at`, ghi `audit_log` (`FORUM_COMMENT_REMOVE`); bình luận hiện "Bình luận đã bị xoá", trả lời vẫn giữ. Trang `/admin/forum` liệt kê bình luận của bài có nút "Gỡ".
- [x] Chia sẻ vào server: `POST /servers/{serverId}/messages/shares` yêu cầu là thành viên đang hoạt động; chỉ bài `APPROVED` chưa xoá hoặc tài liệu `PUBLIC` mới link được; lưu `chat_message.linked_content_type/id`, Spring báo gateway (`/internal/realtime/events/chat-created`) phát `chat-created`.
- [x] Xem trước nội dung chia sẻ được lấy lại mỗi lần đọc lịch sử; nguồn bị gỡ thì chỉ còn "không còn khả dụng", không trả tiêu đề, nội dung hay tác giả. FE có nút "Chia sẻ vào server" ở trang bài viết và trang tài liệu, thẻ xem trước trong chat.
- [ ] Chia sẻ ngay trong ô chat (qua socket `chat-send`) chưa hỗ trợ; hiện chỉ chia sẻ từ trang bài viết / tài liệu.

### Checkpoint — Forum

- FORUM-01 đến FORUM-10 chạy thành công; FORUM-11 hoàn tất cùng report resolution ở Phase 7.
- Anonymous identity không bao giờ đi vào public payload, log, analytics hoặc FE cache.
