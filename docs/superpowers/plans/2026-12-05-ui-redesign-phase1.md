# UI Redesign — Phase 1 (Nền tảng & UI) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Đưa toàn bộ giao diện `app/frontend` về đúng 100% thiết kế trong `docs/html` (dark + light), kèm luồng điều hướng mới; logic/API giữ nguyên, mọi chỗ thiếu dữ liệu được ghi lại cho Phase 2.

**Architecture:** Thay design tokens trong `src/index.css` bằng token của thiết kế (giá trị theo `data-theme` trên `<html>`), giữ tạm các tên token cũ làm alias để app không vỡ trong lúc chuyển đổi. Dựng lại primitive (CVA) theo class của thiết kế, sau đó dựng shell người dùng (`hdr` + `side` + `center` + `aside` + tab bar điện thoại) và shell admin (`adm-top` + `adm-side`), rồi viết lại từng màn hình, tái sử dụng hooks/services hiện có. Task cuối gỡ alias và code cũ.

**Tech Stack:** React 19, TypeScript strict, Vite 8, Tailwind CSS v4, CVA + `cn()`, TanStack Query 5, react-router-dom 7, lucide-react, Bun (`bun test` với `node:test` + `renderToStaticMarkup`).

**Spec:** `docs/html/*.html` (mỗi file = 1 màn hình; CSS dùng chung nằm ở dòng 9–451 mỗi file, markup màn hình từ dòng 452; `docs/html/index.html` là mục lục; `docs/html/design-system.html` là trang design system). Luật code: `app/frontend/AGENTS.md`.

## Global Constraints

- Mọi luật trong `app/frontend/AGENTS.md` áp dụng: import `@/...`, không `any`, chỉ Tailwind class, token khai báo trong `src/index.css`, CVA cho variant, `cn()` cho class có điều kiện, `hover` / `focus-visible` / `disabled` đầy đủ, label `htmlFor`, `aria-label` cho nút icon.
- Chữ hiển thị (copy) lấy **nguyên văn** từ file HTML tương ứng, tiếng Việt có dấu.
- Font: `Archivo` 400/500/600/700/800 và `JetBrains Mono` 400/500 qua Google Fonts trong `app/frontend/index.html`; body `14px / 1.5`, `-webkit-font-smoothing: antialiased`.
- Giá trị token lấy từ khối **"Flat 2.0 layer"** (`.th-dark` / `.th-light`, dòng 253–275 của mỗi file HTML) — khối này ghi đè khối token gốc (dòng 11–31). Ảnh placeholder dùng `--ph-s/--ph-l/--ph-g/--ph-c` (dòng 355–356). Các quy tắc chỉ có ở một theme (vd `.th-light .card{border-color:transparent}`, `.th-dark .thumb{border-color:#2A2A2A}`, `.th-light .scrim`) được biểu diễn bằng token riêng (Task 1), không rải `dark:` trong page.
- **Test với `renderToStaticMarkup`**: không render được portal (`createPortal`) và `<Navigate>` (điều hướng trong effect). Test dialog thì render phần nội dung (`ModalPanel` hoặc component nội dung dialog), test redirect thì kiểm tra hàm thuần hoặc element `Navigate` trả về. Hook infinite query (`useForumFeed`, `useMyForumPosts`, …) phải `setQueryData` với dạng `{ pages: [...], pageParams: [...] }`. Mọi đọc `window` / `localStorage` / `matchMedia` phải có guard `typeof window !== 'undefined'` + `try/catch`.
- **Checklist vùng giao diện**: đầu mỗi task màn hình, implementer liệt kê mọi vùng nhìn thấy trong `.frame` của file HTML (header, từng card/khối, modal, trạng thái lỗi/rỗng hiển thị trong thiết kế). Khi kết thúc, mỗi vùng phải **đã dựng** hoặc **đã ghi vào file gaps** — ghi checklist này trong mô tả commit.
- **Ảnh so sánh**: mỗi task màn hình chụp ảnh app và ảnh thiết kế (`?theme=dark` / `?theme=light`) ở 1440px (và 390px nếu task có màn P01) bằng Claude in Chrome, đặt cạnh nhau để so; lưu ảnh vào scratchpad, không commit.
- Theme: `localStorage` key `uitc-theme`, giá trị `'light' | 'dark' | 'system'`, mặc định `'system'`. Thuộc tính `data-theme="light|dark"` đặt trên `<html>` trước lần paint đầu.
- Kích thước cố định theo thiết kế: header 64px (`h-16`), sidebar 256px (`w-64`), aside 320px (`w-80`), admin top 56px (`h-14`), admin side 236px, tab bar điện thoại 64px; nút 28/32/40px (`sm/md/lg`), input 36/44px; radius: nút/input 8px, card 12px, panel shell 16px, modal 14px, pill/chip `999px`.
- **Khung nội dung desktop (quyết định ngày 2026-12-05, áp cho U02 trở đi; U01 Trang chủ giữ nguyên)**: khung trong của trang mở rộng tối đa **1440px** (`mx-auto max-w-[1440px]`, trang có aside dùng `PageWithAside width="desktop"`) thay cho bề rộng trong HTML (680–1080px). Chữ và kích thước component được phép **lớn hơn HTML một chút** để hợp màn hình desktop hiện đại (ưu tiên tăng một bậc: cỡ chữ body/label, chiều cao nút/input, padding card), miễn bố cục, component, asset và thứ tự sắp xếp vẫn đúng HTML và responsive vẫn ổn.
- Breakpoint: `< md` (768px) → ẩn sidebar, hiện tab bar dưới (P01a–c); `< xl` (1280px) → ẩn cột `aside`. Không có cuộn ngang ở 390px.
- Icon: `lucide-react`, `strokeWidth={1.6}`, 16px mặc định, 20px trong nav / tab bar / nút cuộc gọi.
- Không tạo dữ liệu giả trong code production. Khi thiết kế cần dữ liệu mà API chưa có: giữ khối UI, hiển thị empty state đúng style thiết kế, và thêm 1 dòng vào `docs/superpowers/plans/2026-12-05-redesign-phase2-gaps.md` theo định dạng `- [Uxx] <khối UI> — cần <dữ liệu/endpoint> — hiện tại: <cách đang hiển thị>`. File này là đầu vào cho plan Phase 2.
- Commit sau mỗi task, message dạng `feat(ui): ...` / `refactor(ui): ...`, **không** thêm dòng Co-Authored-By hay footer Claude.
- Lệnh kiểm tra (chạy trong `app/frontend`): `bun test`, `bun run type-check`, `bun run lint`. Cả ba phải sạch trước khi commit.

## Review Focus

1. **Theme lúc tải trang**: người dùng đã chọn `dark` mở lại app không được nháy nền sáng; chế độ `system` phải đổi theo OS ngay khi OS đổi — test ở Task 1.
2. **Tên dài** (tên server, tiêu đề tài liệu/bài viết tiếng Việt dài) không được đẩy vỡ sidebar, card, bảng — phải `truncate` / `line-clamp-2` như class `ell` / `clamp2` của thiết kế — test ở Task 3 (sidebar) và trong từng task màn hình có danh sách.
3. **Danh sách rỗng / đang tải / lỗi**: không server, không thông báo, không kết quả lọc — mỗi danh sách có Skeleton đúng cấu trúc và empty state; không màn trắng — test empty state trong từng task màn hình.
4. **Điện thoại 390px**: không cuộn ngang, tab bar không che nội dung cuối trang (`pb-16` trên main), `aside` ẩn — test ở Task 3 (class của shell) + kiểm tra trực quan mỗi task.
5. **Bàn phím**: `Ctrl K` / `⌘K` focus ô tìm kiếm (và `preventDefault`), `Escape` đóng menu/modal, `focus-visible` thấy rõ trên cả hai theme — test `isSearchShortcut` ở Task 3, test Escape ở Task 2 (Modal).

---

## Quy trình chuẩn cho task màn hình (Task 5 trở đi)

Mỗi task màn hình làm theo các bước sau; task chỉ ghi phần riêng (file thiết kế, file code, quyết định, assertion của test).

1. Mở file HTML thiết kế trong trình duyệt ở cả `?theme=dark` và `?theme=light` (bề rộng 1440px), đọc markup của vùng `.frame`, lập **checklist vùng giao diện** (xem Global Constraints).
2. **Viết test thất bại** ở `tests/features/<feature>/pages/<Page>.test.tsx` (hoặc theo đường dẫn task ghi): render bằng `renderToStaticMarkup` trong `AuthContext.Provider` + `QueryClientProvider` + `MemoryRouter` (xem mẫu `tests/components/layout/MainLayout.test.tsx`), với hook dữ liệu được thay bằng dữ liệu cố định qua `queryClient.setQueryData(<queryKey từ *.keys.ts>, <data>)` (infinite query dùng dạng `{ pages, pageParams }`). Assertion = các mục liệt kê trong task.
3. Chạy `bun test <file>` → FAIL.
4. Viết lại page/component theo thiết kế, dùng primitive ở Task 2 và layout ở Task 3, giữ nguyên hooks/services hiện có. Component chỉ thuộc feature đặt ở `features/<feature>/components/`. Xóa component cũ không còn dùng.
5. Chạy `bun test <file>` → PASS; rồi `bun test && bun run type-check && bun run lint` → sạch.
6. **Kiểm tra trực quan**: `bun run dev`, chụp ảnh route của màn hình ở 1440px (và 390px), cả dark và light, cạnh ảnh file HTML; sửa đến khi khớp bố cục, khoảng cách, cỡ chữ, màu. Đánh dấu từng mục checklist vùng: đã dựng / đã ghi gaps.
7. Commit (mô tả commit kèm checklist vùng).

