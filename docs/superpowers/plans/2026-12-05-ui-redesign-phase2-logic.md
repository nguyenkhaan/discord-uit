# UI Redesign — Phase 2 (Logic, API & Hoàn thiện dữ liệu thật) Implementation Plan

> **For agentic workers:** Thực hiện tuần tự theo từng Task. Mỗi bước dùng cú pháp checklist `- [ ]` để theo dõi tiến độ. Không bỏ qua các mốc **DỪNG & CHỜ NGƯỜI DÙNG CHẠY TRƯỚC** đối với migration cơ sở dữ liệu production, biến môi trường hoặc `docker-compose.yaml`.

**Goal:** Hoàn thiện toàn bộ phần backend (`app/backend`), realtime (`app/realtime-gateway`), AI worker (`app/ai`) và nối dữ liệu thật vào giao diện mới (`app/frontend`) để phủ **53/53 mục** trong `docs/superpowers/plans/2026-12-05-redesign-phase2-gaps.md`, đưa website vận hành đúng luồng thực tế mà **không phá vỡ logic đang chạy chính xác ở `app/backend/`**.

**Architecture:** Tận dụng tối đa entity, repository, service, controller và cơ chế hạ tầng đang có (`MinIO` presigned URL, `ImageUploadService`, `Upstash Redis` REST, `Kafka`, `Socket.IO`, `LiveKit`, `AuditLog`, `Report`/`ReportEvidence`, `AdminTaxonomyController` phân trang sẵn, `app/ai` PyMuPDF `page_count`). Mọi thay đổi ở `app/backend` tuân theo hướng **mở rộng (additive)** — chỉ bổ sung trường DTO tùy chọn/mới, endpoint mới hoặc vá lỗi đã xác nhận (vd `InviteLinkService` trả raw key MinIO, tách `/preview-url` khỏi `/download-url`, cưỡng chế `ServerStatus` cho chat/invite). Sau mỗi task có thay đổi REST API, sinh lại `app/frontend/src/contract/api-contract.ts` từ OpenAPI (`http://localhost:4000/api/docs/openapi`) và nối UI tương ứng.

**Tech Stack:**
- Backend: Java / Spring Boot (`app/backend`, Gradle `./gradlew test`), PostgreSQL/Supabase (`spring.jpa.hibernate.ddl-auto=none` — migration SQL thủ công tại `docs/database/migration/`), Upstash Redis REST (`RedisService`), MinIO (`StorageService`, `ImageUploadService`), Kafka.
- Realtime Gateway: Bun + Express + Socket.IO (`app/realtime-gateway`, `bun run typecheck`, `bun test`).
- AI Worker: Python + PyMuPDF (`app/ai`, `pytest`).
- Frontend: React 19, TypeScript strict, Tailwind CSS v4, TanStack Query 5, `pdfjs-dist`, `@tiptap/extension-image`, Bun (`bun test`, `bun run type-check`, `bun run lint`, `bun run build`).

---

## Global Constraints & Quy tắc kiểm thử

1. **Bảo toàn logic `app/backend/` đang chạy đúng:**
   - Không sửa đổi hành vi, đường dẫn hoặc contract cũ đang hoạt động chính xác (auth, đăng/duyệt bài diễn đàn, upload/duyệt tài liệu, chat cơ bản, cuộc gọi LiveKit, phân quyền `@PreAuthorize`).
   - **Tương thích ngược cho Java `record` DTO:** Khi thêm trường mới vào các `record` đang tồn tại (`MeResponse`, `HomeOverviewResponse`, `ServerResponse`, `ServerMemberResponse`, `PublicDocumentResponse`, `DocumentSubmissionResponse`, `ClassificationCompletedEvent`, `ForumPostListRequest`, `ForumPostSummaryResponse`, `ForumPostResponse`, `CreateForumPostRequest`, `UpdateForumPostRequest`, `InviteLinkDetailsResponse`, `MyDirectInviteResponse`, `NotificationListRequest`, `NotificationResponse`, `ActiveCallResponse.Participant`, v.v.), **luôn thêm delegating constructor khớp số tham số cũ** để không làm vỡ các unit test hiện có.
   - **Bắt buộc ghi rõ tên `@PathVariable("...")`:** `ControllerPathVariableTests.java` quét mọi `@RestController` và sẽ fail build nếu bất kỳ `@PathVariable` nào thiếu tên tường minh (vd luôn viết `@PathVariable("serverId") UUID serverId`).
   - **Bắt buộc `occurredAt` và `retainUntil` cho `AuditLog`:** Mọi bản ghi `AuditLog` mới (Tasks 13–15) phải set đầy đủ `occurredAt = Instant.now()` và `retainUntil = occurredAt.plus(365, ChronoUnit.DAYS)` (khớp `ForumIdentityRevealService` / `ForumCommentModerationService`).
2. **Quy tắc DỪNG & CHỜ NGƯỜI DÙNG CHẠY TRƯỚC (Bắt buộc):**
   - Bất cứ Task nào tạo file SQL migration trong `docs/database/migration/` (áp lên DB production/Supabase vì `ddl-auto=none`) hoặc thay đổi `docker-compose.yaml` / biến môi trường dịch vụ (`.env` của `realtime-gateway`, `backend`, `ai`) đều phải **dừng lại sau bước viết file migration/config và báo người dùng chạy xong mới tiếp tục bước chạy thử hoặc nối API**.
3. **Chiến lược kiểm thử (Ưu tiên Unit Test nhanh):**
   - **Tập trung viết và chạy Unit Test** (JUnit 5 + Mockito cho `app/backend`, `bun test` cho `app/frontend` & `app/realtime-gateway`, `pytest` unit test cho `app/ai`).
   - **Hạn chế chạy integration test full-flow** (Testcontainers / Spring full context / `BackendApplicationTests` / `*IntegrationTest*`) để tiết kiệm thời gian; chạy unit test theo module với glob `--tests "*...Test*"` (khớp cả lớp `*Test` lẫn `*Tests`).
4. **Sinh lại OpenAPI contract:**
   - Không sửa tay `app/frontend/src/contract/api-contract.ts`. Khi backend thêm/đổi DTO hoặc endpoint, chạy:
     ```bash
     cd app/frontend && bunx openapi-typescript http://localhost:4000/api/docs/openapi --output src/contract/api-contract.ts
     ```
5. **Luật code frontend:** Tuân thủ toàn bộ `app/frontend/AGENTS.md` (import `@/...`, không `any`, chỉ Tailwind class & token từ `src/index.css`, CVA + `cn()`, không thêm dữ liệu giả/mock mới).
6. **Commit:** Commit gọn sau từng Task dạng `feat(phase2): ...` hoặc `fix(phase2): ...`, không thêm footer Co-Authored-By.

---

## Bản đồ bao phủ 53/53 Gap

| Wave | Task | Các mục Gap bao phủ (theo `2026-12-05-redesign-phase2-gaps.md`) | Cần Migration / Env? |
| --- | --- | --- | --- |
| **Wave 1** | Task 1 | #1, #3, #7 (bỏ bookmark), #13 (bỏ bookmark), #14–15, #20, #25, #34, #35, #49, #50, #51, #53 | Không |
| **Wave 1** | Task 2 | #41 (Avatar & ảnh bìa hồ sơ — nền tảng cho #4, #22, #26, #36, #39) | **Có (DB Migration)** |
| **Wave 1** | Task 3 | #4, #29 (phần Presence Upstash Redis + Socket.IO) | **Có (Env Upstash)** |
| **Wave 2** | Task 4 | #7 (người chia sẻ), #8, #9, #10, #11, #14 (`pageCount`), #48 | **Có (DB Migration)** |
| **Wave 2** | Task 5 | #12 (PDF `pdfjs-dist` U04), #52 (phân trang server-side M07) | Không |
| **Wave 2** | Task 6 | #47 (Gợi ý phân loại AI từng dòng M05) | Không |
| **Wave 3** | Task 7 | #6, #16 (phần ảnh), #21, #23, #24 (Upload ảnh bìa & ảnh chèn Forum) | **Có (DB Migration)** |
| **Wave 3** | Task 8 | #16 (phần reaction), #18, #19, #22 (Reaction thẻ, Unanswered, Thống kê bài, Hồ sơ tác giả) | Không |
| **Wave 4** | Task 9 | #2, #26, #28, #33 (A05 presigned URL + chi tiết lời mời, U09 avatar/lời mời, U11) | Không |
| **Wave 4** | Task 10 | #5, #27, #29 (phần cuộc gọi), #36 (Overview cuộc gọi từ Postgres + U01/U09/U10/U12/U13) | Không |
| **Wave 4** | Task 11 | #29 (tìm chat), #30, #31, #32 (Chat PDF/TXT/DOCX, tìm tin nhắn, lịch sử media/link, sự kiện gọi) | **Có (DB Migration)** |
| **Wave 5** | Task 12 | #37, #38, #39, #40 (Thông báo U14: lọc server, đọc tất cả, actor, deep link submission) | Không |
| **Wave 5** | Task 13 | #13 (báo cáo U04), #17 (báo cáo U01/U06/U07), #46 (M04 Báo cáo vi phạm) | **Có (DB Migration)** |
| **Wave 5** | Task 14 | #42 (M01 tìm tài khoản), #44 (M02 Quản trị tài khoản thật + số bài/tài liệu) | Không |
| **Wave 5** | Task 15 | #45 (M03 Quản trị server thật + cưỡng chế `ServerStatus`) | Không |
| **Wave 5** | Task 16 | #43 (M01 Thống kê tổng quan + biểu đồ đăng ký 7 ngày + count sidebar) & Dọn dẹp cuối | Không |

---

## Wave 1 — Nền tảng chung & Dọn nhanh UI không đổi DB

### Task 1: Dọn UI theo các quyết định "Bỏ / Đơn giản hóa" và căn chỉnh client-only

**Gaps bao phủ:** `#1`, `#3`, `#7` (bỏ Bookmark U01), `#13` (bỏ Bookmark U04), `#14–15` (chốt giới hạn 5 MB / bỏ số trang trước upload), `#20` (nhãn localStorage U06), `#25` (lưu nháp cục bộ U08), `#34` (`setSinkId` U12), `#35` (chữ "người điều phối" U13), `#49` (M06 giữ collection+tag), `#50` (bỏ cột "Tạo bởi" M07), `#51` (đổi "Danh mục" → "Tag" M07), `#53` (gọn M09 gửi 1 người + sửa class màu/nút Hủy).

