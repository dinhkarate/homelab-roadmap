# Kế hoạch tổng thể Homelab Roadmap

## 1. Mục đích tài liệu

Tài liệu này là danh sách công việc và thứ tự thực hiện của dự án. Sau khi đọc, maintainer phải biết việc nào cần làm ngay, việc nào chỉ làm sau khi MVP được kiểm chứng và quyết định nào còn cần thảo luận.

## 2. Tầm nhìn

Xây dựng một nền tảng roadmap cộng đồng dành cho homelab, nơi người dùng có thể:

- chọn lộ trình theo mục tiêu thay vì theo một công nghệ cụ thể;
- biết thứ tự nên học và triển khai;
- hoàn thành các bài lab và validation gate thực tế;
- theo dõi tiến độ;
- tham khảo hành trình của người đi trước;
- chia sẻ roadmap, website, blog hoặc repository của mình;
- đóng góp sửa đổi để nội dung luôn chính xác và cập nhật.

## 3. Nguyên tắc sản phẩm

1. **Goal-first:** hỏi người dùng muốn đạt điều gì trước khi đề xuất công nghệ.
2. **Vendor-neutral:** giải thích trade-off, không mặc định một vendor hay stack.
3. **Build and operate:** không chỉ hướng dẫn cài đặt mà còn phải có backup, restore, security và monitoring.
4. **Community-owned knowledge:** nội dung được lưu, review và ghi nhận công khai.
5. **First-hand experience:** ưu tiên kinh nghiệm đã triển khai, bao gồm cả thất bại và bài học.
6. **Freshness:** mỗi nội dung phải có owner, ngày review và trạng thái bảo trì.
7. **Low barrier to contribute:** người không biết Git vẫn có thể gửi đề xuất.

## 4. Những quyết định đã có định hướng

- Tên sản phẩm: **Homelab Roadmap**.
- Domain ưu tiên cần đăng ký: `homelabroadmap.org`.
- Roadmap đầu tiên: **Homelab Foundation**.
- Nội dung chia thành **Canonical Roadmaps** và **Community Journeys**.
- Website MVP ưu tiên content-as-code, chưa cần backend tài khoản.
- Code và nội dung phải có license riêng.
- Contributor được phép liên kết website cá nhân theo chính sách chống spam và disclosure.

Các quyết định trên vẫn có thể được thay đổi trước khi bắt đầu implementation nếu có lý do rõ ràng.

## 5. Việc cần làm theo thứ tự

### P0 — Chốt nền tảng sản phẩm

- [ ] Đăng ký domain chính và domain bảo vệ thương hiệu nếu ngân sách cho phép.
- [ ] Tạo GitHub organization và repository chính thức.
- [ ] Khởi tạo Git cho repository hiện tại.
- [ ] Chốt đối tượng người dùng chính của MVP.
- [ ] Chốt phạm vi của Homelab Foundation Roadmap.
- [ ] Chốt mô hình contribution cho MVP.
- [ ] Chốt các loại node và content schema.
- [ ] Chọn license cho source code.
- [ ] Chọn license cho nội dung.
- [ ] Viết Code of Conduct, Security Policy và Governance tối thiểu.

### P1 — Thiết kế website roadmap

- [ ] Vẽ information architecture của website.
- [ ] Thiết kế user flow từ landing page đến roadmap.
- [ ] Thiết kế desktop graph view.
- [ ] Thiết kế mobile list/tree view.
- [ ] Thiết kế topic detail panel.
- [ ] Thiết kế progress tracking không cần tài khoản.
- [ ] Thiết kế trang Community Journeys.
- [ ] Thiết kế các điểm vào contribution: suggest edit, add resource, submit journey.
- [ ] Làm prototype có thể kiểm thử trước khi xây đầy đủ.

### P2 — Chuẩn bị nội dung MVP

- [ ] Xây xương sống Homelab Foundation khoảng 40–60 node.
- [ ] Xác định prerequisite giữa các node.
- [ ] Viết 5–8 project milestone.
- [ ] Viết tối thiểu 5 validation gate.
- [ ] Thêm security warning tại các bước có rủi ro.
- [ ] Viết Definition of Done cho từng milestone.
- [ ] Chuẩn bị ba Community Journey mẫu có hướng đi khác nhau.
- [ ] Review roadmap với người có kinh nghiệm về networking, storage và security.

### P3 — Xây MVP

- [ ] Khởi tạo frontend sau khi UX và schema được chốt.
- [ ] Render roadmap từ dữ liệu có schema.
- [ ] Hiển thị topic detail và tài nguyên liên quan.
- [ ] Lưu progress trong trình duyệt.
- [ ] Hỗ trợ export/import progress.
- [ ] Tạo trang Community Journeys.
- [ ] Tạo contribution flow qua GitHub Issue và Pull Request.
- [ ] Thêm preview deployment cho Pull Request.
- [ ] Thêm CI kiểm tra schema, duplicate và link cơ bản.
- [ ] Đảm bảo accessibility, responsive và SEO cơ bản.

### P4 — Ra mắt cộng đồng

- [ ] Mời nhóm founding reviewers.
- [ ] Viết contributor onboarding guide.
- [ ] Mời một số homelab blogger/creator đăng journey đầu tiên.
- [ ] Ra mắt thử trong một nhóm nhỏ và thu feedback.
- [ ] Sửa onboarding dựa trên hành vi người dùng thật.
- [ ] Sau đó mới giới thiệu rộng trên GitHub, Reddit và các cộng đồng homelab.

### P5 — Sau khi MVP có traction

Chỉ làm khi có bằng chứng về nhu cầu:

- [ ] Tài khoản và đồng bộ progress.
- [ ] Public profile.
- [ ] Roadmap builder kéo-thả.
- [ ] Fork và tùy chỉnh roadmap.
- [ ] Recommendation dựa trên ngân sách, phần cứng và mục tiêu.
- [ ] Voting hoặc reputation system.
- [ ] Public API.
- [ ] Cohort/challenge theo tháng.
- [ ] Thành lập pháp nhân hoặc tham gia fiscal host.

## 6. Việc không làm trong MVP

- Không xây mạng xã hội đầy đủ.
- Không có comment/chat riêng.
- Không có marketplace.
- Không có hệ thống khóa học hoặc video hosting.
- Không tự động cấu hình homelab của người dùng.
- Không đưa AI tutor vào sản phẩm ban đầu.
- Không xây visual roadmap editor trước khi có đủ contributor.
- Không phát hành nhiều roadmap nông cùng lúc.

## 7. Tiêu chí MVP thành công

MVP được coi là có giá trị khi một người mới có thể:

1. hiểu homelab là gì và chọn mục tiêu;
2. đi theo Homelab Foundation Roadmap;
3. triển khai một service hữu ích;
4. truy cập service an toàn;
5. có backup và thực hiện restore thử;
6. thêm monitoring tối thiểu;
7. ghi lại hoặc gửi Community Journey để người khác tham khảo.

## 8. Quyết định cần chốt trong phiên tiếp theo

1. Website hướng đến người mới hoàn toàn hay người đã biết Linux cơ bản?
2. English là ngôn ngữ canonical ngay từ đầu hay phát hành tiếng Việt trước?
3. Roadmap graph sẽ được thiết kế tự do hay theo layout phân tầng cố định?
4. Người gửi Community Journey có bắt buộc dùng GitHub không?
5. MVP nhận contribution qua form tạo Issue hay trực tiếp tạo Pull Request?
6. Có cho phép affiliate link không? Khuyến nghị ban đầu: không.
7. Có cho phép nội dung do AI hỗ trợ không và cần disclosure thế nào?