---

### Task 1: Design tokens, font và theme (dark/light)

**Files:**

- Modify: `app/frontend/src/index.css` (viết lại)
- Modify: `app/frontend/index.html` (lang `vi`, title `UIT Connect`, Google Fonts, script chống nháy theme)
- Create: `app/frontend/src/lib/theme.ts`
- Create: `app/frontend/src/context/theme-context.ts`, `app/frontend/src/context/ThemeProvider.tsx`, `app/frontend/src/context/useTheme.ts`
- Modify: `app/frontend/src/main.tsx` (bọc `ThemeProvider` ngoài cùng)
- Modify: `app/frontend/src/lib/utils.ts` (`cn` dùng `extendTailwindMerge` để nhận biết cỡ chữ tuỳ biến)
- Create: `docs/superpowers/plans/2026-12-05-redesign-phase2-gaps.md` (tiêu đề + mô tả định dạng)
- Test: `app/frontend/tests/lib/theme.test.ts`, `app/frontend/tests/context/ThemeProvider.test.tsx`, `app/frontend/tests/lib/utils.test.ts` (thêm case)

**Interfaces:**

- Produces (`@/lib/theme`):
  - `type ThemePreference = 'light' | 'dark' | 'system'`
  - `type ResolvedTheme = 'light' | 'dark'`
  - `const THEME_STORAGE_KEY = 'uitc-theme'`
  - `parseThemePreference(value: string | null): ThemePreference` — giá trị lạ hoặc `null` → `'system'`
  - `resolveTheme(preference: ThemePreference, systemPrefersDark: boolean): ResolvedTheme`
- Produces (`@/context/useTheme`): `useTheme(): ThemeContextValue` với `ThemeContextValue = { preference: ThemePreference; resolvedTheme: ResolvedTheme; setPreference: (p: ThemePreference) => void; toggleTheme: () => void }`. `toggleTheme` đặt preference thành theme ngược với `resolvedTheme`.
- Produces (Tailwind tokens, dùng ở mọi task sau):
  - Nền: `bg-app` (`--app-bg`), `bg-ground`, `bg-surface`, `bg-raised`, `bg-hovered` (`--hover`), `bg-sunken`, `bg-stage`, `bg-tile`
  - Viền: `border-line` (`--border`), `border-rule`, `border-control`
  - Chữ: `text-strong`, `text-default` (`--text`), `text-muted`, `text-faint`, `text-accent-ink`, `text-on-accent`
  - Accent: `bg-accent`, `bg-accent-hover`, `bg-accent-soft`, `outline-accent`, `ring-accent-soft`
  - Trạng thái: `text-pos` / `bg-pos-bg`, `text-neg` / `bg-neg-bg` / `bg-neg-fill`, `text-warn` / `bg-warn-bg`, `text-info` / `bg-info-bg`
  - Shadow: `shadow-e1`, `shadow-e2`, `shadow-e3`
  - Token phụ thuộc theme (thay cho quy tắc `.th-light X` / `.th-dark X` của thiết kế): `border-card` (`--card-border`: dark = `--border`, light = `transparent`; dùng cho card, panel shell, admin sidebar), `border-thumb` (dark `#2A2A2A`, light = `--border`), `bg-scrim` (dark `rgba(8,12,24,.55)`, light `rgba(16,24,40,.35)`), `bg-fold` (`--fold`)
  - Cỡ chữ: `text-caption` 12px, `text-label` 13px, `text-body` 14px, `text-section` 15px, `text-title` 22px (700, `-0.02em`). Không đặt màu nào tên `caption/label/body/section/title` để tránh trùng namespace `text-*`.
  - Font: `font-sans` (Archivo), `font-mono` (JetBrains Mono)
  - Variant: `@custom-variant dark (&:where([data-theme=dark], [data-theme=dark] *));`
  - CSS var `--h` (hue) được dùng bởi `PlaceholderPic` / `UserAvatar` (Task 2): khai báo `--ph-s --ph-l --ph-g --ph-c` theo theme (hình người `.pp` và ảnh `.pic` đều dùng bộ này).
- Produces (`@/lib/utils`): `cn` nhận `text-caption|label|body|section|title` (và alias cỡ chữ cũ) là nhóm `font-size`, nên `cn('text-body', 'text-muted')` giữ cả hai.

- [ ] **Step 1: Viết test thất bại cho `@/lib/theme`**

```ts
describe('parseThemePreference', () => {
    it('keeps valid values', () => {
        assert.equal(parseThemePreference('dark'), 'dark');
        assert.equal(parseThemePreference('light'), 'light');
        assert.equal(parseThemePreference('system'), 'system');
    });
    it('falls back to system for null or unknown', () => {
        assert.equal(parseThemePreference(null), 'system');
        assert.equal(parseThemePreference('blue'), 'system');
    });
});
describe('resolveTheme', () => {
    it('follows the OS only for system', () => {
        assert.equal(resolveTheme('system', true), 'dark');
        assert.equal(resolveTheme('system', false), 'light');
        assert.equal(resolveTheme('light', true), 'light');
        assert.equal(resolveTheme('dark', false), 'dark');
    });
});
```

- [ ] **Step 2: Chạy `bun test tests/lib/theme.test.ts`** → FAIL (module không tồn tại).
- [ ] **Step 3: Viết `src/lib/theme.ts`** theo Interfaces.
- [ ] **Step 4: Viết test thất bại cho ThemeProvider và `cn`**: `renderToStaticMarkup(<ThemeProvider><Probe/></ThemeProvider>)` với `Probe` in `preference`/`resolvedTheme` → khi không có `window` (SSR trong test) thì `preference === 'system'` và `resolvedTheme === 'light'`; không throw khi `localStorage` không tồn tại. Thêm vào `tests/lib/utils.test.ts`: `cn('text-body', 'text-muted')` chứa cả hai class; `cn('text-body', 'text-caption') === 'text-caption'`.
- [ ] **Step 5: Viết context/provider/hook và cập nhật `cn`.** State `preference` và `systemPrefersDark` khởi tạo bằng **lazy `useState` initializer** đọc `localStorage` / `matchMedia` (có guard `typeof window` + `try/catch`), để lần render đầu đã khớp giá trị script chống nháy đặt — không được khởi tạo `'system'` rồi sửa trong effect. Lắng nghe `matchMedia('(prefers-color-scheme: dark)')` khi preference là `system`; `useEffect` đặt `document.documentElement.dataset.theme` + `style.colorScheme`; `setPreference` ghi `localStorage`.
- [ ] **Step 6: Viết script chống nháy** trong `index.html` (inline, trước `main.tsx`): đọc `uitc-theme` trong `try/catch`, resolve giống `resolveTheme`, đặt `document.documentElement.dataset.theme`.
- [ ] **Step 7: Viết lại `src/index.css`**: `@import 'tailwindcss'`; `@custom-variant dark ...`; `:root, :root[data-theme='light'] { ...giá trị .th-light }`; `:root[data-theme='dark'] { ...giá trị .th-dark }`; `@theme inline` map ra các token ở Interfaces; global reset (`body { background: var(--app-bg); color: var(--text); font: 14px/1.5 var(--font-sans) }`, `prefers-reduced-motion` tắt transition). Thêm một khối riêng có comment `/* Legacy aliases — xoá ở Task 29 */`, **lập từ đúng khối `@theme inline` hiện tại** của `src/index.css` (mọi tên trong đó phải có alias), ánh xạ:
  - màu: `page→app-bg`, `surface-subtle→raised`, `heading→strong`, `foreground→text`, `foreground-secondary→text`, `subtle→faint`, `placeholder→faint`, `on-brand→on-accent`, `brand→accent`, `brand-start→accent`, `brand-active→accent-hover`, `brand-subtle→accent-soft`, `brand-subtle-hover→accent-soft`, `brand-panel→accent`, `focus→accent`, `line-muted→rule`, `line-subtle→rule`, `line-brand→accent-soft`, `line-brand-hover→accent`, `danger-subtle→neg-bg`, `success-subtle→pos-bg`, `warning-subtle→warn-bg`, `info-subtle→info-bg`, `violet-subtle→accent-soft`, `feedback-danger→neg`, `feedback-danger-border→neg`, `feedback-success→pos`, `feedback-warning→warn`, `feedback-warning-accent→warn`, `feedback-violet→accent-ink`, `info-accent→info`;
  - shadow: `auth-card→e2`, `soft→e1`, `auth-action→e1`, `auth-focus→0 0 0 3px var(--accent-soft)`, `auth-focus-danger→0 0 0 3px var(--neg-bg)`;
  - cỡ chữ: `body-sm→13px`, `body-lg→15px`, `display→28px` (giữ `body`/`title`/`caption` với giá trị mới); font `heading→sans`; `tracking-tightest→-0.02em`; `leading-tight|normal|relaxed` giữ nguyên.
    Ghi danh sách tên alias này vào comment đầu khối — Task 29 dùng đúng danh sách đó để grep.
