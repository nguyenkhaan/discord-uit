# CI/CD: kiểm tra, publish và gọi deploy Render từ master

`workflows/publish-images.yml` chỉ chạy khi push vào `master`, kể cả merge PR vào master. Push dev hoặc mở PR không chạy workflow này.

## Cấu hình GitHub một lần

Repository → Settings → Secrets and variables → Actions:

- Variable `DOCKERHUB_USERNAME`: `cloudian17` (workflow cũng đọc được nếu bạn đã tạo tên này dưới Secrets).
- Secret `DOCKERHUB_TOKEN`: Docker Hub access token có quyền push vào ba repository ứng dụng. Không đặt token trong Variables.

Deploy hook secrets (URL đầy đủ lấy từ Settings → Deploy → Deploy Hook của đúng service Render):

- `RENDER_BACKEND_DEPLOY_HOOK`
- `RENDER_REALTIME_DEPLOY_HOOK`
- `RENDER_AI_DEPLOY_HOOK`

Ba repository Docker Hub: `discord-uit-backend`, `discord-uit-realtime`, `discord-uit-ai`.

## Luồng chạy

1. Backend unit tests, realtime tests và AI tests chạy trên runner riêng, không cần production secrets.
2. Chỉ khi cả ba job kiểm tra thành công, build/push ba image `linux/amd64`.
3. Tag là `sha-<full commit SHA>`, ví dụ `cloudian17/discord-uit-backend:sha-<SHA>`. Cả ba image dùng cùng SHA; không ghi đè tag master/latest.

4. Khi toàn bộ matrix publish thành công, job deploy gọi ba hook Render, truyền đúng image `sha-<full commit SHA>` qua `imgURL`. Thiếu hook hoặc HTTP lỗi sẽ làm job tương ứng thất bại; các hook khác vẫn được thực hiện.

Theo dõi tại GitHub → Actions → Test, publish and trigger Render deploys. Image đã build trên máy bạn không được upload trực tiếp; runner build lại từ source của commit vừa push. AI cần Internet để tải OCR models. Không chạy lệnh build/push trong local thay cho workflow.

## Phạm vi kiểm tra

`gradle-ci.init.gradle` loại properties local khỏi test resources và bỏ ba test full Spring context cần hạ tầng: `BackendApplicationTests`, `TaxonomyRuntimeIntegrationTest`, `SecurityExceptionIntegrationTests`. Không thay đổi hành vi chạy test mặc định ở local. Các test Kafka opt-in backend/AI được tắt bằng `CLASSIFICATION_KAFKA_INTEGRATION=false`. Đây không phải kiểm tra end-to-end trên Render.

## Điều kiện trên Render

Ba service phải dùng Existing Image từ đúng repository `docker.io/cloudian17/discord-uit-backend`, `docker.io/cloudian17/discord-uit-realtime` và `docker.io/cloudian17/discord-uit-ai`. Hook chỉ đổi tag SHA, không đổi registry/repository. Nếu image private, Render phải có registry credential đọc image.

Job deploy gửi yêu cầu cho ba service độc lập sau khi cả ba image được push. Không triển khai Kafka/MinIO. Không cần đưa DB/JWT/LLM/SMTP secrets vào GitHub Actions.

Job xanh nghĩa là Render đã nhận yêu cầu deploy, **chưa xác nhận container mới đã Live**. Theo dõi Events/Deploys và Logs trên Render. Workflow không polling Render API hoặc tự rollback. Không chạy lại hook chỉ để kiểm tra trạng thái vì mỗi lần gọi sẽ tạo yêu cầu deploy mới.

Tham khảo: [Render deploy hooks và imgURL](https://render.com/docs/deploy-hooks).