**Files:**
- Modify: `app/frontend/src/components/layout/AppSidebar.tsx`
- Modify: `app/frontend/src/features/dashboard/components/HomeAside.tsx`, `HomeFeedPost.tsx`, `app/frontend/src/features/dashboard/pages/HomePage.tsx` (xóa khối "Tiếp tục xem" và component không còn dùng)
- Modify: `app/frontend/src/features/documents/pages/PublicDocumentDetailPage.tsx` (gỡ nút Bookmark bị khoá)
- Modify: `docs/html/U05-tai-tai-lieu-len.html` (nếu cần đồng bộ ghi chú 5 MB trong tài liệu thiết kế, hoặc giữ kiểm tra U05 đang hiển thị đúng `PDF, DOCX, PPTX, TXT · tối đa 5 MB`)
- Modify: `app/frontend/src/features/forum/components/ForumFeedAside.tsx`, `app/frontend/src/features/forum/pages/ForumPostEditorPage.tsx`; Create: `app/frontend/src/features/forum/forum-draft.utils.ts`
- Modify: `app/frontend/src/features/call/components/CallLobby.tsx`, `CallSidePanel.tsx`, `app/frontend/src/features/call/hooks/useLiveKitCall.ts`
- Modify: `app/frontend/src/features/admin/components/AdminCollectionsCard.tsx`, `AdminTagsCard.tsx`, `AdminNotificationForm.tsx`
- Test: cập nhật `AppSidebar.test.tsx`, `HomePage.test.tsx`, `PublicDocumentDetailPage.test.tsx`, `CallLobby.test.tsx`, `CallSidePanel.test.tsx`, `AdminDocumentsPage.test.tsx`, `AdminNotificationSettings.test.tsx` (cập nhật assertion vì gỡ ô `notification-title`), và thêm `forum-draft.utils.test.ts`.