- [ ] **Step 8: Chạy** `bun test && bun run type-check && bun run lint` → sạch. Mở `bun run dev`, đổi `localStorage.uitc-theme` giữa `dark`/`light`/`system`, reload: không nháy, màu nền đúng `#121212` / `#F3F5FA`.
- [ ] **Step 9: Commit** `feat(ui): add design tokens and dark/light theme`.

---

### Task 2: Primitive components theo thiết kế

**Files:**

- Modify: `src/components/common/buttonVariants.ts`, `Button.tsx`, `inputVariants.ts`, `Input.tsx`, `Modal.tsx`, `modalVariants.ts`, `Tabs.tsx`, `Skeleton.tsx`, `SelectBox.tsx`, `MultiSelectBox.tsx`, `SearchableSelectMenu.tsx`, `DropdownMenu.tsx`, `ConfirmDialog.tsx`, `UserAvatar.tsx`
- Create: `src/components/common/Pill.tsx` + `pillVariants.ts`, `Chip.tsx`, `Card.tsx` + `cardVariants.ts`, `Toggle.tsx`, `Checkbox.tsx`, `CountBadge.tsx`, `Kbd.tsx`, `PlaceholderPic.tsx`, `EmptyState.tsx`, `Notice.tsx`, `Progress.tsx`
- Create: `src/lib/hue.ts`
- Modify: mọi call site theo **bảng ánh xạ** dưới đây (grep riêng cho `<Button`, `<Input`, `<UserAvatar` — `size="compact"` xuất hiện ở cả Button lẫn Input)
- Không xoá `src/components/Avatar.tsx` ở task này (Header/Sidebar cũ còn import; Task 3 xoá)
- Test: `tests/lib/hue.test.ts`, `tests/components/common/primitives.test.tsx`, `tests/components/common/Modal.test.tsx`

**Bảng ánh xạ call site:**

| Component  | Cũ                                                         | Mới                                                                                                                                                |
| ---------- | ----------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Button     | mặc định `variant` = `primary`                       | giữ `primary` làm mặc định                                                                                                                   |
| Button     | mặc định `size` = `default` (56px)                   | mặc định `md` (32px) — call site không ghi `size` sẽ nhỏ lại; kiểm tra trực quan các form auth/upload/editor ở các task màn hình |
| Button     | `size="compact"` / `"default"` / `"icon"` / `"tab"` | `md` / `lg` / `icon` / dùng `Tabs`                                                                                                         |
| Button     | `variant="secondary"` (viền brand)                       | `secondary` = `.btn` viền `control` trung tính (đổi hình thức là chủ ý)                                                              |
| Button     | `variant="tab"`                                           | dùng `Tabs`                                                                                                                                      |
| Input      | `size="compact"` / `"default"`                          | `md` (36px) / `lg` (44px, radius 12px, `shadow-e1`)                                                                                           |
| Input      | `status`, `startIcon`, `endAdornment`                 | **giữ nguyên tên prop**; `status="error"` → viền `neg`                                                                               |
| UserAvatar | `size="sm"` / `"md"`, prop `tone`                     | `size={32}` / `size={40}`, bỏ `tone`                                                                                                         |

**Interfaces:**

- Produces:
  - `Button` props: `variant: 'primary' | 'secondary' | 'ghost' | 'danger' | 'danger-fill'` (mặc định `primary`; `secondary` = viền `control`, nền trong suốt như `.btn`), `size: 'sm' | 'md' | 'lg' | 'icon' | 'icon-lg'` (28 / 32 / 40 / 32×32 / 40×40 tròn như `.ibtn`; mặc định `md`), `shape: 'default' | 'pill'`, `fullWidth: boolean`, cộng mọi prop `button`.
  - `Input` props: `size: 'md' | 'lg'` (mặc định `md`), `status: 'default' | 'error'`, `startIcon?`, `endAdornment?`; focus = `border-accent` + `ring-3 ring-accent-soft`.
  - `Notice` props: `tone: 'pos' | 'neg' | 'warn' | 'info'; icon?: ReactNode; children` — `.notice`, `role="status"` (tone `neg` → `role="alert"`).
  - `Progress` props: `value: number` (0–100, kẹp trong khoảng) — `.progress`, `role="progressbar"` + `aria-valuenow`.
  - `Modal`: tách `ModalPanel` (render inline: `role="dialog"`, `aria-modal`, tiêu đề, nội dung, footer — test được bằng `renderToStaticMarkup`) và `Modal` (portal + `bg-scrim` + khoá cuộn + Escape, bọc `ModalPanel`). Giữ prop hiện có của `Modal` để call site không đổi.
  - `Pill` props: `tone: 'pos' | 'neg' | 'warn' | 'info' | 'neutral' | 'accent'`, children.
  - `Chip` props: `selected?: boolean`, là `button` khi có `onClick`, ngược lại `span`.
  - `Card` props: `interactive?: boolean` (hover `shadow-e2` + `-translate-y-0.5`), `padding: 'none' | 'md' | 'lg'` (0 / 16 / 20px), `as?: 'div' | 'section' | 'article'`.
  - `Toggle` props: `checked: boolean; onCheckedChange: (v: boolean) => void; label: string` — `role="switch"`, `aria-checked`.
  - `Checkbox` props: `checked: boolean | 'indeterminate'; onCheckedChange; label?: string`.
  - `CountBadge` props: `count: number; tone?: 'accent' | 'neutral'; max?: number` (mặc định 99 → `99+`), `count <= 0` → không render.
  - `Kbd` props: children.
  - `PlaceholderPic` props: `seed: string; className?: string; caption?: string; variant?: 'image' | 'server'` — render `.pic` với `--h = hueFromString(seed)`.
  - `UserAvatar` props: `name: string; src?: string | null; size: number; online?: boolean; anonymous?: boolean` — có `src` thì `<img alt={name}>`, không thì `.pp`: hình người (SVG silhouette như trong thiết kế) trên nền `hsl(var(--h) var(--ph-s) var(--ph-l))` với `--h = hueFromString(name)`, `title={name}`; `online` thêm chấm `.st`; `anonymous` → `.pp.anon` (nền `raised`, chữ `?`).
  - `EmptyState` props: `icon?: ReactNode; title: string; description?: string; action?: ReactNode`.
  - `@/lib/hue`: `hueFromString(seed: string): number` — số nguyên `0..359`, cùng seed cùng kết quả.

- [ ] **Step 1: Viết test thất bại**
  - `hueFromString('SE347') === hueFromString('SE347')`; kết quả nguyên trong `[0, 359]` với `''`, `'a'`, chuỗi 500 ký tự tiếng Việt.
  - `renderToStaticMarkup(<Button variant="primary" size="lg">X</Button>)` chứa `h-10` và `bg-accent`; `<Button size="icon" aria-label="Đóng">` chứa `aria-label="Đóng"`.
  - `<CountBadge count={0}/>` render chuỗi rỗng; `<CountBadge count={120}/>` chứa `99+`.
  - `<Toggle checked label="Bật"/>` chứa `role="switch"` và `aria-checked="true"`.
  - `<UserAvatar name="Nguyễn Khả An" size={36} online/>` chứa `--h:` và phần tử trạng thái; với `anonymous` chứa `?`.
  - Modal: export thêm `handleModalKeyDown(event: { key: string }, onClose: () => void): void` gọi `onClose` khi `key === 'Escape'` và không gọi với phím khác — test cả hai. `<ModalPanel title="Mời thành viên">…</ModalPanel>` chứa `role="dialog"` và `aria-modal="true"`.
  - `<Notice tone="neg">Lỗi</Notice>` chứa `role="alert"`; `<Progress value={150}/>` chứa `aria-valuenow="100"`.
  - `<Input size="lg" status="error"/>` chứa `h-11` và `border-neg`.
- [ ] **Step 2: Chạy** `bun test tests/lib/hue.test.ts tests/components/common` → FAIL.
- [ ] **Step 3: Cài đặt primitive** theo class thiết kế (`.btn*`, `.input*`, `.pill*`, `.chip*`, `.card` (viền `border-card`), `.toggle`, `.check`, `.badge`, `.kbd`, `.pic`, `.pp`, `.notice*`, `.progress`, `.modal`, `.scrim`, `.tabs/.tab`, `.seg`, `.floating`). `Tabs` giữ `tablist/tab/tabpanel` + phím mũi tên, thêm `variant: 'underline' | 'segmented'` (`.tabs` / `.seg`). Skeleton dùng `bg-raised`.
- [ ] **Step 4: Cập nhật mọi call site** theo bảng đổi tên ở Interfaces.
- [ ] **Step 5: Chạy** `bun test && bun run type-check && bun run lint` → sạch.
- [ ] **Step 6: Kiểm tra trực quan**: thêm route tạm `/dev/primitives` (chỉ khi `import.meta.env.DEV`) render mọi variant ở cả hai theme, so với `docs/html/design-system.html`. Xoá route tạm trước khi commit.
- [ ] **Step 7: Commit** `feat(ui): rebuild primitives on new design system`.

