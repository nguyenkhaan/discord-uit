# Hướng dẫn setup và chạy phân loại tài liệu

Hướng dẫn này dành cho môi trường phát triển local. Luồng phân loại dùng backend, Kafka và AI worker; trình duyệt không gọi trực tiếp nhà cung cấp AI.

## Trước khi bắt đầu

Bạn cần có:

- Docker Compose.
- Java 17 để chạy backend.
- Python 3.12.15 trở lên và uv để chạy AI worker.
- Node.js và npm để chạy giao diện.
- Một PostgreSQL dùng cho môi trường phát triển. Backend và AI worker phải kết nối cùng database.
- API key của Groq, OpenRouter, OpenAI hoặc một dịch vụ tương thích với OpenAI Chat Completions.

## 1. Khởi động Kafka và nơi lưu file

Mở terminal tại thư mục gốc của repository rồi chạy:

```bash
docker compose up -d kafka kafka-init minio
docker compose ps -a kafka kafka-init minio
```

kafka phải ở trạng thái chạy. kafka-init chạy một lần để tạo các topic rồi thoát với mã 0. Backend và AI worker chạy trực tiếp trên máy dùng Kafka tại localhost:9092.

## 2. Cấu hình AI worker

Tạo file cấu hình local:

```bash
cd app/ai
cp .env.example .env
```

Mở app/ai/.env, điền các giá trị chính:

```dotenv
DATABASE_URL=postgresql+asyncpg://<user>:<password>@<host>:<port>/<database>
KAFKA_BOOTSTRAP_SERVERS=localhost:9092
DOCUMENT_URL_ALLOWED_HOSTS=localhost:9000,127.0.0.1:9000,minio:9000
LLM_PROVIDER=groq
LLM_MODEL=<model-id-cua-provider>
API_KEY=<api-key-cua-provider>
LLM_BASE_URL=
```

## 3. Khởi động backend

Mở terminal mới tại thư mục gốc. Đảm bảo cấu hình local của backend trỏ tới database phát triển và Kafka ở localhost:9092. Sau đó chạy:

Backend local thường phục vụ API tại http://localhost:4000/api.

## 4. Khởi động AI worker

Mở terminal mới tại thư mục gốc:

```bash
cd app/ai
uv sync
uv run python main.py
```

Kiểm tra worker đã sẵn sàng:

```bash
curl -fsS http://127.0.0.1:5050/health/live
curl -fsS http://127.0.0.1:5050/health/ready
```

/health/ready chỉ báo sẵn sàng khi worker kết nối được PostgreSQL và Kafka.

## 5. Chạy giao diện và phân loại tài liệu

Tạo app/frontend/.env với địa chỉ backend local. Sau đó mở terminal mới tại thư mục gốc:

```dotenv
VITE_BASE_URL=http://localhost:4000
```

Sau đó chạy giao diện:

```bash
cd app/frontend
bun dev
```

Mở địa chỉ Vite in ra trong terminal, đăng nhập bằng tài khoản admin và vào danh sách tài liệu:

- Danh sách tài liệu: /admin/documents/list (ví dụ: http://localhost:5173/admin/documents/list; thay host và cổng theo địa chỉ Vite đang chạy).
- Trang chi tiết tài liệu: /admin/documents/{documentId}.

1. Chọn tài liệu cần phân loại.
2. Chờ kiểm tra file hoàn tất và trạng thái media là READY. Với file mới, backend thường tự xếp tác vụ phân loại sau bước này.
3. Nếu khung Đề xuất phân loại AI báo Chưa bắt đầu và có nút Phân loại, bấm nút đó để xếp tác vụ.
4. Khi đang chạy, khung hiển thị trạng thái xử lý và nút Dừng. Bấm nút này để hủy lượt đang chạy.
5. Khi có kết quả, kiểm tra các collection và tag được gợi ý, rồi admin tự quyết định taxonomy và trạng thái duyệt tài liệu.

AI chỉ đưa ra gợi ý phân loại; tài liệu không tự được public chỉ vì worker chạy xong.

Khi kết thúc, dừng backend, worker và frontend bằng Ctrl+C. Có thể dừng các dịch vụ local bằng:

```bash
docker compose stop kafka minio
```