**Steps:**
- [x] **Step 1 (U01 / Shell / U04 / U05):** Đổi tiêu đề mục sidebar từ `"Chủ đề theo dõi"` → `"Chủ đề phổ biến"` (`AppSidebar.tsx`); gỡ hoàn toàn khối `"Tiếp tục xem"` khỏi `HomeAside.tsx` (và xóa component rỗng liên quan); gỡ nút Bookmark bị khóa khỏi `HomeFeedPost.tsx` và `PublicDocumentDetailPage.tsx`; xác nhận `DocumentUploadPage.tsx` giữ đúng giới hạn thật `PDF, DOCX, PPTX, TXT · tối đa 5 MB` (không trích số trang trước upload) và cập nhật ghi chú 20 MB → 5 MB trong `docs/html/U05-tai-tai-lieu-len.html` (Gap #14, #15).
- [x] **Step 2 (U06 / U08):** Ở `ForumFeedAside.tsx`, ghi rõ phụ đề `"Gần đây trên thiết bị này"` cho khối Bài viết gần đây và bỏ bài đã xóa/không còn quyền xem khi mở. Tạo `forum-draft.utils.ts` lưu nháp tự động vào `localStorage` theo `userId` và `postId | 'new'` (kèm nút khôi phục/xóa nháp và trạng thái `"Đã lưu nháp trên thiết bị này"` trên `ForumPostEditorPage.tsx`).
- [x] **Step 3 (U12 / U13):** Ở `CallLobby.tsx`, chỉ hiển thị `<SelectBox>` chọn **Loa** khi trình duyệt hỗ trợ `'setSinkId' in HTMLMediaElement.prototype`; bổ sung fallback về loa mặc định khi `setSinkId` lỗi hoặc thiết bị bị rút ở `useLiveKitCall.ts`. Sửa toàn bộ câu chữ `"người chủ"` / `"người khởi tạo cuộc gọi"` thành `"người điều phối"` ở `useLiveKitCall.ts` và `CallSidePanel.tsx`.
- [x] **Step 4 (M07 / M09):** Ở `AdminTagsCard.tsx`, bỏ cột `"Tạo bởi"`; ở `AdminCollectionsCard.tsx`, đổi tiêu đề cột `"Danh mục"` → `"Tag"`. Ở `AdminNotificationForm.tsx`, gỡ các mục bị khóa (`Tất cả`, `Theo nhóm`, `Loại tài khoản`, `Trạng thái`, `Tiêu đề`), giữ luồng gửi 1 người dùng cụ thể, đổi `text-positive`/`text-negative` → `text-pos`/`text-neg` và gắn `variant="secondary"` cho nút `"Hủy"`.
- [x] **Step 5 (Unit Test & Check):** Cập nhật các test bị ảnh hưởng (`AdminNotificationSettings.test.tsx`, `HomePage.test.tsx`, `AdminDocumentsPage.test.tsx`, `CallLobby.test.tsx`, `CallSidePanel.test.tsx`, `PublicDocumentDetailPage.test.tsx`), thêm unit test cho `forum-draft.utils.ts` và chạy `bun test && bun run type-check && bun run lint` trong `app/frontend`.
- [x] **Step 6 (Commit):** `refactor(phase2): clean up dropped placeholders and align client-only UX`.

---

### Task 2: Hồ sơ người dùng — Upload & cập nhật Ảnh đại diện và Ảnh bìa (`U15`)

**Gaps bao phủ:** `#41` (đồng thời tạo nền tảng `avatarUrl` dùng chung cho `#4`, `#22`, `#26`, `#36`, `#39`).

**Files:**
- Create: `docs/database/migration/20261205_01_add_user_profile_images.sql`
- Modify Backend: `app/backend/src/main/java/com/cloudian/backend/models/UserAccount.java` (`avatarUrl`, `coverImageUrl`), `app/backend/src/main/java/com/cloudian/backend/services/ImageUploadService.java` (thêm overload `uploadImage(MultipartFile file, String folder, long maxSizeBytes)` giữ nguyên method 2 tham số đang dùng bởi `ServerService`)
- Create Backend: `app/backend/src/main/java/com/cloudian/backend/modules/user/UserProfileImageService.java` (tái sử dụng `ImageUploadService` + `StorageService`, cấp presigned URL)
- Modify Backend: `app/backend/src/main/java/com/cloudian/backend/modules/user/UserController.java` (`@RequestMapping("/me")`), `UserService.java`, `dto/MeResponse.java`
- Create/Modify FE: `app/frontend/src/features/profile/profile.service.ts`, `profile.hooks.ts`, `components/ProfileHeader.tsx`, `components/layout/UserMenu.tsx`
- Test: `UserProfileImageServiceTest.java` (JUnit/Mockito), `SettingsPage.test.tsx`.

**Steps:**
- [x] **Step 1 (Viết SQL Migration):** Tạo `docs/database/migration/20261205_01_add_user_profile_images.sql` thêm 2 cột nullable `avatar_url TEXT`, `cover_image_url TEXT` vào bảng `user_account` (`ALTER TABLE user_account ADD COLUMN IF NOT EXISTS ...`).
- [x] **Step 2 (CHECKPOINT):**
  > [!IMPORTANT]
  > **DỪNG & CHỜ NGƯỜI DÙNG CHẠY TRƯỚC:** Yêu cầu người dùng chạy file migration `docs/database/migration/20261205_01_add_user_profile_images.sql` lên database production/Supabase trước khi tiếp tục chạy backend và sinh lại OpenAPI contract.
- [x] **Step 3 (Backend Entity & Service):**
  - Thêm `avatarUrl`, `coverImageUrl` vào `UserAccount.java`.
  - Trong `ImageUploadService.java`, thêm overload `uploadImage(MultipartFile file, String folder, long maxSizeBytes)` để hỗ trợ ảnh bìa/forum ≤ 5 MB trong khi giữ nguyên method 2 tham số (2 MB) cho `ServerService` và `ChatAttachmentService`.
  - Viết `UserProfileImageService` upload lên MinIO theo prefix `user-avatars/{userId}` (≤ 2 MB) và `user-covers/{userId}` (≤ 5 MB), xóa object cũ sau khi cập nhật thành công, và cung cấp helper công khai `resolveAvatarUrl(String objectKey)` / `resolveCoverUrl(String objectKey)` trả presigned GET URL (`null` khi rỗng).
- [x] **Step 4 (Backend Endpoints & `/me`):** Bổ sung `POST /me/avatar`, `DELETE /me/avatar`, `POST /me/cover`, `DELETE /me/cover` trong `UserController.java` (`@RequestMapping("/me")`, không đụng các endpoint `/me` hiện có). Mở rộng `MeResponse` thêm `avatarUrl` và `coverImageUrl` (đã ký presigned URL) kèm delegating constructor cũ.
- [x] **Step 5 (Backend Unit Test):** Viết `UserProfileImageServiceTest.java` (mock `ImageUploadService`, `StorageService`, `UserAccountRepository`): kiểm tra reject định dạng sai/quá dung lượng, upload thành công cập nhật key mới và xóa key cũ, ký presigned URL an toàn khi null. Chạy `./gradlew test --tests "*UserProfileImageServiceTest*"`.
- [x] **Step 6 (OpenAPI & Frontend U15):** Sinh lại `api-contract.ts`. Bật 2 nút `"Đổi ảnh đại diện"` và `"Đổi ảnh bìa"` trên `ProfileHeader.tsx` (kèm trạng thái đang tải, báo lỗi tiếng Việt, gọi `refreshUser()` sau khi thành công); hiển thị `user.avatarUrl` thật trên `ProfileHeader` và `UserMenu`.
- [x] **Step 7 (Frontend Unit Test & Check):** Chạy `bun test && bun run type-check && bun run lint` trong `app/frontend`.
- [x] **Step 8 (Commit):** `feat(phase2): user profile avatar and cover image upload`.

---

### Task 3: Presence trạng thái Online dùng Upstash Redis + Socket.IO (`U01`, `U10/P01c`)

**Gaps bao phủ:** `#4` (`U01` hàng story thành viên online), `#29` (phần `"N đang online"` và chấm xanh thành viên trên `U10/P01c`).

**Files:**
- Modify Backend: `app/backend/src/main/java/com/cloudian/backend/services/RedisService.java` (bổ sung `mget(List<String> keys)` qua Upstash REST)
- Create Backend: `app/backend/src/main/java/com/cloudian/backend/modules/realtime/PresenceService.java` (đọc trạng thái online từ `RedisService.mget`, key `presence:user:{userId}`)
- Modify Backend: `app/backend/src/main/java/com/cloudian/backend/modules/realtime/RealtimeInternalController.java` (thêm `GET /internal/realtime/me/servers` dùng `@AuthenticationPrincipal CustomUserDetails` — khớp `JwtRequestFilter` + `GatewayServiceAuthenticationFilter`, tránh lỗi 401 và chống giả mạo `userId`)
- Modify Backend: `app/backend/src/main/java/com/cloudian/backend/modules/home/HomeOverviewService.java`, `dto/HomeOverviewResponse.java`
- Modify Backend: `app/backend/src/main/java/com/cloudian/backend/modules/server/ServerService.java`, `dto/ServerResponse.java`, `dto/ServerMemberResponse.java`
- Create/Modify Gateway: `app/realtime-gateway/main.ts`, `.env.example`, `src/config/env.ts`, `src/presence/upstash-redis-client.ts`, `src/presence/presence-store.ts`, `src/presence/presence-handlers.ts`, `src/socket/create-socket-server.ts`, `src/backend/backend-client.ts`
- Create/Modify FE: `app/frontend/src/context/PresenceProvider.tsx`, `app/frontend/src/components/layout/AuthGuardLayout.tsx`, `app/frontend/src/features/chat/chat.hooks.ts`, `app/frontend/src/features/dashboard/components/HomeStoriesRow.tsx`, `app/frontend/src/features/server/components/ServerDetailHeader.tsx`, `ServerMembersTab.tsx`, `ServerMemberItem.tsx`
- Test: `RedisServiceTest.java`, `PresenceServiceTest.java`, `presence-store.test.ts` (gateway), `HomePage.test.tsx`.

**Steps:**
- [x] **Step 1 (Cấu hình Env Upstash cho Gateway):** Thêm `UPSTASH_REDIS_REST_URL` và `UPSTASH_REDIS_REST_TOKEN` (dùng chung instance Upstash của `app/backend`) vào `app/realtime-gateway/src/config/env.ts` và `app/realtime-gateway/.env.example` (không thêm container Redis vào `docker-compose.yaml`).
- [x] **Step 2 (CHECKPOINT):**
  > [!IMPORTANT]
  > **DỪNG & CHỜ NGƯỜI DÙNG CẤU HÌNH TRƯỚC:** Yêu cầu người dùng bổ sung `UPSTASH_REDIS_REST_URL` và `UPSTASH_REDIS_REST_TOKEN` vào `.env` của `app/realtime-gateway` (khớp với Upstash Redis đang dùng ở `app/backend`) và khởi động lại gateway trước khi test chạy thực tế.
- [x] **Step 3 (Backend Upstash `mget`, `PresenceService` & Internal Endpoint):**
  - Thêm `mget(List<String> keys)` vào `RedisService.java` (gửi `["MGET", ...keys]` tới Upstash REST, trả `Map<String, Optional<String>>`, trả rỗng khi `keys` rỗng).
  - Tạo `PresenceService.findOnlineUserIds(Collection<UUID> userIds)` đọc key `presence:user:{userId}`.
  - Bổ sung `GET /internal/realtime/me/servers` trong `RealtimeInternalController` nhận `@AuthenticationPrincipal CustomUserDetails userDetails` (gateway gửi kèm `X-Gateway-Token` và `Authorization: Bearer <accessToken>` giống `session/validate` hiện tại, không cần mở rộng `SecurityConfig`), trả danh sách `serverId` active của user.
- [x] **Step 4 (Gateway Presence Store & Socket Handlers):** Trong `app/realtime-gateway`:
  - Viết `upstash-redis-client.ts` gọi `SET key 1 EX 60`, `DEL key` qua Upstash REST bằng `fetch` sẵn có của Bun.
  - Viết `presence-store.ts` theo dõi `Map<userId, Set<socketId>>` cục bộ kết hợp ghi/gia hạn TTL 60s mỗi 25s lên Upstash Redis, và **grace period 8 giây** khi về `0` socket trước khi xóa key Redis và phát `presence:offline`.
  - Nối `presence-handlers.ts` vào `main.ts`: khi socket xác thực thành công, gọi `GET /internal/realtime/me/servers` qua `backend-client.ts`, cho socket join các room `presence:server:{serverId}`, chỉ phát `presence:changed` (`{ userId, online }`) vào các room đó khi chuyển trạng thái `0 → 1` hoặc hết grace period `1 → 0`.
- [x] **Step 5 (Backend REST API cho U01 & U10):**
  - Mở rộng `HomeOverviewResponse` thêm `onlinePeople` (tối đa ~10 thành viên chung server đang online: `userId`, `fullName`, `avatarUrl`, `online: true` — kiểm quyền chỉ lấy user thuộc server mà currentUser là thành viên).
  - Mở rộng `ServerMemberResponse` bằng `online: boolean` từ `PresenceService` + `avatarUrl` từ `UserProfileImageService`, và mở rộng `ServerResponse` thêm `onlineMemberCount` (tất cả kèm delegating constructor cũ).
- [x] **Step 6 (Frontend Socket cấp Auth + Nối UI U01 & U10):**
  - Tạo `PresenceProvider.tsx` gắn trong `AuthGuardLayout.tsx` (bao phủ `AppShell`, `/servers/:serverId/call`, `/invite/:token`, `/admin/*`) để kết nối singleton Socket.IO khi `isAuthenticated` và ngắt khi đăng xuất; lắng nghe `presence:changed` cập nhật cache TanStack Query / store presence.
  - Sửa `app/frontend/src/features/chat/chat.hooks.ts`: khi cleanup `useServerChat` chỉ emit `server-leave` và gỡ listener phòng chat, **không** gọi `socket.disconnect()` lên singleton chung.
  - Cập nhật `HomeStoriesRow.tsx` (U01) hiển thị avatar thành viên đang online kèm chấm xanh, và `ServerDetailHeader.tsx` + `ServerMembersTab.tsx` + `ServerMemberItem.tsx` (U10/P01c) hiển thị `"N đang online"` + chấm xanh online.
- [x] **Step 7 (Unit Test & Check):** Chạy `./gradlew test --tests "*RedisServiceTest*" --tests "*PresenceServiceTest*"`, `bun run typecheck && bun test` ở `app/realtime-gateway` (test multi-tab `0→1`, `2→1`, grace period `1→0`, reconnect trong grace period), và `bun test && bun run type-check && bun run lint` ở `app/frontend`.
- [x] **Step 8 (Commit):** `feat(phase2): Upstash Redis presence and app-wide socket connection`.

---

## Wave 2 — Tài liệu & Taxonomy (Backend + AI + Frontend)

### Task 4: Trích `pageCount` từ `app/ai`, tách `/preview-url`, đếm `downloadCount` & hiển thị người chia sẻ

**Gaps bao phủ:** `#7` (người chia sẻ U01), `#8` (U02 `pageCount` + người chia sẻ), `#9` (U03 dọn thống kê & chuẩn hóa `có đáp án`), `#10` (U03 sort lượt tải), `#11` (U04 người chia sẻ + `pageCount` + `downloadCount`), `#14` (server trích `pageCount`), `#48` (M05/M06 hiển thị `pageCount`).

**Files:**
- Create: `docs/database/migration/20261205_02_add_document_page_and_download_counts.sql`
- Modify AI: `app/ai/src/content/text_extractors.py` (đổi `ExtractedContent.page_count` sang `int | None`; giữ PyMuPDF cho PDF và `1` cho TXT, đếm `ppt/slides/slide*.xml` cho PPTX, đọc `docProps/app.xml` `<Pages>` cho DOCX hoặc `None` nếu không có), `app/ai/src/contract/classification_event.py` (thêm `page_count: int | None = None` vào `ClassificationCompletedEvent`, khớp `alias_generator=to_camel` + `extra="forbid"`), `app/ai/src/agentic/workflow.py` (truyền `page_count` khi tạo `ClassificationCompletedEvent`)
- Modify Backend: `models/Media.java` (`pageCount`), `models/Document.java` (`downloadCount`), `modules/document/messaging/ClassificationCompletedEvent.java`, `ClassificationResultService.java` (lưu `pageCount` vào `media` trong `persistSuccessfulResult`), `PublicDocumentController.java`, `PublicDocumentService.java`, `PublicDocumentDownloadTokenService.java`, `dto/PublicDocumentResponse.java`, `dto/DocumentSubmissionResponse.java`, `DocumentService.java`
- Modify FE: `document.service.ts`, `document.hooks.ts`, `HomeDocumentPost.tsx` (U01), `DocumentCard.tsx` / `DocumentListItem.tsx` (U02), `CollectionDetailPage.tsx` (U03), `PublicDocumentDetailPage.tsx` (U04), `AdminDocumentRow.tsx` (M05), `AdminDocumentReviewPage.tsx` (M06)
- Test: `test_text_extractors.py` (pytest), `PublicDocumentServiceTest*.java`, `ClassificationResultServiceTests.java`, `document.service.test.ts`.

**Steps:**
- [x] **Step 1 (Viết SQL Migration):** Tạo `docs/database/migration/20261205_02_add_document_page_and_download_counts.sql` thêm `page_count INTEGER` (nullable) vào bảng **`media`** (mỗi `DocumentSubmission` sở hữu `Media` riêng kể cả khi nộp lại) và `download_count BIGINT NOT NULL DEFAULT 0` vào bảng **`document`**.
- [x] **Step 2 (CHECKPOINT):**
  > [!IMPORTANT]
  > **DỪNG & CHỜ NGƯỜI DÙNG CHẠY TRƯỚC:** Yêu cầu người dùng chạy `docs/database/migration/20261205_02_add_document_page_and_download_counts.sql` lên database production/Supabase trước khi khởi động backend/AI worker.
- [x] **Step 3 (AI Worker `page_count`):** Trong `app/ai/src/content/text_extractors.py`, đổi `ExtractedContent.page_count` sang `int | None`, giữ PyMuPDF (PDF) và `1` (TXT), bổ sung đếm slide cho PPTX và đọc `<Pages>` cho DOCX (`None` khi không xác định, không trả `0`). Thêm `page_count: int | None = None` vào `ClassificationCompletedEvent` (`app/ai/src/contract/classification_event.py`) và truyền vào ở `app/ai/src/agentic/workflow.py`.
- [x] **Step 4 (Backend nhận `pageCount`, tách Preview vs Download, đếm `downloadCount` & Sort):**
  - Cập nhật `ClassificationCompletedEvent.java` (kèm constructor cũ) và `ClassificationResultService.persistSuccessfulResult` lưu `pageCount` vào `media` khi `pageCount != null && pageCount > 0`.
  - **Tách preview và download trên `PublicDocumentController` (`SecurityConfig` đã permit sẵn `GET /documents/public/**`):**
    - Giữ nguyên `PublicDocumentDownloadTokenService.issue(UUID)` / `verify(String)` tương thích ngược (mặc định `Purpose.DOWNLOAD`), bổ sung `issue(UUID, Purpose)` và `verifyToken(String)` trả `(documentId, purpose)`.
    - Thêm `GET /documents/public/{slug}/preview-url` và `GET /documents/public/preview/{token}` (`Purpose.PREVIEW`, `Content-Disposition: inline`, **không** tăng `downloadCount`).
    - Trên `PublicDocumentService.openDownload` (`Purpose.DOWNLOAD`): bỏ `readOnly = true` ở `@Transactional` để chạy query atomic `UPDATE document SET download_count = download_count + 1 WHERE id = :id` khi mở stream tải xuống thành công.
  - Thêm tham số `sort` (`newest | name | downloads`) vào `GET /documents/public` sắp xếp trực tiếp tại DB trước `limit`.
  - Mở rộng `PublicDocumentResponse` thêm `pageCount`, `downloadCount`, `uploaderName` (lấy tên công khai từ `uploadedBy.fullName`, gọi thống nhất là `"Người chia sẻ"`); mở rộng `DocumentSubmissionResponse` thêm `pageCount` (từ `submission.getMedia().getPageCount()`).
- [x] **Step 5 (Backend & AI Unit Test):** Chạy `pytest` cho `text_extractors.py` (PDF/PPTX/TXT/DOCX) và `./gradlew test --tests "*PublicDocument*Test*" --tests "*ClassificationResultServiceTest*"` (xác nhận preview KHÔNG tăng `downloadCount`, download CÓ tăng `downloadCount`, sort `downloads` đúng thứ tự).
- [x] **Step 6 (OpenAPI & Frontend U01–U04, M05–M06):**
  - Sinh lại `api-contract.ts`.
  - Đổi `getPublicDocumentFile` trong `document.service.ts` sang gọi `/documents/public/{slug}/preview-url`.
  - Hiển thị `uploaderName` ("Người chia sẻ") trên `HomeDocumentPost` (U01), `DocumentCard` (U02), `PublicDocumentDetailPage` (U04); hiển thị `pageCount` (khi khác null) trên U02, U04, M05 (`AdminDocumentRow`), M06 (`AdminDocumentReviewPage`); hiển thị `downloadCount` trên U04 và bật nút sắp xếp `"Tải nhiều"` gọi `sort=downloads` server-side trên `CollectionDetailPage` (U03) & `DocumentsPage` (U02).
  - Dọn U03 (`CollectionDetailPage.tsx`): bỏ chỉ số "số môn học" và bỏ đếm client `có đáp án` trên 100 mục (hoặc chỉ hiện tổng `tài liệu` thật cho chính xác).
- [x] **Step 7 (Frontend Unit Test & Check):** Chạy `bun test && bun run type-check && bun run lint` trong `app/frontend`.
- [ ] **Step 8 (Commit):** `feat(phase2): document pageCount, uploader metadata, download count and preview separation`.

---

### Task 5: Xem trước PDF nhiều trang (`pdfjs-dist`) trên `U04` & Phân trang server-side `M07`

**Gaps bao phủ:** `#12` (`U04` cột thumbnail trang & `"Trang x / y"`), `#52` (`M07` phân trang & tìm kiếm server-side cho > 100 collection/tag).

**Files:**
- Modify: `app/frontend/package.json` (`bun add pdfjs-dist`)
- Create: `app/frontend/src/features/documents/components/PdfPageViewer.tsx`
- Modify: `app/frontend/src/features/documents/components/DocumentFileViewer.tsx`, `app/frontend/src/features/documents/pages/PublicDocumentDetailPage.tsx`
- Modify: `app/frontend/src/features/taxonomy/taxonomy.hooks.ts`
- Modify: `app/frontend/src/features/admin/pages/AdminDocumentsPage.tsx`, `AdminCollectionsCard.tsx`, `AdminTagsCard.tsx`
- Test: `AdminDocumentsPage.test.tsx`, `PublicDocumentDetailPage.test.tsx`.

**Steps:**
- [ ] **Step 1 (Cài `pdfjs-dist` & xây `PdfPageViewer` cho U04):** Cài `pdfjs-dist` trong `app/frontend`. Xây `PdfPageViewer.tsx` nhận `file: Blob` và hiển thị:
  - Rail cột trái danh sách thumbnail các trang (lazy-render bằng `IntersectionObserver` để mượt với PDF nhiều trang, ẩn trên `< lg`).
  - Thanh chỉ báo `"Trang x / y"` + nút trang trước/sau đồng bộ khi cuộn hoặc bấm thumbnail.
  - Giữ viewer cũ (không hiện rail trang) cho DOCX, PPTX, TXT.
- [ ] **Step 2 (Nối `PdfPageViewer` vào U04):** Tích hợp vào `PublicDocumentDetailPage.tsx` (giữ nút toàn màn hình 2 chiều hoạt động bình thường); giữ `DocumentFileViewer` gọn cho `DocumentUploadPreview` (không hiện rail trang trên khung 220px).
- [ ] **Step 3 (Nối phân trang & tìm kiếm server-side cho M07):** Tận dụng API `GET /admin/collections?page=&size=&query=` và `GET /admin/tags?page=&size=&query=` đã có sẵn ở `AdminTaxonomyController.java`:
  - Cập nhật `useAdminCollectionsQuery(params)` và `useAdminTagsQuery(params)` dùng `page`, `size` (vd `size = 20`), `query` (debounce 300ms cho ô `Tìm tag…`).
  - Bổ sung thanh phân trang gọn (Trang trước / Trang sau + tổng `totalElements`) ở đáy `AdminCollectionsCard` và `AdminTagsCard` bên trong khung cuộn độc lập hiện có.
- [ ] **Step 4 (Unit Test & Check):** Cập nhật `AdminDocumentsPage.test.tsx` (khớp queryKey mới + kiểm tra phân trang/tìm kiếm), chạy `bun test && bun run type-check && bun run lint && bun run build` trong `app/frontend`.
- [ ] **Step 5 (Commit):** `feat(phase2): client-side PDF page thumbnails on U04 and server pagination on M07`.

---

### Task 6: Gợi ý phân loại AI theo từng dòng trên Danh sách tài liệu Admin (`M05`)

**Gaps bao phủ:** `#47` (`M05` cột `"Gợi ý phân loại"` theo từng dòng).

**Files:**
- Modify Backend: `app/backend/src/main/java/com/cloudian/backend/modules/document/dto/DocumentSubmissionResponse.java`, `DocumentService.java`, `repositories/AgentClassificationRepository.java` (batch load gợi ý AI mới nhất theo `List<UUID> submissionIds` để tránh N+1)
- Modify FE: `app/frontend/src/features/documents/document.type.ts`, `document.service.ts`, `app/frontend/src/features/admin/components/AdminDocumentRow.tsx`
- Test: `DocumentServiceTest*.java`, `AdminDocumentListFilter.test.tsx`.

**Steps:**
- [ ] **Step 1 (Backend Batch Query & DTO):** Thêm query batch trong `AgentClassificationRepository` lấy bản ghi `AgentClassification` (kèm collection suggestions) mới nhất cho tập `List<UUID> submissionIds` trong 1 query. Mở rộng `DocumentSubmissionResponse` (kèm constructor cũ) thêm trường `aiSuggestedCollectionNames: List<String>`.
- [ ] **Step 2 (Backend Unit Test):** Viết unit test kiểm tra `DocumentService` trả đúng gợi ý AI mới nhất cho bài đã phân loại và rỗng cho bài chưa có kết quả AI (không dùng `collectionSlugs` đã gắn làm gợi ý AI). Chạy `./gradlew test --tests "*Document*Test*"`.
- [ ] **Step 3 (OpenAPI & Frontend M05):** Sinh lại `api-contract.ts`. Cập nhật `AdminDocumentRow.tsx` hiển thị cột `"Gợi ý phân loại"` từ `aiSuggestedCollectionNames` (hiện tên collection AI gợi ý + icon Sparkles; hiện `"Đang phân tích…"` khi `PENDING_PROCESSING`; hiện `"—"` khi chưa có gợi ý).
- [ ] **Step 4 (Frontend Unit Test & Check):** Chạy `bun test && bun run type-check && bun run lint` trong `app/frontend`.
- [ ] **Step 5 (Commit):** `feat(phase2): expose latest AI classification suggestions on M05 list`.

---

## Wave 3 — Diễn đàn (Media, Reaction, Lọc, Thống kê & Hồ sơ tác giả)

### Task 7: Upload ảnh bìa & ảnh chèn trong bài viết Diễn đàn (`U01`, `U06`, `U07`, `U08`)

**Gaps bao phủ:** `#6`, `#16` (phần ảnh bìa), `#21`, `#23` (`"Cùng chủ đề"` + ảnh thật), `#24` (`U08` tải ảnh bìa & ảnh chèn trong bài).

**Files:**
- Create: `docs/database/migration/20261205_03_add_forum_post_media.sql`
- Create/Modify Backend: `models/ForumPost.java` (`coverImageKey`), `models/ForumPostMedia.java`, `repositories/ForumPostMediaRepository.java`, `modules/forum/ForumMediaService.java` (tái sử dụng `ImageUploadService.uploadImage(file, folder, 5MB)`), `ForumMediaController.java`, `ForumContent.java` (cho phép node `"image"` với `mediaId` hợp lệ, chặn `javascript:`/`data:`), `ForumPostService.java`, `ForumModerationService.java` (ký lại presigned URL mới cho các node ảnh theo `mediaId` khi đọc bài để ảnh không bị hết hạn!), `dto/CreateForumPostRequest.java`, `UpdateForumPostRequest.java`, `ForumPostResponse.java`, `ForumPostSummaryResponse.java`
- Modify FE: `app/frontend/package.json` (`bun add @tiptap/extension-image`), `forum.service.ts`, `forum.hooks.ts`, `components/ForumContentEditor.tsx`, `components/ForumContentView.tsx` (thêm extension `Image` để hiển thị ảnh chèn trên U07 và M08!), `pages/ForumPostEditorPage.tsx`, `pages/ForumPostPage.tsx`, `components/ForumPostCard.tsx`, `features/dashboard/components/HomeFeedPost.tsx`
- Test: `ForumMediaServiceTest.java`, `ForumContentTest*.java`, `ForumPostCard.test.tsx`, `ForumPostEditorPage.test.tsx`.

**Steps:**
- [ ] **Step 1 (Viết SQL Migration):** Tạo `docs/database/migration/20261205_03_add_forum_post_media.sql` thêm cột `cover_image_key TEXT` trên `forum_post` và bảng `forum_post_media` (`id`, `post_id` nullable khi đang soạn, `uploader_user_id`, `object_key`, `mime_type`, `size_bytes`, `created_at`).
- [ ] **Step 2 (CHECKPOINT):**
  > [!IMPORTANT]
  > **DỪNG & CHỜ NGƯỜI DÙNG CHẠY TRƯỚC:** Yêu cầu người dùng chạy `docs/database/migration/20261205_03_add_forum_post_media.sql` lên database production/Supabase trước khi tiếp tục.
- [ ] **Step 3 (Backend Upload, `ForumContent` node `image` & Re-sign URL khi đọc):**
  - Tạo `ForumMediaController` (`POST /forum/media`, `multipart/form-data`) và `ForumMediaService` tái sử dụng `ImageUploadService.uploadImage(file, "forum-media/" + userId, 5MB)` trả `{ mediaId, url }`.
  - Cập nhật `ForumContent.java`: bổ sung `"image"` vào whitelist `NODE_TYPES`, chỉ chấp nhận `attrs.mediaId` (UUID hợp lệ) và `alt` (text thuần), **chặn** URL `javascript:`/`data:` hoặc URL ngoài không tin cậy.
  - Mở rộng `CreateForumPostRequest` / `UpdateForumPostRequest` nhận `coverMediaId` (nullable) và trích `mediaId` từ các node `"image"` trong JSON nội dung; `ForumPostService` kiểm tra `uploader_user_id == currentUserId` rồi gắn `post_id` vào `forum_post_media`.
  - Khi đọc chi tiết bài (`ForumPostService.get` và `ForumModerationService.get`), nạp các `forum_post_media` của bài và **điền presigned GET URL mới nhất vào `attrs.src`** của từng node `"image"` (tránh ảnh chèn trong bài bị gãy sau khi presigned URL hết hạn). Trả `coverImageUrl` (presigned URL hoặc `null`) trong `ForumPostResponse` và `ForumPostSummaryResponse`.
- [ ] **Step 4 (Backend Unit Test):** Viết `ForumMediaServiceTest.java` & cập nhật `ForumContentTest*` (validate node `image` hợp lệ / từ chối `javascript:`, kiểm quyền sở hữu `mediaId`, ký lại URL khi đọc bài). Chạy `./gradlew test --tests "*Forum*Test*"`.
- [ ] **Step 5 (OpenAPI & Frontend U08, U07, U06, U01):**
  - Sinh lại `api-contract.ts` và cài `@tiptap/extension-image` (`bun add @tiptap/extension-image`).
  - Cấu hình custom Tiptap `Image` extension (lưu `mediaId` trong attrs) cho **cả** `ForumContentEditor.tsx` và `ForumContentView.tsx` (để ảnh hiển thị trên U07 lẫn modal duyệt bài M08).
  - Trên `ForumPostEditorPage.tsx` (U08): bật tải lên / xem trước / xóa ảnh bìa và nút chèn ảnh trong nội dung.
  - Trên `ForumPostPage.tsx` (U07), `ForumPostCard.tsx` (U06) và `HomeFeedPost.tsx` (U01): hiển thị `coverImageUrl` thật khi có, **ẩn hoàn toàn** khối placeholder nếu bài không có ảnh; đổi tiêu đề `"Bài liên quan"` → `"Cùng chủ đề"` trên U07.
- [ ] **Step 6 (Frontend Unit Test & Check):** Cập nhật test và chạy `bun test && bun run type-check && bun run lint` trong `app/frontend`.
- [ ] **Step 7 (Commit):** `feat(phase2): forum cover and inline image upload`.

---

### Task 8: Reaction trên thẻ bài, Tab "Chưa có trả lời", Thống kê "Bài của tôi" & Hồ sơ tác giả công khai

**Gaps bao phủ:** `#16` (phần `reactions` + vote trực tiếp U06/U01), `#18` (`unanswered` U06), `#19` (đếm bài của tôi theo trạng thái U06), `#22` (hồ sơ tác giả công khai U07).

**Files:**
- Modify Backend: `repositories/ForumPostRepository.java`, `repositories/PostReactionRepository.java`, `repositories/CommentRepository.java`, `modules/forum/ForumPostService.java`, `ForumPostController.java`, `dto/ForumPostListRequest.java`, `dto/ForumPostSummaryResponse.java`, `dto/ForumAuthorProfileResponse.java` (mới)
- Modify FE: `forum.service.ts`, `forum.hooks.ts`, `forum.keys.ts`, `forum-feed.utils.ts`, `pages/ForumFeedPage.tsx`, `components/ForumPostCard.tsx`, `components/ForumFeedAside.tsx`, `pages/ForumPostPage.tsx`, `features/dashboard/components/HomeFeedPost.tsx`
- Test: `ForumPostServiceTest*.java`, `ForumFeedPage.test.tsx`, `ForumPostCard.test.tsx`, `ForumPostPage.test.tsx`.

**Steps:**
- [ ] **Step 1 (Backend `reactions` batch + lọc `unanswered`):**
  - Trong `ForumPostService.search`: batch-load tổng `LIKE`/`DISLIKE` và `myReaction` của `currentUserId` cho danh sách `postIds` trên trang hiện tại, trả `reactions: ForumReactionSummaryResponse` trong `ForumPostSummaryResponse` (kèm constructor cũ).
  - Thêm boolean `unanswered` (mặc định `false`) vào `ForumPostListRequest`; cập nhật **cả query chính lẫn `countQuery`** trong `ForumPostRepository.searchApproved` lọc `NOT EXISTS (SELECT 1 FROM comment c WHERE c.forum_post_id = p.id AND c.deleted_at IS NULL AND CAST(c.status AS text) = 'VISIBLE')` khi `unanswered = true` trước phân trang (khớp đúng điều kiện đếm `commentCount`).
- [ ] **Step 2 (Backend thống kê "Bài của tôi" & Hồ sơ tác giả công khai):**
  - Bổ sung `GET /forum/posts/mine/status-counts` trong `ForumPostController` (tái sử dụng `ForumPostStatusCountResponse`, nhóm theo `status` của `currentUserId` với `deletedAt IS NULL`).
  - Bổ sung `GET /forum/posts/{postId}/author-profile` (với `@PathVariable("postId") UUID postId`): nếu bài **không ẩn danh**, trả `{ userId, fullName, avatarUrl, approvedPostCount, visibleCommentCount }`; nếu bài **ẩn danh**, trả `anonymous: true` và **không** trả `userId`, `avatarUrl` hay thống kê để tuyệt đối không lộ danh tính thật.
- [ ] **Step 3 (Backend Unit Test):** Viết unit test cho batch reaction summary, lọc `unanswered` (gồm case bình luận đã bị gỡ `REMOVED`), đếm `mine/status-counts`, và kiểm tra bài ẩn danh không lộ `userId`/thống kê. Chạy `./gradlew test --tests "*Forum*Test*"`.
- [ ] **Step 4 (OpenAPI & Frontend U01, U06, U07):**
  - Sinh lại `api-contract.ts`.
  - Thay link vote tĩnh trên `ForumPostCard.tsx` (U06) và `HomeFeedPost.tsx` (U01) bằng `ForumReactionButtons` tương tác trực tiếp (đồng bộ cache danh sách).
  - Truyền `unanswered: tab === 'unanswered'` từ `ForumFeedPage.tsx` lên API `searchForumPosts` (bỏ lọc client-side trên 1 trang).
  - Nối `MyPostStats` trong `ForumFeedAside.tsx` vào `GET /forum/posts/mine/status-counts`.
  - Hiển thị hồ sơ tác giả công khai (avatar thật, tên, số bài viết, số bình luận) trong cột phải của `ForumPostPage.tsx` (bài ẩn danh giữ avatar `?` + biệt danh).
- [ ] **Step 5 (Frontend Unit Test & Check):** Chạy `bun test && bun run type-check && bun run lint` trong `app/frontend`.
- [ ] **Step 6 (Commit):** `feat(phase2): forum card reactions, server unanswered filter, my post counts and author profile`.

---

## Wave 4 — Server, Lời mời, Chat & Cuộc gọi

### Task 9: Sửa ảnh lời mời `A05`, chi tiết lời mời & danh sách Server (`U09`, `U11`)

**Gaps bao phủ:** `#2` (`A05` presigned URL + mô tả/thành viên/người tạo link), `#26` (`U09` avatar thành viên rút gọn), `#28` (`U09` ảnh & số thành viên lời mời trực tiếp), `#33` (`U11` danh sách lời mời trực tiếp đã gửi, giữ tìm email & SHA-256 hash).

**Files:**
- Modify Backend: `modules/serverinvite/invitelink/InviteLinkService.java`, `dto/InviteLinkDetailsResponse.java`; `modules/serverinvite/directinvite/DirectInviteService.java`, `DirectInviteController.java`, `dto/MyDirectInviteResponse.java`; `modules/server/ServerService.java`, `dto/ServerResponse.java`
- Modify FE: `features/server/components/InviteJoinCard.tsx`, `ServerCard.tsx`, `ServerInviteModal.tsx`, `DirectInviteForm.tsx`, `pages/ServerListPage.tsx`
- Test: `InviteLinkServiceTest*.java`, `DirectInviteServiceTest*.java`, `ServerServiceTest*.java`, `InviteJoinCard.test.tsx`.

**Steps:**
- [ ] **Step 1 (Backend sửa `A05` & `DirectInvite`):**
  - Trong `InviteLinkService.getInviteLinkDetails`: ký presigned URL cho `server.getGroupImageUrl()` qua `StorageService` (khắc phục lỗi trả raw MinIO key); bổ sung `description`, `memberCount`, `inviterName` (từ `invite.getCreatedBy().getFullName()`, **không** trả email công khai) vào `InviteLinkDetailsResponse` (kèm constructor cũ).
  - Trong `DirectInviteService.getMyDirectInvites`: bổ sung `groupImageUrl` (đã ký presigned URL) và `memberCount` vào `MyDirectInviteResponse`.
  - Trong `DirectInviteController`: bổ sung `GET /servers/{serverId}/direct-invites` (`@PathVariable("serverId")`, bảo vệ bằng `@PreAuthorize("@serverAccess.isOwner(#serverId)")`) trả danh sách lời mời trực tiếp đang `PENDING` của server cho chủ server xem trong `U11`.
- [ ] **Step 2 (Backend `ServerResponse` thành viên rút gọn):** Trong `ServerService.listMine`, batch-load tối đa 4 thành viên đầu tiên mỗi server (gồm `userId`, `fullName`, `avatarUrl` đã ký) và trả trong `ServerResponse.memberPreviews` (1 query batch, không N+1).
- [ ] **Step 3 (Backend Unit Test):** Chạy `./gradlew test --tests "*Invite*Test*" --tests "*ServerServiceTest*"` xác nhận `groupImageUrl` là URL đã ký, `inviterName` không lộ email, `memberPreviews` giới hạn 4 người.
- [ ] **Step 4 (OpenAPI & Frontend A05, U09, U11):**
  - Sinh lại `api-contract.ts`.
  - Cập nhật `InviteJoinCard.tsx` (A05): hiển thị ảnh server thật, `inviterName`, `description`, `memberCount` và bỏ ảnh bìa placeholder cứng.
  - Cập nhật `ServerCard.tsx` và `InviteCard` trong `ServerListPage.tsx` (U09): hiển thị `memberPreviews` thật và `groupImageUrl` + `memberCount` cho lời mời.
  - Cập nhật `DirectInviteForm.tsx` / `ServerInviteModal.tsx` (U11): hiển thị danh sách lời mời trực tiếp đang chờ (giữ nguyên tìm chính xác email và giữ bảo mật SHA-256 hash cho link mời).
- [ ] **Step 5 (Frontend Unit Test & Check):** Chạy `bun test && bun run type-check && bun run lint` trong `app/frontend`.
- [ ] **Step 6 (Commit):** `feat(phase2): invite details presigned URLs, server member previews and sent invite list`.

---

### Task 10: Overview cuộc gọi từ Postgres & hiển thị đầy đủ trên `U01`, `U09`, `U10`, `U12/U13`

**Gaps bao phủ:** `#5` (`U01` chi tiết cuộc gọi), `#27` (`U09` số người đang gọi), `#29` (phần cuộc gọi trên `U10/P01c`), `#36` (`U12/U13` hiển thị `activeCall.participants` kèm `avatarUrl` và `server.groupImageUrl` thật).

**Files:**
- Modify Backend: `repositories/CallSessionRepository.java`, `repositories/CallParticipationRepository.java`, `modules/home/HomeOverviewService.java`, `dto/HomeOverviewResponse.java`, `modules/call/dto/ActiveCallResponse.java`, `modules/call/CallSessionLiveKitService.java` (trả thêm `avatarUrl` đã ký cho từng `ActiveCallResponse.Participant`)
- Modify FE: `features/dashboard/components/HomeAside.tsx`, `features/server/components/ServerCard.tsx`, `ServerDetailHeader.tsx`, `ServerSidePanel.tsx`, `ServerInviteModal.tsx`, `features/call/components/CallLobby.tsx`, `pages/CallRoomPage.tsx`
- Test: `HomeOverviewServiceTest*.java`, `CallLobby.test.tsx`, `ServerDetailHeader.test.tsx`.

**Steps:**
- [ ] **Step 1 (Backend Overview cuộc gọi từ Postgres & `Participant.avatarUrl`):**
  - Thêm query lấy danh sách `CallSession` đang `ACTIVE` thuộc các server của user kèm `startedAt` và đếm `CallParticipation` đang hiện diện (`leftAt IS NULL`) trực tiếp từ Postgres (không gọi LiveKit RPC N lần). Giữ nguyên `callingServerIds` để tương thích ngược và bổ sung `activeCalls` vào `HomeOverviewResponse`.
  - Mở rộng `ActiveCallResponse.Participant` thêm `avatarUrl` (kèm constructor 2 tham số cũ) và điền từ `UserProfileImageService` trong `CallSessionLiveKitService`.
- [ ] **Step 2 (Backend Unit Test):** Chạy `./gradlew test --tests "*HomeOverviewServiceTest*" --tests "*CallSession*Test*"` xác nhận overview không gọi LiveKit RPC, trả đúng `startedAt` và `participantCount`.
- [ ] **Step 3 (OpenAPI & Frontend U01, U09, U10, U12/U13):**
  - Sinh lại `api-contract.ts`.
  - `HomeAside.tsx` (U01) và `ServerCard.tsx` (U09): hiển thị số người đang gọi và thời lượng tính client từ `startedAt` (tái sử dụng `useCallDuration`).
  - `ServerDetailHeader.tsx` & `ServerSidePanel.tsx` (U10/P01c): gọi `useActiveCall(serverId)` khi server đang LIVE (hoặc dùng `activeCalls`) để hiện thời lượng và số người gọi.
  - `CallLobby.tsx` (U12): hiển thị danh sách avatar/tên từ `activeCall.participants`; dùng `server.groupImageUrl` thật ở `CallLobby`, `CallRoomPage` và `ServerInviteModal`.
- [ ] **Step 4 (Frontend Unit Test & Check):** Chạy `bun test && bun run type-check && bun run lint` trong `app/frontend`.
- [ ] **Step 5 (Commit):** `feat(phase2): Postgres-backed live call summaries and call lobby participant display`.

---

### Task 11: Chat nâng cao — Đính kèm `PDF/TXT/DOCX`, Tìm tin nhắn, Lịch sử Ảnh/Tệp/Link & Sự kiện cuộc gọi (`U10`)

**Gaps bao phủ:** `#29` (phần tìm tin nhắn server-side), `#30` (ảnh/tệp/link toàn lịch sử), `#31` (tệp chat PDF/TXT/DOCX), `#32` (sự kiện hệ thống cuộc gọi trong hội thoại).

**Files:**
- Create: `docs/database/migration/20261205_04_enhance_chat_messages_and_attachments.sql`
- Modify Backend: `models/ChatMessage.java` (thêm `messageType`: `USER | CALL_STARTED | CALL_ENDED`), `repositories/HomeQueryRepository.java` (lọc `m.messageType = 'USER'` trong `findRecentMessagesInMyServers`), `modules/chat/ChatAttachmentService.java` (rẽ nhánh cho `PDF/TXT/DOCX` ≤ 5 MB mà **không** nới lỏng `ImageUploadService`), `ChatMessageCommandService.java` & `MessageReactionService.java` (chặn edit/delete/react trên tin nhắn hệ thống), `ChatMessageController.java` + service tìm kiếm & liệt kê ảnh/tệp/link toàn lịch sử, `modules/call/CallSessionService.java` (ghi sự kiện ở `startCall` và cả **4 nhánh kết thúc cuộc gọi** + chỉ gọi `RealtimeGatewayClient.notifyChatCreated` **sau commit** qua `TransactionSynchronizationManager.afterCommit`)
- Modify Gateway: `app/realtime-gateway/src/contracts/realtime.ts` (**BẮT BUỘC** thêm `messageType: z.enum(["USER", "CALL_STARTED", "CALL_ENDED"]).optional()` vào `ChatMessageDtoSchema` và `ChatMessageChangedEventSchema` vì schema đang `.strict()`!)
- Modify FE: `features/chat/chat.service.ts`, `chat.hooks.ts`, `components/ChatComposer.tsx`, `ChatMessageAttachments.tsx`, `ChatMessageItem.tsx`, `features/server/components/ServerDetailHeader.tsx`, `ServerSidePanel.tsx`
- Test: `ChatAttachmentServiceTest*.java`, `ChatHistorySearchServiceTest.java`, `CallSessionServiceTests.java`, `bun run typecheck && bun test` ở `app/realtime-gateway`, `ChatComposer.test.tsx`.

**Steps:**
- [ ] **Step 1 (Viết SQL Migration):** Tạo `docs/database/migration/20261205_04_enhance_chat_messages_and_attachments.sql` thêm `message_type VARCHAR(32) NOT NULL DEFAULT 'USER'` trên `chat_message` (giữ nguyên `sender_user_id NOT NULL` và `client_request_id NOT NULL` để không phá schema hiện tại) kèm index `(server_id, created_at DESC)` cho tìm kiếm/lọc.
- [ ] **Step 2 (CHECKPOINT):**
  > [!IMPORTANT]
  > **DỪNG & CHỜ NGƯỜI DÙNG CHẠY TRƯỚC:** Yêu cầu người dùng chạy `docs/database/migration/20261205_04_enhance_chat_messages_and_attachments.sql` lên database production/Supabase trước khi chạy backend.
- [ ] **Step 3 (Gateway Zod Schema `.strict()`):** Cập nhật `ChatMessageDtoSchema` và `ChatMessageChangedEventSchema` trong `app/realtime-gateway/src/contracts/realtime.ts` thêm `messageType: z.enum(["USER", "CALL_STARTED", "CALL_ENDED"]).optional()` trước khi backend gửi trường này (tránh làm hỏng toàn bộ realtime chat!).
- [ ] **Step 4 (Backend tệp PDF/TXT/DOCX, Tìm tin nhắn & Lịch sử Ảnh/Tệp/Link):**
  - Trong `ChatAttachmentService.java`: giữ luồng ảnh PNG/JPEG/WEBP dùng `ImageUploadService`; bổ sung nhánh riêng validate `PDF, TXT, DOCX` (kiểm tra MIME + đuôi tệp/magic bytes, ≤ 5 MB), lưu `Media` (`fileName`, `mimeType`, `sizeBytes` đã có sẵn trên `Media.java` và `ChatAttachmentResponse.java`) kèm presigned URL có kiểm quyền `@PreAuthorize("@serverAccess.isMember(#serverId)")`.
  - Thêm `GET /servers/{serverId}/messages/search?q=&page=&size=` (`@PathVariable("serverId")`, lọc `deletedAt IS NULL AND messageType = 'USER'`).
  - Thêm `GET /servers/{serverId}/media-summary` (tổng ảnh, tổng tệp PDF/TXT/DOCX, tổng link toàn lịch sử) và `GET /servers/{serverId}/attachments?kind=image|file&page=&size=` + `GET /servers/{serverId}/links?page=&size=`.
- [ ] **Step 5 (Backend sự kiện hệ thống cuộc gọi trong chat):**
  - Ghi `ChatMessage` với `messageType = CALL_STARTED` trong `CallSessionService.startCall`, và `CALL_ENDED` (kèm thời lượng) tại **cả 4 nhánh kết thúc cuộc gọi**: `endCall`, `leaveCall` (khi `remainingParticipants == 0`), `handleParticipantLeftWebhook` (khi `remainingParticipants == 0`), và `handleRoomFinishedWebhook`.
  - Đặt `sender = callSession.getCoordinator()` (luôn non-null) và `clientRequestId = UUID.randomUUID()` để thỏa ràng buộc `NOT NULL` + unique hiện có; chỉ phát `RealtimeGatewayClient.notifyChatCreated` trong `TransactionSynchronizationManager.registerSynchronization(... afterCommit)` (không gọi HTTP bên trong `@Transactional`).
  - Lọc `m.messageType = 'USER'` trong `HomeQueryRepository.findRecentMessagesInMyServers`; chặn sửa/xóa/react trên tin nhắn hệ thống trong `ChatMessageCommandService` & `MessageReactionService`.
- [ ] **Step 6 (Backend & Gateway Unit Test):** Chạy `./gradlew test --tests "*Chat*Test*" --tests "*CallSession*Test*"` và `bun run typecheck && bun test` ở `app/realtime-gateway`.
- [ ] **Step 7 (OpenAPI & Frontend U10):**
  - Sinh lại `api-contract.ts`.
  - Bật nút đính kèm tệp trên `ChatComposer.tsx` (`accept=".pdf,.txt,.docx"`), hiển thị thẻ tệp tải được trong `ChatMessageAttachments.tsx`.
  - Hiển thị sự kiện cuộc gọi dạng dòng hệ thống gọn gàng (`.sys` trong thiết kế) ở `ChatMessageItem.tsx` (ẩn nút reply/edit/react).
  - Bật nút tìm trong cuộc trò chuyện ở `ServerDetailHeader.tsx` (gọi API server-side) và nối `"Ảnh & tệp"` / `"Link đã chia sẻ"` trong `ServerSidePanel.tsx` vào API toàn lịch sử.
- [ ] **Step 8 (Frontend Unit Test & Check):** Chạy `bun test && bun run type-check && bun run lint` trong `app/frontend`.
- [ ] **Step 9 (Commit):** `feat(phase2): chat file attachments, history search, shared media and call system events`.

---

## Wave 5 — Thông báo, Báo cáo vi phạm & Hoàn thiện Admin Console (M01–M04)

### Task 12: Thông báo người dùng hoàn chỉnh (`U14`)

**Gaps bao phủ:** `#37` (lọc tab trên server), `#38` (đánh dấu tất cả đã đọc), `#39` (tên/avatar người gửi + thumbnail thật), `#40` (deep link `/settings?tab=documents&submissionId=<id>`).

**Files:**
- Modify Backend: `repositories/NotificationRepository.java`, `modules/notification/NotificationController.java`, `NotificationService.java`, `dto/NotificationListRequest.java`, `dto/NotificationResponse.java`
- Modify FE: `features/notification/notification.service.ts`, `notification.hooks.ts`, `notification.utils.ts`, `pages/NotificationsPage.tsx`, `components/NotificationCard.tsx`, `features/profile/components/MyDocumentsTab.tsx`
- Test: `NotificationServiceTest*.java`, `NotificationsPage.test.tsx`, `SettingsPage.test.tsx`.

**Steps:**
- [ ] **Step 1 (Backend lọc tab, đọc tất cả & actor metadata):**
  - Mở rộng `NotificationListRequest` (kèm constructor cũ) và `NotificationRepository` hỗ trợ lọc theo `tab` (`all | unread | invites | moderation | forum`) **trước khi phân trang**, trả tổng số chính xác.
  - Thêm `PATCH /notifications/read-all` cập nhật tất cả thông báo chưa đọc của `currentUserId` trong 1 query `UPDATE`, trả `UnreadNotificationCountResponse(0)`.
  - Trong `NotificationService.list`: batch-load `actorName` và `actorAvatarUrl` (từ `UserProfileImageService`, ẩn danh/đã xóa thì trả `"Hệ thống"`); với `thumbnailUrl`, chỉ điền khi có media thật (lưu ý: `SERVER_INVITATION` lưu `relatedEntityId = inviteId` nên tra `ServerInvite → Server.groupImageUrl`, bài viết diễn đàn tra `ForumPost.coverImageKey`).
- [ ] **Step 2 (Backend Unit Test):** Chạy `./gradlew test --tests "*Notification*Test*"` kiểm tra lọc phân trang theo từng tab, `read-all` chỉ cập nhật của `currentUserId`, và resolve thumbnail của `SERVER_INVITATION` qua `ServerInvite`.
- [ ] **Step 3 (OpenAPI & Frontend U14 & U15):**
  - Sinh lại `api-contract.ts`.
  - Cập nhật `NotificationsPage.tsx`: truyền `tab` lên server, bỏ lọc client trên 1 trang, bật nút `"Đánh dấu tất cả đã đọc"` gọi mutation `read-all` và cập nhật badge unread.
  - Cập nhật `NotificationCard.tsx`: hiển thị `actorName` + `actorAvatarUrl` thật; chỉ hiển thị thumbnail khi có `thumbnailUrl` (bỏ `PlaceholderPic` giả).
  - Cập nhật `notificationDestination` trong `notification.utils.ts`: thông báo trạng thái tài liệu trỏ tới `/settings?tab=documents&submissionId=<relatedEntityId>`; cập nhật `MyDocumentsTab.tsx` đọc `submissionId` từ URL để highlight và cuộn tới đúng tài liệu.
- [ ] **Step 4 (Frontend Unit Test & Check):** Chạy `bun test && bun run type-check && bun run lint` trong `app/frontend`.
- [ ] **Step 5 (Commit):** `feat(phase2): server-side notification tabs, mark all read, actor info and submission deep link`.

---

### Task 13: Hệ thống Báo cáo vi phạm (`U04`, `U06`, `U07`, `M04`)

**Gaps bao phủ:** `#13` (nút báo cáo U04), `#17` (nút báo cáo U01/U06/U07), `#46` (`M04` quản trị báo cáo vi phạm).

**Files:**
- Create: `docs/database/migration/20261205_05_align_report_tables.sql` (chỉ thêm partial unique index & lookup index — **tận dụng cột `resolution` có sẵn trên `report` và cột JSON `snapshot` có sẵn trên `report_evidence`**, không tạo cột trùng!)
- Create Backend: `repositories/ReportRepository.java`, `repositories/ReportEvidenceRepository.java`, `modules/report/ReportController.java` (`POST /reports`), `AdminReportController.java` (`GET /admin/reports`, `GET /admin/reports/{reportId}`, `PATCH /admin/reports/{reportId}`, `POST /admin/reports/{reportId}/remove-content`), `ReportService.java`, `dto/*` — tái sử dụng entity `Report`, `ReportEvidence`, `AuditLog` (`occurredAt` + `retainUntil`), các action gỡ nội dung có sẵn (`DocumentService.remove`, `ForumModerationService`, `ForumCommentModerationService`, `AdminServerController`) và `AdminForumIdentityController`!
- Create/Modify FE: `features/report/report.service.ts`, `report.hooks.ts`, `components/ReportDialog.tsx`; bật nút Báo cáo trên `PublicDocumentDetailPage.tsx` (U04), `HomeFeedPost.tsx` (U01), `ForumPostCard.tsx` (U06), `ForumPostPage.tsx` (U07); nối `AdminReportsPage.tsx` & `AdminReportDetail.tsx` (M04) vào API thật, xóa `mockReports`.
- Test: `ReportServiceTest.java`, `AdminReportsPage.test.tsx`.

**Steps:**
- [ ] **Step 1 (Viết SQL Migration cho Index):** Xác nhận bảng `report` (đã có `resolution`, `assigned_admin_user_id`, `resolved_by_admin_user_id`, `resolved_at`) và `report_evidence` (đã có `source_type`, `snapshot` JSON, `captured_at`, `purge_at`) tồn tại trên DB. Tạo `docs/database/migration/20261205_05_align_report_tables.sql` bổ sung partial unique index trên `report (reported_by_user_id, target_type, target_id) WHERE status IN ('OPEN', 'IN_REVIEW')` để chống gửi trùng ở tầng DB và index `(target_type, target_id)` để đếm báo cáo trùng nhanh.
- [ ] **Step 2 (CHECKPOINT):**
  > [!IMPORTANT]
  > **DỪNG & CHỜ NGƯỜI DÙNG CHẠY TRƯỚC:** Yêu cầu người dùng kiểm tra bảng `report`/`report_evidence` và chạy `docs/database/migration/20261205_05_align_report_tables.sql` lên database production/Supabase trước khi tiếp tục.
- [ ] **Step 3 (Backend tạo báo cáo & kiểm quyền):** Xây `POST /reports` nhận `{ targetType, targetId, reason, description }`:
  - Kiểm tra target tồn tại và người báo cáo có quyền xem target; chặn báo cáo trùng khi đã có báo cáo `OPEN`/`IN_REVIEW` từ cùng user (`409 Conflict`).
  - Lưu bản chụp nội dung tại thời điểm báo cáo vào **`ReportEvidence`** (`sourceType`, `snapshot` JSON chứa tiêu đề/trích đoạn/tác giả hiển thị, `capturedAt = now`, `purgeAt = now + 180 ngày`).
- [ ] **Step 4 (Backend Admin xử lý báo cáo M04):** Xây `AdminReportController` (`@PreAuthorize("hasRole('ADMIN')")`, mọi `@PathVariable("reportId")` tường minh):
  - `GET /admin/reports?status=&targetType=&q=&page=&size=` dùng đúng `ReportStatus: OPEN | IN_REVIEW | RESOLVED | DISMISSED` và `ReportTargetType`; kèm `duplicateCount` theo `(targetType, targetId)` và snapshot mới nhất từ `ReportEvidence`.
  - `PATCH /admin/reports/{reportId}` cập nhật trạng thái (`IN_REVIEW`, `RESOLVED`, `DISMISSED`), ghi `report.resolution` (ghi chú xử lý) và `AuditLog` (`report`, `occurredAt`, `retainUntil`).
  - `POST /admin/reports/{reportId}/remove-content` gọi trực tiếp service gỡ nội dung hiện có theo `targetType` (tài liệu / bài diễn đàn / bình luận / server), chuyển báo cáo sang `RESOLVED` và ghi `AuditLog`.
  - Với target ẩn danh (`FORUM_POST`/`COMMENT`), frontend tái sử dụng `AdminForumIdentityRevealDialog` gọi `POST /admin/forum/identity-reveals` có sẵn.
- [ ] **Step 5 (Backend Unit Test):** Viết `ReportServiceTest.java` test tạo báo cáo lưu `ReportEvidence`, chặn trùng 409, đếm trùng, cập nhật `report.resolution` và gỡ nội dung ghi `AuditLog`. Chạy `./gradlew test --tests "*ReportServiceTest*"`.
- [ ] **Step 6 (OpenAPI & Frontend U01/U04/U06/U07 & M04):**
  - Sinh lại `api-contract.ts`.
  - Tạo `ReportDialog.tsx` dùng chung và bật nút Báo cáo trên `PublicDocumentDetailPage`, `HomeFeedPost`, `ForumPostCard`, `ForumPostPage`.
  - Nối `AdminReportsPage.tsx` và `AdminReportDetail.tsx` sang API thật (khớp enum `OPEN | IN_REVIEW | RESOLVED | DISMISSED` và `ReportTargetType`), bật nút `"Gỡ nội dung"` và `"Xem danh tính"`, xóa `mockReports` khỏi trang.
- [ ] **Step 7 (Frontend Unit Test & Check):** Cập nhật `AdminReportsPage.test.tsx`, chạy `bun test && bun run type-check && bun run lint` trong `app/frontend`.
- [ ] **Step 8 (Commit):** `feat(phase2): end-to-end violation reporting and admin moderation (M04)`.

---

### Task 14: Quản trị Tài khoản thật (`M02`) & Tìm tài khoản Admin (`M01`)

**Gaps bao phủ:** `#42` (`AdminHeader` đổi thành `"Tìm tài khoản"`), `#44` (`M02` danh sách phân trang/lọc theo `UserAccount` thật, số bài/tài liệu per user, khóa/mở khóa có kiểm quyền & audit).

**Files:**
- Create Backend: `modules/user/AdminAccountController.java` (`GET /admin/accounts`, `PATCH /admin/accounts/{userId}/status`), `AdminAccountService.java`, `dto/AdminAccountResponse.java`, `dto/AdminAccountPageResponse.java`, `dto/UpdateAccountStatusRequest.java`; bổ sung query aggregate `GROUP BY` đếm `postCount` (`ForumPostRepository`) và `documentCount` (`DocumentRepository`) theo `List<UUID> userIds`
- Create/Modify FE: `components/layout/HeaderSearch.tsx` (đổi placeholder/label admin thành `"Tìm tài khoản…"`), Create `features/admin/admin-accounts.service.ts` & `admin-accounts.hooks.ts`, Modify `pages/AdminAccountsPage.tsx` (nối API thật, khớp enum `UserAccount`, bỏ thao tác hàng loạt & `mockUsers`)
- Test: `AdminAccountServiceTest.java`, `AdminAccountsServers.test.tsx`.

**Steps:**
- [ ] **Step 1 (Backend API M02):** Xây `AdminAccountController` (`@PreAuthorize("hasRole('ADMIN')")`, `@PathVariable("userId")`):
  - `GET /admin/accounts?q=&role=&accountType=&status=&page=&size=` tìm theo `fullName`/`email`, lọc theo `systemRole` (`USER | ADMIN`), `accountType` (`PERSONAL | UIT`), `accountStatus` (`UNVERIFIED | ACTIVE | BANNED`). Batch-load `postCount` và `documentCount` cho các `userId` trên trang hiện tại (2 query `GROUP BY`, không N+1).
  - `PATCH /admin/accounts/{userId}/status` đổi giữa `ACTIVE` và `BANNED` kèm lý do: **chặn tự khóa chính mình (`400`)**, **chặn khóa admin `ACTIVE` cuối cùng (`409`)**, gọi `RefreshSessionRepository.revokeAllActiveByUserId(userId, now)` (đã có sẵn) khi khóa, và ghi `AuditLog` (`occurredAt`, `retainUntil`).
- [ ] **Step 2 (Backend Unit Test):** Viết `AdminAccountServiceTest.java` test phân trang/lọc, batch count bài/tài liệu, chặn tự khóa, chặn khóa admin cuối, gọi `revokeAllActiveByUserId` & ghi audit. Chạy `./gradlew test --tests "*AdminAccountServiceTest*"`.
- [ ] **Step 3 (OpenAPI & Frontend M01/M02):**
  - Sinh lại `api-contract.ts`.
  - Đổi placeholder của `HeaderSearch` (`scope="admin"`) thành `"Tìm tài khoản theo tên, email…"`.
  - Nối `AdminAccountsPage.tsx` vào API thật: cập nhật bộ lọc theo đúng `UserAccount` (`Vai trò: Người dùng / Quản trị viên`, `Loại: Sinh viên UIT / Cá nhân`, `Trạng thái: Hoạt động / Chưa xác thực / Bị khóa`), hiển thị thật cột `Loại` và `Bài / tài liệu`, bỏ các nút thao tác hàng loạt chưa hỗ trợ, giữ hành động khóa/mở khóa thật (ẩn khóa với chính mình) và xóa `mockUsers` khỏi trang.
- [ ] **Step 4 (Frontend Unit Test & Check):** Cập nhật `AdminAccountsServers.test.tsx`, chạy `bun test && bun run type-check && bun run lint` trong `app/frontend`.
- [ ] **Step 5 (Commit):** `feat(phase2): real admin account management API and M02 integration`.

---

### Task 15: Quản trị Server thật & cưỡng chế `ServerStatus` (`M03`)

**Gaps bao phủ:** `#45` (`M03` danh sách server admin phân trang, khóa/mở khóa có lý do + audit, cưỡng chế `LOCKED`/`CLOSED` ở backend, bỏ cột phụ mock).

**Files:**
- Modify Backend: `modules/server/AdminServerController.java` (thêm `GET /admin/servers`, `PATCH /admin/servers/{serverId}/status`), `modules/server/ServerService.java` (hoặc tạo `AdminServerService.java`), `dto/AdminServerResponse.java`, `dto/AdminServerPageResponse.java`, `dto/AdminUpdateServerStatusRequest.java`; bổ sung kiểm tra `server.getStatus() == ServerStatus.ACTIVE` ở `RealtimeChatMessageService.java`, `ChatMessageCommandService.java`, `ChatAttachmentService.java`, `ChatShareService.java`, `MessageReactionService.java`, `DirectInviteService.java`, `InviteLinkService.java` (`CallSessionService` đã kiểm tra sẵn)
- Create/Modify FE: mở rộng `features/server/server-admin.service.ts` & `server-admin.hooks.ts` (hoặc tạo `features/admin/admin-servers.service.ts` & `admin-servers.hooks.ts`), Modify `pages/AdminServersPage.tsx` (nối API thật, bỏ cột phụ mock, bật nút Khóa/Mở khóa & Xóa với UUID thật, xóa `mockServers`)
- Test: `AdminServerServiceTest.java`, `ServerStatusEnforcementTest.java`, `AdminAccountsServers.test.tsx`.

**Steps:**
- [ ] **Step 1 (Backend cưỡng chế `ServerStatus`):** Bổ sung guard từ chối thao tác ghi (`403`/`409`) khi `server.getStatus() != ServerStatus.ACTIVE` tại: gửi/sửa/xóa tin nhắn chat (`RealtimeChatMessageService`, `ChatMessageCommandService`), tải đính kèm (`ChatAttachmentService`), chia sẻ vào server (`ChatShareService`), thả/bỏ cảm xúc (`MessageReactionService`), tạo/chấp nhận lời mời trực tiếp (`DirectInviteService`), tạo/tham gia link mời (`InviteLinkService`) — vẫn giữ quyền đọc lịch sử tin nhắn khi `LOCKED`.
- [ ] **Step 2 (Backend API M03):** Bổ sung vào `AdminServerController` (`@PreAuthorize("hasRole('ADMIN')")`, `@PathVariable("serverId")`):
  - `GET /admin/servers?q=&status=&sort=&page=&size=` trả phân trang với UUID thật, `name`, `description`, `groupImageUrl` (presigned), `ownerName`, `memberCount`, `status` (`ACTIVE | LOCKED | CLOSED`), `createdAt`.
  - `PATCH /admin/servers/{serverId}/status` cho admin đổi trạng thái `ACTIVE` / `LOCKED` / `CLOSED` kèm lý do và ghi `AuditLog` (`occurredAt`, `retainUntil`). Giữ nguyên `DELETE /admin/servers/{serverId}` hiện có.
- [ ] **Step 3 (Backend Unit Test):** Viết unit test kiểm tra danh sách phân trang/lọc, đổi trạng thái ghi audit, và chặn chat/attachment/share/reaction/invite khi server ở trạng thái `LOCKED`/`CLOSED`. Chạy `./gradlew test --tests "*AdminServer*Test*" --tests "*ServerStatus*Test*"`.
- [ ] **Step 4 (OpenAPI & Frontend M03):**
  - Sinh lại `api-contract.ts`.
  - Nối `AdminServersPage.tsx` vào API thật: cập nhật bộ lọc trạng thái khớp `ACTIVE | LOCKED | CLOSED`, bỏ các cột/chỉ số không làm (`Hoạt động gần nhất`, `Báo cáo`, `Tin nhắn 30 ngày`, `category`), bật nút **Khóa / Mở khóa server** (mở dialog nhập lý do) và nút **Xóa server** (UUID thật), xóa `mockServers` khỏi trang.
- [ ] **Step 5 (Frontend Unit Test & Check):** Cập nhật `AdminAccountsServers.test.tsx`, chạy `bun test && bun run type-check && bun run lint` trong `app/frontend`.
- [ ] **Step 6 (Commit):** `feat(phase2): real admin server management and backend ServerStatus enforcement`.

---

### Task 16: Thống kê Tổng quan Admin (`M01`) & Dọn dẹp cuối Phase 2

**Gaps bao phủ:** `#43` (`M01` KPI tổng quan, báo cáo chờ xử lý, tài khoản mới + biểu đồ người dùng đăng ký 7 ngày, count sidebar, bỏ biểu đồ nội dung 14 ngày & số báo cáo mock).

**Files:**
- Create Backend: `modules/admin/AdminOverviewController.java` (`GET /admin/overview`), `AdminOverviewService.java`, `dto/AdminOverviewResponse.java`
- Create FE: `features/admin/admin-overview.service.ts`, `admin-overview.hooks.ts`
- Modify FE: `components/AdminSidebar.tsx`, `pages/AdminOverviewPage.tsx`; Delete: `features/admin/admin.mock.ts` (khi không còn file nào import)
- Test: `AdminOverviewServiceTest.java`, `AdminOverviewPage.test.tsx`, `AdminLayout.test.tsx`.

**Steps:**
- [ ] **Step 1 (Backend API `GET /admin/overview`):** Xây `AdminOverviewController` (`@PreAuthorize("hasRole('ADMIN')")`) trả 1 payload thống nhất:
  - `counts`: `{ totalAccounts, totalServers, totalDocuments, pendingReports, pendingDocuments, pendingForumPosts }` (đọc từ count thực tế trên các repository).
  - `newAccounts7Days`: tổng tài khoản tạo trong 7 ngày gần nhất theo múi giờ `Asia/Ho_Chi_Minh`.
  - `registrationsByDay7d`: mảng đủ 7 ngày liên tiếp `{ date: 'YYYY-MM-DD', count }` (điền `0` cho ngày không có đăng ký mới).
  - `latestPendingReports`: tối đa 4 báo cáo `OPEN` mới nhất từ `ReportRepository`.
- [ ] **Step 2 (Backend Unit Test):** Viết `AdminOverviewServiceTest.java` kiểm tra đủ 7 ngày liên tiếp theo `Asia/Ho_Chi_Minh` (gồm ngày 0 đăng ký) và đếm chính xác các KPI. Chạy `./gradlew test --tests "*AdminOverviewServiceTest*"`.
- [ ] **Step 3 (OpenAPI & Frontend M01 + Sidebar):**
  - Sinh lại `api-contract.ts`.
  - Nối `AdminSidebar.tsx` vào `useAdminOverviewQuery()`: thay `PENDING_REPORT_COUNT` mock bằng `pendingReports` thật, hiển thị tổng số thật cho `Danh sách tài liệu`, `Tài khoản`, `Server` (ẩn badge nếu API lỗi, không hiển thị số mock).
  - Nối `AdminOverviewPage.tsx` vào `useAdminOverviewQuery()`: hiển thị đủ 4 KPI thật, vẽ biểu đồ cột SVG **"Người dùng đăng ký · 7 ngày"** (bỏ biểu đồ nội dung 14 ngày), hiển thị bảng **"Báo cáo mới nhất"** liên kết tới `/admin/reports` và giữ **"Tài liệu chờ lâu nhất"**.
- [ ] **Step 4 (Dọn dẹp Mock & Kiểm tra Unit Test toàn bộ):**
  - Grep toàn `app/frontend/src` cho `admin.mock` — xóa `app/frontend/src/features/admin/admin.mock.ts` khi không còn tham chiếu.
  - Chạy unit test nhanh trên từng module (bỏ qua integration test full-flow như `BackendApplicationTests` và `*IntegrationTest*`):
    - `app/backend`: chạy `ControllerPathVariableTests` + bộ unit test các module đã chỉnh (`./gradlew test --tests "*ControllerPathVariableTests*" --tests "*ServiceTest*" --tests "*UtilsTest*" --tests "*NormalizerTest*"`).
    - `app/realtime-gateway`: `bun run typecheck && bun test`.
    - `app/ai`: `pytest`.
    - `app/frontend`: `bun test && bun run type-check && bun run lint && bun run build`.
- [ ] **Step 5 (Commit):** `feat(phase2): real admin overview stats, 7-day registration chart and remove admin mocks`.