---

### Task 3: Shell người dùng (header + sidebar + tab bar điện thoại)

**Thiết kế:** `.hdr`, `.side`, `.center`, `.aside` trong `U01-trang-chu.html`; điện thoại `P01a/b/c` (`.tabbar`).

**Files:**

- Create: `src/components/layout/AppShell.tsx` (thay `MainLayout`), `AppHeader.tsx`, `AppSidebar.tsx`, `MobileTabBar.tsx`, `HeaderSearch.tsx`, `CreateMenu.tsx`, `ThemeToggleButton.tsx`, `UserMenu.tsx`, `PageWithAside.tsx`, `UploadPromoCard.tsx`, `src/components/layout/navigation.ts`, `src/lib/keyboard.ts`
- Delete: `src/components/layout/MainLayout.tsx`, `src/components/layout/Sidebar.tsx`, `src/components/Header/Header.tsx`, `src/components/Avatar.tsx`, `src/pages/TestMainLayout.tsx`; test cũ `tests/components/Header/Header.test.tsx`, `tests/components/layout/Sidebar.test.tsx`, `tests/components/layout/MainLayout.test.tsx`, `tests/components/Avatar.test.tsx` (viết lại nội dung tương đương trong test mới); cập nhật `src/routes/AppRoutes.tsx` dùng `AppShell`
- Test: `tests/lib/keyboard.test.ts`, `tests/components/layout/AppShell.test.tsx`, `tests/components/layout/AppSidebar.test.tsx`

**Interfaces:**

- Consumes: primitive Task 2; `useServerList` (`@/features/server/server.hooks`), `useHomeOverview().data.callingServerIds` (`@/features/dashboard/dashboard.hooks` — danh sách server đang có cuộc gọi), `useUnreadNotificationCount` (`@/features/notification/notification.hooks`), `usePopularForumTopics` (`@/features/forum/forum.hooks`, phần tử dạng `{ topic, postCount }`), `useAuth` (vai trò ở `user.systemRole`), `useTheme`, `CreateServerModal`.
- Produces:
  - `AppShell` — route element có `<Outlet/>`; cấu trúc: `AppHeader` (sticky, `h-16`), dưới là `flex`: `AppSidebar` (`hidden md:flex w-64`) + `<main id="main-content" className="min-w-0 flex-1 pb-16 md:pb-0">`; `MobileTabBar` (`fixed bottom-0 md:hidden`).
  - `PageWithAside` props: `children: ReactNode; aside?: ReactNode; width?: 'feed' | 'wide'` — cột giữa `padding 24px 32px` (`px-4 py-4 md:px-8 md:py-6`), `feed` = `max-w-[680px] mx-auto`, `aside` = `hidden xl:flex w-80 border-l border-line bg-surface p-5 flex-col gap-[22px]`. Mọi task màn hình dùng component này.
  - `navigation.ts`: `MAIN_NAV_ITEMS: ReadonlyArray<{ key: 'home' | 'documents' | 'forum' | 'servers' | 'notifications'; label: string; to: string; icon: LucideIcon }>` theo thứ tự **Trang chủ, Tài liệu, Diễn đàn, Server, Thông báo** (`/home`, `/documents`, `/forum`, `/servers`, `/notifications`).
  - `@/lib/keyboard`: `isSearchShortcut(event: { key: string; ctrlKey: boolean; metaKey: boolean }): boolean` — true với `Ctrl+K` / `⌘K`, không phân biệt hoa thường.
  - `navigation.ts`: `hasOwnMobileHeader(pathname: string): boolean` — true với `/documents` (P01b) và `/servers/:serverId` (P01c, dùng `matchPath`); trên `< md` `AppShell` ẩn `AppHeader` ở các route này, page tự render header điện thoại của nó (Task 9, Task 17).
- Quyết định:
  - Header: chữ "UIT Connect" (700, 18px, `-0.02em`) link `/home`; `HeaderSearch` ở giữa (pill 42px, `max-w-[520px]`, nền `app`, `Kbd` "Ctrl K"); nút `Tạo mới` (primary, pill) mở `CreateMenu` gồm **Tải tài liệu lên** → `/documents/upload`, **Viết bài** → `/forum/new`, **Tạo server** → mở `CreateServerModal`; `ThemeToggleButton` (`icon-lg`, `aria-label="Đổi giao diện"`); chuông `icon-lg` link `/notifications` với `CountBadge`; `UserAvatar` 36px mở `UserMenu`: **Hồ sơ & cài đặt** → `/settings`, **Trang quản trị** → `/admin` (chỉ khi `user.systemRole === 'ADMIN'`), **Đăng xuất**.
  - Header điện thoại (`< md`, P01a): chỉ chữ "UIT Connect" + nút tìm kiếm tròn 36px (→ `/documents`) + `UserAvatar` 32px mở `UserMenu`. Trên `< md`, `UserMenu` có thêm **Tạo mới** (3 mục như `CreateMenu`) và **Đổi giao diện** — avatar là lệch có chủ ý khỏi P01a vì không còn chỗ nào khác vào hồ sơ / đăng xuất; ghi chú điều này vào file gaps phần "Quyết định".
  - `HeaderSearch`: `Ctrl K` focus ô; Enter → trong `/forum*` giữ hành vi hiện tại `/forum?q=`, nơi khác → `/documents?q=`.
  - Sidebar: nav 5 mục (active = `bg-accent-soft text-accent-ink font-semibold`, mục Thông báo có `CountBadge tone="neutral"`); `sep`; mục **Server của tôi** liệt kê server từ `useServerList` (ảnh 28px `PlaceholderPic variant="server"` hoặc avatar server, tên `truncate`, `livetag` "LIVE" khi id nằm trong `callingServerIds`), link `/servers/:id`, cuối là **Tạo server** (màu `accent-ink`) mở `CreateServerModal`; `sep`; **Chủ đề theo dõi** dùng tạm `usePopularForumTopics` (tối đa 3, link `/forum?topic=<encodeURIComponent(topic)>`) và ghi gap "cần API chủ đề theo dõi"; `UploadPromoCard` dính đáy: "Để sau" ẩn và lưu `localStorage['uitc-upload-promo-dismissed']='1'` (đọc bằng lazy initializer có guard `typeof window`), "Tải lên" → `/documents/upload`.
  - `MobileTabBar`: 5 mục như nav, icon 20px, chữ 11px, active `text-strong` + icon `text-accent-ink`.

- [ ] **Step 1: Viết test thất bại**
  - `isSearchShortcut({key:'k',ctrlKey:true,metaKey:false})` true; `{key:'K',ctrlKey:false,metaKey:true}` true; `{key:'k',ctrlKey:false,metaKey:false}` false; `{key:'j',ctrlKey:true,metaKey:false}` false.
  - AppShell tại `/home`: markup có `<header`, `<nav aria-label="Điều hướng chính"`, 5 nhãn theo đúng thứ tự (so `indexOf`), `id="main-content"`, chữ `Tạo mới`, `aria-label="Đổi giao diện"`, tab bar có class `md:hidden`, main có `pb-16`.
  - AppSidebar với `setQueryData` 1 server tên dài 120 ký tự: phần tử tên có class `truncate`; server có id trong `callingServerIds` hiện `LIVE`, server khác không; với danh sách rỗng vẫn có mục `Tạo server`; mục active ở `/documents` là `Tài liệu`; link chủ đề `c++` là `href="/forum?topic=c%2B%2B"`.
  - `hasOwnMobileHeader('/documents') === true`, `hasOwnMobileHeader('/servers/abc') === true`, `hasOwnMobileHeader('/servers') === false`, `hasOwnMobileHeader('/home') === false`.
- [ ] **Step 2: Chạy** → FAIL.
- [ ] **Step 3: Cài đặt** các component và thay `MainLayout` bằng `AppShell` trong `AppRoutes`.
- [ ] **Step 4: Chạy** `bun test && bun run type-check && bun run lint` → sạch.
- [ ] **Step 5: Kiểm tra trực quan** `/home` ở 1440px và 390px, cả hai theme, so với U01 (vùng header + sidebar) và P01a (tab bar).
- [ ] **Step 6: Commit** `feat(ui): new app shell with header, sidebar and mobile tab bar`.

---

### Task 4: Routing & luồng điều hướng

**Files:**

