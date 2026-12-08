# CI: kiểm tra và publish image từ master

`workflows/publish-images.yml` chỉ chạy khi push vào `master`, kể cả merge PR vào master. Push dev hoặc mở PR không chạy workflow này.

## Cấu hình GitHub một lần

Repository → Settings → Secrets and variables → Actions:

- Variable `DOCKERHUB_USERNAME`: `cloudian17` (workflow cũng đọc được nếu bạn đã tạo tên này dưới Secrets).
- Secret `DOCKERHUB_TOKEN`: Docker Hub access token có quyền push vào ba repository ứng dụng. Không đặt token trong Variables.

Ba repository Docker Hub: `discord-uit-backend`, `discord-uit-realtime`, `discord-uit-ai`.

## Luồng chạy

1. Backend unit tests, realtime tests và AI tests chạy trên runner riêng, không cần production secrets.
2. Chỉ khi cả ba job kiểm tra thành công, build/push ba image `linux/amd64`.
3. Tag là `sha-<full commit SHA>`, ví dụ `cloudian17/discord-uit-backend:sha-<SHA>`. Cả ba image dùng cùng SHA; không ghi đè tag master/latest.

Theo dõi tại GitHub → Actions → Test and publish Docker images. Image đã build trên máy bạn không được upload trực tiếp; runner build lại từ source của commit vừa push. AI cần Internet để tải OCR models. Không chạy lệnh build/push trong local thay cho workflow.

## Phạm vi kiểm tra

`gradle-ci.init.gradle` loại properties local khỏi test resources và bỏ ba test full Spring context cần hạ tầng: `BackendApplicationTests`, `TaxonomyRuntimeIntegrationTest`, `SecurityExceptionIntegrationTests`. Không thay đổi hành vi chạy test mặc định ở local. Các test Kafka opt-in backend/AI được tắt bằng `CLASSIFICATION_KAFKA_INTEGRATION=false`. Đây không phải kiểm tra end-to-end trên Render.

## Nối CD Render sau

Workflow này thực hiện Bước 7: CI và publish. Chưa gọi Render deploy hooks nên push image chưa làm Render tự deploy. Khi có ba deploy hooks, thêm job `needs: publish`, truyền `imgURL=docker.io/cloudian17/<image>:sha-${{ github.sha }}`. Không đặt hooks vào source hoặc Docker build args.
