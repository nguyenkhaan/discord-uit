# UIT DISCORD

![Java 17](https://img.shields.io/badge/Java-17-ED8B00?logo=openjdk&logoColor=white)
![Spring Boot](<https://img.shields.io/badge/Spring%20Boot-4.1.1-6DB33F?logo=springboot&logoColor=white>)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)
![Kafka](<https://img.shields.io/badge/Apache%20Kafka-4.3.1-231F20?logo=apachekafka&logoColor=white>)

## Giới thiệu

**UIT Discord** là nền tảng cộng đồng dành cho sinh viên UIT và người dùng bên ngoài. Bạn có thể:

- **Tham gia server riêng**: nhắn tin nhóm, gọi video và chia sẻ màn hình.
- **Chia sẻ tài liệu**: tài liệu được AI tự động phân loại theo bộ sưu tập (collection) và thẻ (tag), sau đó được kiểm duyệt.
- **Diễn đàn**: đăng bài, bình luận, bày tỏ cảm xúc.
- **Báo cáo và thông báo**: báo cáo nội dung vi phạm, nhận thông báo theo thời gian thực.
- **Trang quản trị**: dành cho admin để quản lý người dùng, server và nội dung.

Hệ thống gồm 4 phần:

| Thành phần | Công nghệ | Thư mục |
|---|---|---|
| Frontend | React + Vite | `app/frontend` |
| Backend API | Spring Boot | `app/backend` |
| Realtime Gateway | Bun + Socket.IO | `app/realtime-gateway` |
| AI phân loại tài liệu | Python | `app/ai` |

## Truy cập online

Mở trình duyệt và vào: **https://discord.cloudian.io.vn**

Bạn có thể tự đăng ký tài khoản mới (cần xác thực email), hoặc dùng tài khoản demo:

| Email | Mật khẩu |
|---|---|
| user1@gmail.com | user123! |
| user2@gmail.com | user123! |

## Hướng dẫn Setup Local

### 1. Chuẩn bị

Cài sẵn các công cụ sau:

- [Docker](https://www.docker.com/) (để chạy Kafka, Mailpit, MinIO)
- [Java 17](https://adoptium.net/)
- [Bun](https://bun.sh/)
- [Python 3.12](https://www.python.org/) và [uv](https://docs.astral.sh/uv/)

Xin nhóm phát triển các file cấu hình (chứa thông tin kết nối database, khóa API...):

| File | Đặt vào |
|---|---|
| `application.properties` | `app/backend/src/main/resources/` |
| `.env` của Realtime Gateway | `app/realtime-gateway/.env` (mẫu: `.env.example`) |
| `.env` của AI | `app/ai/.env` (mẫu: `.env.example`) |
| `.env` của Frontend | `app/frontend/.env` |

### 2. Chạy các dịch vụ nền

Tại thư mục gốc của dự án:

```bash
docker compose up -d kafka kafka-init mailpit minio
```

### 3. Chạy từng ứng dụng

Mỗi ứng dụng chạy trong một terminal riêng:

```bash
# Terminal 1 - Backend
cd app/backend
./gradlew bootRun

# Terminal 2 - Realtime Gateway
cd app/realtime-gateway
bun install
bun dev

# Terminal 3 - AI phân loại tài liệu
cd app/ai
uv sync
uv run main.py

# Terminal 4 - Frontend
cd app/frontend
bun install
bun dev
```

### 4. Truy cập

| Dịch vụ | Địa chỉ |
|---|---|
| **Giao diện web** | http://localhost:5173 |
| Backend API | http://localhost:4000/api |
| Realtime Gateway | http://localhost:4001 |
| AI service | http://localhost:5050 |
| Mailpit (xem email xác thực) | http://localhost:8025 |
| MinIO Console (xem file upload) | http://localhost:9001 |

> **Mẹo:** Khi đăng ký tài khoản ở local, email xác thực không gửi ra ngoài mà nằm trong Mailpit.

### 5. Làm sạch dữ liệu (tùy chọn)

File `clear_db.sql` xóa toàn bộ dữ liệu (giữ lại collection và tag) rồi tạo lại 3 tài khoản mẫu và 1 server mẫu:

```bash
psql "<connection-string>" -v ON_ERROR_STOP=1 -f clear_db.sql
```

Hoặc dán nội dung file vào SQL Editor của Supabase. Sau khi chạy, đăng nhập bằng `admin@gmail.com` / `admin123!` hoặc các tài khoản demo ở trên.

## Hình ảnh

![Diễn đàn](image/README/1796499354121.png)

<p align="center"><b>Diễn đàn</b></p>

![Trang cá nhân](image/README/1796499369714.png)

<p align="center"><b>Trang cá nhân</b></p>

![Server](image/README/1796499387101.png)

<p align="center"><b>Server</b></p>

---

Built with Cloudian 💙 Cloud