- Modify: `src/routes/AppRoutes.tsx` → tách `export function AppRouteTree()` (chỉ `<Routes>`) và `AppRoutes` (bọc `BrowserRouter`)
- Create: `src/routes/route-guards.ts` (hàm thuần), `src/routes/GuestOnly.tsx`, `src/routes/LandingRoute.tsx`
- Modify: `src/components/layout/AuthGuardLayout.tsx` → chỉ còn xử lý trạng thái `isInitializing` (màn tải dùng `bg-app`); việc đẩy người đã đăng nhập khỏi `/`, `/login`, `/register`, `/forgot-password` chuyển hết sang `GuestOnly` (tạm render placeholder có chữ "UIT Connect" + link Đăng nhập/Đăng ký; Task 5 thay bằng trang thật)
- Create: `src/features/profile/pages/SettingsPage.tsx` (tạm ghép `ChangePasswordForm` + `ChangeEmailForm`; Task 20 dựng lại UI)
- Create: `src/features/notification/pages/NotificationsPage.tsx` (tạm dùng `NotificationCard` hiện có; Task 19 dựng lại)
- Delete: `src/pages/ComingSoonPage.tsx` nếu không còn dùng; route `/test-header`, `/test-main-layout`
- Test: `tests/routes/AppRouteTree.test.tsx`

**Interfaces:**

- Produces: `AppRouteTree()`; `route-guards.ts`: `resolveGuestRedirect(isAuthenticated: boolean): string | null` (đã đăng nhập → `'/home'`, chưa → `null`) và `LEGACY_REDIRECTS: Readonly<Record<string, string>>` = `{ '/change-password': '/settings', '/change-email': '/settings' }`; `GuestOnly` dùng `resolveGuestRedirect` để trả `<Navigate replace/>`; bảng route cuối cùng:

| Route                                                                                                                                                                                                                                                      | Element                                       | Layout                                                        |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- | ------------------------------------------------------------- |
| `/`                                                                                                                                                                                                                                                      | `LandingRoute` trong `GuestOnly`          | không                                                        |
| `/login`, `/register`, `/forgot-password`                                                                                                                                                                                                            | page auth trong `GuestOnly`                 | không                                                        |
| `/reset-password`                                                                                                                                                                                                                                        | `ResetPasswordPage` (không bọc GuestOnly) | không                                                        |
| `/invite/:token`                                                                                                                                                                                                                                         | `InviteJoinPage` trong `AuthGuard`        | không                                                        |
| `/servers/:serverId/call`                                                                                                                                                                                                                                | `CallRoomPage` trong `AuthGuard`          | không                                                        |
| `/home`, `/documents`, `/documents/upload`, `/documents/:slug`, `/documents/collections/:slug`, `/forum`, `/forum/new`, `/forum/:postId`, `/forum/:postId/edit`, `/servers`, `/servers/:serverId`, `/notifications`, `/settings` | page tương ứng                             | `AppShell` trong `AuthGuard`                              |
| `/change-password`, `/change-email`                                                                                                                                                                                                                    | `<Navigate to="/settings" replace/>`        | —                                                            |
| `/admin/*`                                                                                                                                                                                                                                               | như hiện tại                               | `AdminLayout`                                               |
| `*`                                                                                                                                                                                                                                                      | `NotFound`                                  | `AppShell` nếu đã đăng nhập, đứng riêng nếu chưa |

- Quyết định: sau đăng nhập thành công giữ logic `auth.redirect.ts` hiện tại (về trang đang định vào, mặc định `/home`).

- [ ] **Step 1: Viết test thất bại** (`<Navigate>` không render được trong static markup, nên redirect được test qua hàm thuần):
  - `resolveGuestRedirect(true) === '/home'`, `resolveGuestRedirect(false) === null`.
  - `LEGACY_REDIRECTS['/change-password'] === '/settings'` và `LEGACY_REDIRECTS['/change-email'] === '/settings'`.
  - render `AppRouteTree` trong `MemoryRouter` + `AuthContext` chưa đăng nhập tại `/` → markup có `UIT Connect` và `href="/login"`.
  - đã đăng nhập tại `/settings` → có chữ `Đổi mật khẩu` và `aria-label="Điều hướng chính"`.
  - đã đăng nhập tại `/khong-ton-tai` → có `404` và `aria-label="Điều hướng chính"`; chưa đăng nhập tại `/khong-ton-tai` → có `404`, không có `aria-label="Điều hướng chính"`.
- [ ] **Step 2: Chạy** → FAIL.
- [ ] **Step 3: Cài đặt** theo bảng; route legacy sinh từ `LEGACY_REDIRECTS`; cập nhật mọi `navigate('/change-password')`, `to="/change-email"` sang `/settings`. Kiểm tra thủ công trên trình duyệt: đã đăng nhập mở `/`, `/login`, `/change-password` đều về đúng đích.
- [ ] **Step 4: Chạy** `bun test && bun run type-check && bun run lint` → sạch.
- [ ] **Step 5: Commit** `feat(ui): restructure routes and navigation flows`.

---

### Task 5: Landing page (L01)

**Thiết kế:** `docs/html/L01-landing-page.html` (khung cố định 1440×4060; các class `.lp-*`).
**Files:** Create `src/features/landing/pages/LandingPage.tsx` + `src/features/landing/components/*` (mỗi section 1 file: `LandingNav`, `LandingHero`, `LandingFeatureSection`, `LandingFaq`, `LandingFooter`); thay `LandingRoute` của Task 4 render `LandingPage`. Token `--l-*` của landing khai báo trong `index.css` theo theme.
**Quyết định:**

- Thiết kế dùng định vị tuyệt đối trên khung 1440px; triển khai bằng flex/grid responsive, giữ đúng thứ tự section, copy, màu và tỉ lệ ở 1440px; ở `< lg` các cột xếp dọc, phần minh hoạ thu nhỏ hoặc ẩn bớt phần trang trí.
- Ô email ở hero: submit → `/register?email=<email>`; `RegisterPage` điền sẵn email từ query (thay đổi nhỏ, làm trong task này).
- Nav: các link section cuộn tới anchor; nút Đăng nhập → `/login`, Đăng ký → `/register`. FAQ: accordion (`button` + `aria-expanded`), mục đầu mở sẵn.
  **Test** (`tests/features/landing/pages/LandingPage.test.tsx`): có `<h1` chứa tiêu đề hero nguyên văn; `href="/login"` và `href="/register"`; form email có `<label` gắn `htmlFor`; FAQ đầu `aria-expanded="true"`, các mục sau `"false"`.
  **Commit:** `feat(ui): landing page`.

---

### Task 6: Xác thực A01–A04

**Thiết kế:** `A01-dang-nhap.html`, `A02-dang-ky.html`, `A03-quen-mat-khau.html`, `A04-dat-lai-mat-khau.html`.
**Files:** Modify `src/features/auth/components/AuthShared.tsx` → `AuthLayout` (cột trái minh hoạ: ảnh/placeholder, thẻ "CLB Học thuật AI · 142 thành viên" và thẻ tài liệu "Đã duyệt" là **minh hoạ tĩnh** đúng thiết kế, tagline; cột phải form), `AccountTypeTabs.tsx` (dùng `Tabs variant="segmented"`: "Sinh viên UIT" / "Tài khoản cá nhân"), `ForgotPasswordForm.tsx`, `ResetPasswordForm.tsx`, các page trong `src/features/auth/pages/`. **Không** xoá `AuthHeader.tsx` (còn dùng bởi `ChangePasswordForm` / `ChangeEmailForm` đến Task 20).
**Quyết định:** cột minh hoạ ẩn ở `< lg`; giữ nguyên logic submit/validate hiện có; lỗi trường dùng `Input invalid` + `help err`.
**Test** (`tests/features/auth/pages/AuthPages.test.tsx`): Login có `Chào mừng trở lại`, `href="/register"`, `href="/forgot-password"`, label `Email` và `Mật khẩu` gắn `htmlFor`; Register có link về `/login`; Forgot/Reset có tiêu đề nguyên văn từ A03/A04.
**Commit:** `feat(ui): redesign auth screens`.

---

### Task 7: Tham gia server qua link mời (A05)

**Thiết kế:** `A05-tham-gia-server-qua-link-moi.html`.
**Files:** `src/features/server/pages/InviteJoinPage.tsx`, `src/features/server/components/InviteJoinCard.tsx`, `InviteStatusMessage.tsx`.
**Quyết định:** A05 là **một card căn giữa** (không dùng `AuthLayout`); giữ `useInviteLinkDetails` / `useJoinServerByInviteMutation`; tham gia thành công → `/servers/:serverId`; "Để sau" → `/home`. Các trạng thái hiển thị bằng `Notice` đúng copy thiết kế: **"Liên kết đã hết hạn"**, **"Liên kết đã bị thu hồi"**, **"Bạn đã là thành viên"** kèm nút **"Mở server"** → `/servers/:serverId`. Ánh xạ lỗi API → trạng thái trong `server-invite.utils.ts` (hàm thuần, test được).
**Test:** với invite hợp lệ có tên server, nút tham gia và `Để sau` (`href="/home"`); ba trạng thái hết hạn / thu hồi / đã là thành viên hiện đúng copy; trạng thái "đã là thành viên" có `href="/servers/<id>"`.
**Commit:** `feat(ui): redesign invite join screen`.

---

### Task 8: Trang chủ (U01) + điện thoại P01a

> **Thiết kế:** `U01-trang-chu.html`, `P01a-dien-thoai-trang-chu.html`.
> **Files:** `src/features/dashboard/pages/HomePage.tsx`; thay `src/features/dashboard/components/*` bằng: `ServerStoriesRow` (vòng `.ring`, `livetag` theo `callingServerIds`, ô "Tạo server" `.ring.add`, **và nhóm người** "Anh, Bảo, Huy, Trâm, Khoa" sau các server — nguồn dữ liệu người: thành viên các server của tôi nếu hook có sẵn, nếu không thì ẩn nhóm người + gap), `HomeFeed` + `FeedPostItem` + `FeedDocumentItem` (`.frow`), `HomeAside` gồm `LiveCallCard`, `ContinueReadingList` ("Tiếp tục xem"), `MyContentList` ("Nội dung của tôi" với `Pill` trạng thái Chờ duyệt / Đã duyệt / Bị từ chối).
> **Quyết định:** dùng `PageWithAside width="feed"`; dữ liệu từ `useHomeOverview`, `useServerList`, `useForumFeed`, `useMySubmissionsQuery`, `useMyForumPosts`. Cuộc gọi đang diễn ra lấy từ `callingServerIds`. Khối nào API chưa có (ví dụ "Tiếp tục xem", thời lượng/người đang chia sẻ màn hình của cuộc gọi) → `EmptyState` hoặc ẩn phần chi tiết + gap. Bấm bài viết → `/forum/:id`; tài liệu → `/documents/:slug`; "Tham gia" cuộc gọi → `/servers/:id/call`.
> **Test:** có `Tiếp tục xem`, `Nội dung của tôi`; item bài viết có `href="/forum/<id>"`; feed rỗng → empty state; tiêu đề dài có class `line-clamp-2`.
> **Commit:** `feat(ui): redesign home page`.

---

### Task 9: Thư viện tài liệu (U02) + điện thoại P01b

**Thiết kế:** `U02-thu-vien-tai-lieu.html`, `P01b-dien-thoai-tai-lieu.html`.
**Files:** `src/features/documents/pages/DocumentsPage.tsx`, `components/DocumentFilter.tsx`; tạo `components/DocumentThumb.tsx` (`.thumb` + nhãn loại file `.ft`), `DocumentCard.tsx`, `CollectionCard.tsx`.
**Quyết định:** hiện bộ lọc nằm trong `useState` — **chuyển sang URL search params** (`q`, và các bộ lọc mà `document-filter.utils.ts` hỗ trợ) qua hai hàm thuần mới `parseDocumentFilterParams(params: URLSearchParams)` / `toDocumentFilterParams(filter)` trong `document-filter.utils.ts`, để header search (`/documents?q=`) và nút Back hoạt động; chip lọc dùng `Chip`; danh sách dùng grid card thumbnail. Header điện thoại riêng theo P01b: tiêu đề **"Thư viện"** + nút tải lên (→ `/documents/upload`), chỉ hiện `< md` (shell đã ẩn header chung qua `hasOwnMobileHeader`).
**Test:** `parseDocumentFilterParams(toDocumentFilterParams(f))` trả lại `f`; filter chip đang chọn có `aria-pressed="true"`; card có `href="/documents/<slug>"`; kết quả rỗng có empty state; `?q=abc` hiện trong ô tìm; header điện thoại có `Thư viện` và `href="/documents/upload"`.
**Commit:** `feat(ui): redesign document library`.

---

### Task 10: Chi tiết bộ sưu tập (U03)

**Thiết kế:** `U03-chi-tiet-bo-suu-tap.html`. **Files:** `src/features/documents/pages/CollectionDetailPage.tsx` (tái dùng `DocumentCard`, `DocumentThumb` của Task 9).
**Test:** có tên bộ sưu tập, breadcrumb về `/documents`, danh sách tài liệu có link; collection không tồn tại → empty state.
**Commit:** `feat(ui): redesign collection detail`.

---

### Task 11: Chi tiết tài liệu (U04)

**Thiết kế:** `U04-chi-tiet-tai-lieu.html`. **Files:** `src/features/documents/pages/PublicDocumentDetailPage.tsx`, `components/DocumentFileViewer.tsx` (khung trang `.page`), aside thông tin + nút Tải xuống / Chia sẻ (tái dùng `ShareToServerButton`).
**Quyết định:** `PageWithAside width="wide"`; giữ `usePublicDocumentFileQuery` và `usePublicDocumentDownloadMutation`.
**Test:** có tiêu đề tài liệu, nút `Tải xuống`, tag hiển thị `#<tag>`; tài liệu không tồn tại → empty state.
**Commit:** `feat(ui): redesign document detail`.

---

### Task 12: Tải tài liệu lên (U05)

**Thiết kế:** `U05-tai-tai-lieu-len.html`. **Files:** `src/features/documents/pages/DocumentUploadPage.tsx` (+ `components/UploadDropzone.tsx` nếu cần).
**Quyết định:** giữ `useUploadDocumentMutation`, giới hạn file hiện có; thanh tiến trình `.progress`; thành công → toast + chuyển `/home` (khu "Nội dung của tôi" thấy trạng thái Chờ duyệt).
**Test:** mọi input có label gắn `htmlFor`; nút submit `disabled` khi chưa chọn file.
**Commit:** `feat(ui): redesign document upload`.

---

### Task 13: Diễn đàn (U06)

**Thiết kế:** `U06-dien-dan.html`. **Files:** `src/features/forum/pages/ForumFeedPage.tsx`, `components/ForumPostCard.tsx`, `ForumFilterPanel.tsx`, `ForumSortSelect.tsx`, `ForumReactionButtons.tsx` (`.act.vote`), `ForumTopicTags.tsx`, `ForumAuthor.tsx` (ẩn danh → `UserAvatar anonymous`).
**Quyết định:** `PageWithAside width="feed"`, aside = chủ đề phổ biến + bài nổi bật (`useForumHighlight`); giữ query params `q`, `topic`, sort hiện có.
**Test:** card có `href="/forum/<id>"`; nút vote đã chọn có `aria-pressed="true"`; bài ẩn danh không lộ tên tác giả.
**Commit:** `feat(ui): redesign forum feed`.

---

### Task 14: Bài viết (U07)

**Thiết kế:** `U07-bai-viet.html`. **Files:** `src/features/forum/pages/ForumPostPage.tsx`, `components/ForumContentView.tsx`, `ForumCommentSection.tsx`, `ForumCommentItem.tsx`, `ForumCommentForm.tsx`, `ForumDeletePostButton.tsx`, `ForumPostStatusBadge.tsx`.
**Quyết định:** chủ bài thấy nút Sửa (`/forum/:id/edit`) và Xoá (qua `ConfirmDialog`); trạng thái chờ duyệt / bị từ chối hiện `Pill`.
**Test:** có nội dung bài, ô bình luận có label; chủ bài thấy `href="/forum/<id>/edit"`, người khác không thấy.
**Commit:** `feat(ui): redesign forum post page`.

---

### Task 15: Viết / sửa bài (U08)

**Thiết kế:** `U08-viet-sua-bai.html`. **Files:** `src/features/forum/pages/ForumPostEditorPage.tsx`, `components/ForumContentEditor.tsx` (thanh công cụ TipTap theo thiết kế), `ForumTopicInput.tsx`.
**Quyết định:** aside = hướng dẫn / tuỳ chọn đăng ẩn danh (`Toggle`) theo thiết kế; Huỷ → quay lại trang trước.
**Test:** chế độ tạo có `Đăng bài` (copy theo thiết kế), chế độ sửa điền sẵn tiêu đề; `Toggle` ẩn danh có `role="switch"`.
**Commit:** `feat(ui): redesign post editor`.

---

### Task 16: Server của tôi (U09)

**Thiết kế:** `U09-server-cua-toi.html`. **Files:** `src/features/server/pages/ServerListPage.tsx`; thay `ServerTableList.tsx`/`ServerFilterBar.tsx` bằng `ServerCard.tsx` (grid) + bộ lọc theo thiết kế; `CreateServerModal.tsx` restyle; **card lời mời đang chờ** (bắt buộc, dữ liệu `useMyDirectInvites`, nút chấp nhận / từ chối dùng mutation sẵn có). Bộ lọc là ô tìm theo tên **"Lọc theo tên…"** (lọc phía client, giữ trong `?q=`), bỏ bộ lọc trạng thái cũ.
**Test:** card có `href="/servers/<id>"`; ô lọc có placeholder `Lọc theo tên…` và label; `?q=se` chỉ còn server có tên chứa "se" (không phân biệt hoa thường, bỏ dấu không bắt buộc); có lời mời → hiện card lời mời với hai nút; danh sách rỗng có empty state với nút `Tạo server`.
**Commit:** `feat(ui): redesign server list`.

---

### Task 17: Server · Trò chuyện (U10) + Mời thành viên (U11) + điện thoại P01c

**Thiết kế:** `U10-server-tro-chuyen.html`, `U11-server-moi-thanh-vien-dialog.html`, `P01c-dien-thoai-server.html`.
**Files:** `src/features/server/pages/ServerDetailPage.tsx` (xoá bản trùng `src/features/server/ServerDetailPage.tsx` nếu không dùng), `ServerDetailHeader.tsx`, `ServerSidePanel.tsx` (aside: thành viên, ảnh / link đã chia sẻ), `ServerInviteModal.tsx` + `DirectInviteForm.tsx` + `InviteLink*.tsx`; chat: `src/features/chat/components/*` theo `.msg`, `.quote`, `.react`, `.daydiv`, `.sys` (giữ toàn bộ logic socket/reply/edit/recall/reaction/attachments).
**Quyết định:** trang chat chiếm hết chiều cao còn lại (`h-[calc(100dvh-4rem)]`, trên điện thoại trừ thêm tab bar), danh sách tin nhắn cuộn riêng, composer dính đáy. Nút gọi trên header → `/servers/:id/call`. Trên điện thoại (P01c) page tự render header riêng: tên server + nút gọi; aside mở dạng sheet.
**Test:** header có tên server và `href="/servers/<id>/call"` (cả header desktop và header điện thoại); tin nhắn liên tiếp cùng người gộp (không lặp tên); modal mời có `role="dialog"` và hai tab (link mời / mời trực tiếp) với `role="tab"`.
**Commit:** `feat(ui): redesign server chat and invite dialog`.

---

### Task 18: Sảnh cuộc gọi (U12) + Cuộc gọi (U13)

**Thiết kế:** `U12-sanh-cuoc-goi.html`, `U13-cuoc-goi.html`. **Files:** `src/features/call/pages/CallRoomPage.tsx`, `components/CallLobby.tsx`, `ParticipantTile.tsx` (`.vtile`, `.vlbl`, `speaking`), `ScreenShareTile.tsx`, `ParticipantControls.tsx` (`.ctrl`, `.ctrl.off`, `.ctrl.leave`), `LeaveCallButton.tsx`; xoá `src/components/common/ParticipantTile.tsx` nếu trùng.
**Quyết định:** sân khấu luôn nền tối (`bg-stage`) ở cả hai theme như thiết kế.

- U12 (lobby): thanh trên "Quay lại server" (→ `/servers/:id`) + "UIT Connect"; ô xem trước camera, khi tắt hiện "Camera đang tắt" + nhãn "Bạn"; tên server + "N người đang gọi · mm:ss" (số người từ dữ liệu phòng nếu có, thời lượng thiếu → gap); chọn Microphone / Loa / Camera bằng `SelectBox`; lỗi quyền → `Notice tone="warn"` "Không truy cập được camera. Hãy cấp quyền cho trình duyệt."; nút "Tham gia cuộc gọi".
- U13 (phòng): lưới `.vtile` + panel phải có `Tabs` **"Chat"** / **"Người tham gia · N"**; tab Chat dùng lại chat của server (`ChatPanel`) ở chế độ gọn; tab Người tham gia liệt kê người trong phòng, chủ server thấy nút **"Tắt mic"** gọi `forceMute` sẵn có trong `call.service.ts`.
  **Test:** lobby có `Tham gia cuộc gọi`, `Quay lại server` với `href="/servers/<id>"` và ba label thiết bị gắn `htmlFor`; phòng có hai `role="tab"` `Chat` và `Người tham gia · <n>`; nút điều khiển có `aria-label` + `aria-pressed`; người không phải chủ server không thấy `Tắt mic`.
  **Commit:** `feat(ui): redesign call lobby and room`.

---

### Task 19: Thông báo (U14)

**Thiết kế:** `U14-thong-bao.html`. **Files:** `src/features/notification/pages/NotificationsPage.tsx` (thay bản tạm của Task 4), `components/NotificationCard.tsx` (avatar + `.nbadge`), `NotificationPanelStates.tsx`, `ServerInvitationActions.tsx`; `NotificationBell.tsx` chỉ còn là link + badge (hoặc xoá nếu header tự làm).
**Quyết định:** tab đúng thiết kế: **Tất cả / Chưa đọc · N / Lời mời / Duyệt nội dung / Diễn đàn**, giữ trong `?tab=all|unread|invites|moderation|forum`; ánh xạ loại thông báo → tab bằng hàm thuần `notificationTabOf(type)` trong `notification.utils.ts` (loại không xác định → chỉ ở "Tất cả"); lọc phía client nếu API không hỗ trợ lọc (ghi gap nếu cần phân trang theo tab); "Đánh dấu tất cả đã đọc" nếu có trong thiết kế (thiếu API → gap); bấm thông báo → đánh dấu đã đọc + đi tới đối tượng liên quan.
**Test:** đủ 5 `role="tab"` đúng nhãn và `Chưa đọc · <n>` khớp số chưa đọc; `notificationTabOf` cho từng loại thông báo hiện có trong `notification.type.ts`; thông báo chưa đọc có dấu hiệu khác (class/`aria-label`) so với đã đọc; lời mời server có nút chấp nhận / từ chối; rỗng → empty state.
**Commit:** `feat(ui): notifications page`.

---

### Task 20: Hồ sơ & cài đặt (U15)

**Thiết kế:** `U15-ho-so-cai-dat.html`. **Files:** `src/features/profile/pages/SettingsPage.tsx` (thay bản tạm), `src/features/profile/components/ProfileHeader.tsx`, `AccountSettingsTab.tsx`, `MyDocumentsTab.tsx`, `MyPostsTab.tsx`, `ThemePreferenceField.tsx`; restyle `src/features/auth/components/ChangePasswordForm.tsx`, `ChangeEmailForm.tsx` (bỏ `AuthHeader` khỏi hai form, rồi xoá `AuthHeader.tsx` nếu không còn ai dùng); xoá `src/features/auth/pages/ChangePasswordPage.tsx`, `ChangeEmailPage.tsx`.
**Quyết định:** tabs **Cài đặt tài khoản / Tài liệu của tôi / Bài viết của tôi**, tab giữ trong `?tab=account|documents|posts`; số liệu "tài liệu / bài viết / server" từ hook sẵn có (thiếu → gap); "Giao diện" = `Tabs variant="segmented"` **Sáng / Tối / Theo hệ thống** gọi `setPreference`; "Đổi ảnh bìa" là gap nếu chưa có API.
**Test:** có ba `role="tab"` đúng nhãn; `?tab=posts` chọn đúng tab; nhóm Giao diện có ba lựa chọn và lựa chọn hiện tại `aria-checked`/`aria-selected="true"`.
**Commit:** `feat(ui): profile and settings page`.

---

### Task 21: Không tìm thấy trang (U16)

**Thiết kế:** `U16-khong-tim-thay-trang.html`. **Files:** `src/pages/NotFound.tsx` (minh hoạ bằng `PlaceholderPic`; xoá `assets/images/NotFoundPage.webp` nếu không dùng).
**Test:** có `404`, `Không tìm thấy trang này`, `href="/home"` (Về trang chủ) và `href="/documents"` (Tìm tài liệu).
**Commit:** `feat(ui): redesign 404 page`.

---

### Task 22: Shell admin + Tổng quan (M01)

**Thiết kế:** `M01-tong-quan.html` (`.adm-top`, `.adm-side`, `.kpis`). **Files:** `src/features/admin/components/AdminLayout.tsx`, `AdminHeader.tsx`, `AdminSidebar.tsx`, `AdminAccountMenu.tsx`, `admin.navigation.ts`, `AdminStatCard.tsx`, `AdminPageHeader.tsx`; tạo `src/features/admin/pages/AdminOverviewPage.tsx` (thay `AdminComingSoonPage` ở route index).
**Quyết định:**

- Header: "UIT Connect" + "Admin Console", ô tìm `Ctrl K` (dùng lại `HeaderSearch` của Task 3 với placeholder "Tìm người dùng, tài liệu, báo cáo…"; chưa có API tìm kiếm admin → gap, Enter tạm chuyển `/admin/accounts?q=`), "Về ứng dụng" → `/home`, `ThemeToggleButton`, avatar.
- Sidebar: mục đứng riêng **Tổng quan** (`/admin`, `end`); nhóm **Kiểm duyệt**: Báo cáo vi phạm (`/admin/reports`), Tài liệu chờ duyệt, Diễn đàn (`/admin/forum`); nhóm **Nội dung**: Danh sách tài liệu (`/admin/documents/list`), Collections & tags (`/admin/documents`, `end`); nhóm **Cộng đồng**: Tài khoản, Server, Gửi thông báo; mục đứng riêng **Cài đặt**.
- "Tài liệu chờ duyệt": `AdminDocumentListPage` hiện chỉ đọc `?collection` → task này thêm đọc `?status=<giá trị status chờ duyệt thực tế của API>` vào trang đó. Vì `NavLink` bỏ qua query string, tính trạng thái active thủ công bằng hàm thuần `isAdminNavItemActive(item, location: { pathname: string; search: string }): boolean` trong `admin.navigation.ts`, để "Tài liệu chờ duyệt" và "Danh sách tài liệu" không sáng cùng lúc.
- Số đếm: Diễn đàn từ `useAdminForumPostStatusCounts`; Tài liệu chờ duyệt từ `useAdminSubmissionsQuery` (tổng phần tử trạng thái chờ); **không** dùng `useServerStatusCounts` (đếm server của người dùng, không phải toàn hệ thống). Báo cáo vi phạm hiện lấy `PENDING_REPORT_COUNT` từ `admin.mock.ts` → giữ tạm + gap. Còn lại không có dữ liệu → không hiện số + gap.
- Tổng quan: 4 KPI, biểu đồ cột "Nội dung gửi lên · 14 ngày" (SVG thuần), "Tài liệu chờ lâu nhất", "Báo cáo mới nhất". Có dữ liệu thì dùng: **"Bài viết chờ duyệt"** từ `useAdminForumPostStatusCounts`, **"Tài liệu chờ duyệt"** và **"Tài liệu chờ lâu nhất"** từ `useAdminSubmissionsQuery` (sắp xếp theo ngày gửi cũ nhất, 4 mục). Phần không có API (báo cáo, tài khoản mới, biểu đồ 14 ngày) → empty state + gap.
- Xoá / viết lại `tests/components/layout/AdminLayout.test.tsx` theo cấu trúc mới.
  **Test:** sidebar có `Tổng quan`, 3 tiêu đề nhóm `Kiểm duyệt` / `Nội dung` / `Cộng đồng` theo thứ tự, rồi `Cài đặt`; "Về ứng dụng" có `href="/home"`; `isAdminNavItemActive` — tại `/admin/documents/list?status=<pending>` chỉ "Tài liệu chờ duyệt" active, tại `/admin/documents/list` chỉ "Danh sách tài liệu" active, tại `/admin/documents/abc` "Collections & tags" không active; overview có 4 tiêu đề KPI nguyên văn và "Tài liệu chờ lâu nhất" liệt kê tối đa 4 mục theo thứ tự cũ nhất trước.
  **Commit:** `feat(ui): admin shell and overview`.

---

### Task 23: Admin · Tài khoản (M02) + Server (M03)

**Thiết kế:** `M02-tai-khoan.html`, `M03-server.html`. **Files:** `src/features/admin/pages/AdminAccountsPage.tsx`, `AdminServersPage.tsx`, `components/AdminTableToolbar.tsx`, `AdminPagination.tsx`, `AdminRowMenu.tsx`, `AdminPersonCell.tsx`, `AdminSelectAllCheckbox.tsx` (dùng `Checkbox`), `AdminTableStates.tsx`, `AdminBadge.tsx` (→ `Pill`), `src/features/server/components/ServerStatusDialog.tsx`. Bảng theo `.tbl`.
**Quyết định:** `admin.mock.ts` đang được dùng bởi `AdminAccountsPage`, `AdminServersPage`, `AdminReportsPage`, `AdminSidebar` → trong Phase 1 giữ nguyên dữ liệu mock hiện có, ghi gap cho từng nơi ("cần API danh sách tài khoản / server toàn hệ thống / báo cáo vi phạm"); không thêm mock mới. Phần nào của trang đã có API thật (vd xoá server `useAdminDeleteServerMutation`, kick thành viên) thì giữ dùng API thật.
**Test:** bảng có đúng tiêu đề cột nguyên văn; hàng chọn có `aria-selected="true"`; rỗng → `AdminTableStates` empty.
**Commit:** `feat(ui): redesign admin accounts and servers`.

---

### Task 24: Admin · Báo cáo vi phạm (M04)

**Thiết kế:** `M04-bao-cao-vi-pham.html`. **Files:** `src/features/admin/pages/AdminReportsPage.tsx` (+ component chi tiết báo cáo trong `features/admin/components/` nếu thiết kế có panel).
**Test:** cột / bộ lọc nguyên văn; nút `Xử lý` trên mỗi hàng.
**Commit:** `feat(ui): redesign admin reports`.

---

### Task 25: Admin · Danh sách tài liệu (M05) + Duyệt tài liệu (M06)

**Thiết kế:** `M05-danh-sach-tai-lieu.html`, `M06-duyet-tai-lieu.html`. **Files:** `src/features/admin/pages/AdminDocumentListPage.tsx`, `AdminDocumentReviewPage.tsx`, xoá `AdminDocumentDetailPage.tsx` (không có route, dùng mock), `components/AdminDocumentClassificationPanel.tsx`, `AdminDocumentEditPanel.tsx`, `AdminTaxonomyMultiSelect.tsx`.
**Test:** M05 có tab / bộ lọc trạng thái nguyên văn và link hàng → `/admin/documents/<id>`; M06 có nút Duyệt và Từ chối, Từ chối mở dialog có ô lý do có label.
**Commit:** `feat(ui): redesign admin document list and review`.

---

### Task 26: Admin · Collections & tags (M07)

**Thiết kế:** `M07-collections-tags.html`. **Files:** `src/features/admin/pages/AdminDocumentsPage.tsx`, `components/AdminTaxonomyTable.tsx`, `AdminTaxonomyFormModal.tsx`.
**Test:** hai vùng / tab Collections và Tags; nút tạo mở modal có `role="dialog"`.
**Commit:** `feat(ui): redesign admin collections and tags`.

---

### Task 27: Admin · Kiểm duyệt diễn đàn (M08)

**Thiết kế:** `M08-kiem-duyet-dien-dan.html`. **Files:** `src/features/admin/pages/AdminForumModerationPage.tsx`, `components/AdminForumPostDetailModal.tsx`, `AdminForumDecisionDialog.tsx`, `AdminForumIdentityRevealDialog.tsx`, `AdminForumPostComments.tsx`.
**Test:** tab trạng thái có số đếm; bài ẩn danh hiện `UserAvatar anonymous`; nút "Xem danh tính" mở dialog xác nhận.
**Commit:** `feat(ui): redesign admin forum moderation`.

---

### Task 28: Admin · Gửi thông báo (M09) + Cài đặt (M10)

**Thiết kế:** `M09-gui-thong-bao.html`, `M10-cai-dat.html`. **Files:** `src/features/admin/components/AdminNotificationForm.tsx` (xoá bản trùng `src/features/admin/AdminNotificationForm.tsx`), tạo `src/features/admin/pages/AdminSettingsPage.tsx` (empty state "Chưa có cài đặt nào" + nút "Về Tổng quan" → `/admin`); xoá `src/pages/AdminComingSoonPage.tsx`.
**Test:** form gửi thông báo có label cho mọi trường; M10 có `Chưa có cài đặt nào` và `href="/admin"`.
**Commit:** `feat(ui): redesign admin notifications and settings`.

---

### Task 29: Dọn dẹp & kiểm tra toàn bộ

**Files:** `src/index.css` (xoá khối Legacy aliases), mọi file còn dùng token cũ, `src/App.css` (xoá nếu rỗng), asset không dùng (`AuthPageImage.webp`, `NotFoundPage.webp`, `react.svg`, `vite.svg`, `public/login-background.webp`, `public/register-background.webp` nếu không còn tham chiếu), `src/components/Logo.tsx` + `tests/components/Logo.test.tsx` (thay bằng wordmark "UIT Connect" hoặc xoá), test cũ khác không còn đối tượng.

- [ ] **Step 1:** Lấy danh sách tên alias từ comment đầu khối Legacy aliases (Task 1); grep từng tên ở mọi tiền tố (`bg-`, `text-`, `border-`, `ring-`, `outline-`, `shadow-`, `font-`, `tracking-`, `divide-`, `from-`, `to-`, `fill-`, `stroke-`) trong `src` → sửa hết sang token mới cho đến khi grep rỗng; rồi mới xoá khối alias và chạy `bun run type-check && bun run build`.
- [ ] **Step 2:** Tìm export / file không còn import (`bunx knip` nếu dùng được, nếu không thì grep từng file đã thay) và xoá.
- [ ] **Step 3:** `bun test && bun run type-check && bun run lint && bun run build` → sạch.
- [ ] **Step 4:** Đi qua toàn bộ 35 màn hình trong `docs/html/index.html` ở 1440px + dark/light và 3 màn P01 ở 390px; ghi màn nào lệch vào phần "Ghi chú" cuối file gaps và sửa ngay nếu thuộc UI.
- [ ] **Step 5:** Chốt file gaps (gom nhóm theo feature) làm đầu vào plan Phase 2.
- [ ] **Step 6: Commit** `refactor(ui): remove legacy tokens and unused UI code`.

---

## Phase 2 (sau khi Phase 1 xong)

Viết plan riêng `docs/superpowers/plans/<ngày>-ui-redesign-phase2-logic.md` từ file gaps: bổ sung / sửa endpoint backend (Spring, `app/backend`), sinh lại `src/contract/api-contract.ts`, nối dữ liệu thật vào các khối đang empty state, sửa luồng nghiệp vụ sai phát hiện trong Phase 1.
