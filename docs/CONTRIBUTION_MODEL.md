# Mô hình contribution đề xuất

## 1. Mục tiêu

Contribution phải đáp ứng đồng thời ba yêu cầu:

1. người không biết Git vẫn gửi được kiến thức;
2. người dùng Git có thể sửa nội dung nhanh bằng Pull Request;
3. reviewer giữ được chất lượng, tính an toàn và sự trung lập.

## 2. Các loại contribution

### 2.1 Suggest an edit

Dùng cho:

- sửa typo;
- sửa thông tin sai hoặc lỗi thời;
- báo link chết;
- đề xuất diễn đạt rõ hơn;
- báo cảnh báo bảo mật còn thiếu.

Mỗi topic có nút **Suggest an edit** mang sẵn ID và URL của topic.

### 2.2 Add a resource

Contributor đề xuất tài liệu, video, công cụ hoặc bài lab cho một node cụ thể.

Yêu cầu:

- giải thích tài nguyên bổ sung giá trị gì;
- khai báo có phải nội dung của chính contributor không;
- khai báo affiliate, sponsorship hoặc quan hệ với vendor;
- tài nguyên phải gắn với một learning outcome, không chỉ là link liên quan chung chung.

### 2.3 Change the roadmap

Dùng cho:

- thêm hoặc xóa node;
- đổi prerequisite;
- thay đổi thứ tự;
- thêm nhánh mới;
- thay đổi Definition of Done.

Loại thay đổi này cần Issue/RFC trước Pull Request vì ảnh hưởng đến logic của roadmap.

### 2.4 Submit a Community Journey

Contributor chia sẻ roadmap thực tế của mình dưới dạng Community Path. Mỗi path được phép chọn công nghệ và topology riêng nhưng bắt buộc giải thích đủ các milestone chung:

- mục tiêu và kỹ năng ban đầu;
- ngân sách, điện năng, tiếng ồn và không gian;
- phần cứng thực tế;
- mạng, DNS, CGNAT và exposure boundary;
- platform hoặc isolation model;
- storage và dữ liệu không thể thay thế;
- services tạo ra giá trị thực;
- access, identity và security;
- backup và restore drill;
- monitoring, logs và cách vận hành;
- automation hoặc next step nếu có nhu cầu thực tế;
- điều đã hoạt động và điều đã thất bại;
- website/blog/repository cá nhân;
- disclosure.

Path thiếu một milestone bắt buộc sẽ giữ ở trạng thái Draft thay vì được đánh dấu Verified.

### 2.5 Translation

Chỉ dịch roadmap hoặc topic đã đủ ổn định. Bản dịch phải giữ ID nội dung để có thể phát hiện khi bản canonical thay đổi.

## 3. Ba mô hình có thể lựa chọn

### Phương án A — GitHub-only

Tất cả contribution qua Issue và Pull Request.

**Ưu điểm:** đơn giản, minh bạch, không cần backend.  
**Nhược điểm:** rào cản cao với người không biết GitHub.

### Phương án B — Form kết hợp GitHub

Website cung cấp form. Sau khi gửi, dữ liệu tạo một GitHub Issue có cấu trúc. Contributor kỹ thuật vẫn có thể mở Pull Request trực tiếp.

**Ưu điểm:** ít rào cản, dữ liệu vẫn công khai, chưa cần xây CMS.  
**Nhược điểm:** maintainer hoặc automation phải chuyển Issue thành content file.

### Phương án C — Editor và tài khoản riêng

Contributor đăng nhập, viết và gửi nội dung trong website.

**Ưu điểm:** trải nghiệm tốt nhất khi dự án lớn.  
**Nhược điểm:** cần auth, database, spam protection, moderation UI và privacy workflow.

## 4. Khuyến nghị cho MVP

Chọn **Phương án B: form kết hợp GitHub**.

```text
Người không biết Git
→ Điền form trên website
→ Tạo GitHub Issue có cấu trúc
→ Reviewer yêu cầu bổ sung nếu cần
→ Maintainer hoặc automation tạo content change
→ Preview deployment
→ Review
→ Merge

Contributor biết Git
→ Fork/edit content
→ Pull Request
→ Automated checks
→ Preview deployment
→ Review
→ Merge
```

Không cần tài khoản riêng trong MVP. Nếu GitHub Issue creation yêu cầu đăng nhập gây cản trở đáng kể, có thể bổ sung một form serverless sau, nhưng dữ liệu cuối cùng vẫn phải đi vào hàng đợi review công khai.

## 5. Quy trình review

### Automated checks

- Schema hợp lệ.
- ID không trùng.
- Internal reference tồn tại.
- URL hợp lệ và dùng HTTPS khi có thể.
- Phát hiện link trùng.
- Kiểm tra link chết.
- Các trường disclosure bắt buộc đã được điền.
- Không chứa secret hoặc credential rõ ràng.

### Human review

Reviewer kiểm tra:

- đúng kỹ thuật;
- phù hợp với level của roadmap;
- không khuyến khích cấu hình nguy hiểm;
- trung lập hoặc giải thích trade-off;
- không sao chép trái phép;
- không phải quảng cáo trá hình;
- có first-hand evidence đối với Community Journey;
- tài nguyên đủ chất lượng để được giới thiệu.

Thay đổi liên quan security, networking hoặc data recovery nên có review từ domain reviewer tương ứng.

## 6. Chính sách link cá nhân

### Được phép

- Website cá nhân trong author profile.
- Blog post bổ sung nội dung thực tế.
- GitHub/GitLab repository.
- Video walkthrough liên quan trực tiếp.
- Link vendor khi cần làm tài liệu tham khảo và đã ghi rõ ngữ cảnh.

### Không được phép

- PR chỉ nhằm lấy backlink.
- Link shortener hoặc redirect không minh bạch.
- Nội dung sao chép.
- Trang chứa malware, phishing hoặc nội dung không liên quan.
- Quảng cáo trá hình.
- Recommendation có quan hệ tài chính nhưng không disclosure.
- Link hàng loạt vào nhiều node mà không có giá trị riêng cho từng node.

External link do contributor gửi nên dùng thuộc tính `rel="ugc noopener noreferrer"`.

Khuyến nghị MVP: **không cho affiliate link**. Có thể xem xét lại sau khi dự án có governance và khả năng kiểm duyệt tốt hơn.

## 7. Nội dung có AI hỗ trợ

Không cấm tuyệt đối việc dùng AI, nhưng contributor phải:

- khai báo nếu AI tạo phần đáng kể của nội dung;
- tự xác minh tất cả câu lệnh, cấu hình và claim;
- chịu trách nhiệm như nội dung tự viết;
- không gửi hàng loạt nội dung chưa kiểm thử;
- cung cấp nguồn hoặc evidence cho claim quan trọng.

Reviewer có quyền từ chối nội dung dù schema hợp lệ nếu không có dấu hiệu đã được kiểm chứng.

## 8. Trạng thái nội dung

Mỗi contribution có thể đi qua:

```text
Draft
→ Needs review
→ Changes requested
→ Approved
→ Published
→ Needs refresh
→ Deprecated
```

Mỗi topic và journey cần có `last_reviewed`. Nội dung quá hạn không nhất thiết bị xóa ngay nhưng phải hiển thị badge cần review.

## 9. Ghi nhận contributor

- Git history là nguồn attribution chính.
- Hiển thị contributor trên topic hoặc journey khi phù hợp.
- Có contributor page hoặc wall sau khi MVP hoạt động.
- Ghi nhận reviewer, không chỉ người viết.
- Không dùng số lượng contribution đơn thuần để trao quyền maintainer; cần chất lượng và độ tin cậy.

## 10. Vai trò cộng đồng

```text
Contributor
→ Regular Contributor
→ Trusted Reviewer
→ Domain Maintainer
→ Steering Committee
```

- **Contributor:** gửi issue hoặc PR.
- **Regular Contributor:** có lịch sử đóng góp tốt.
- **Trusted Reviewer:** review nội dung trong phạm vi đã chứng minh năng lực.
- **Domain Maintainer:** chịu trách nhiệm chất lượng của một domain.
- **Steering Committee:** xử lý định hướng, governance và tranh chấp liên domain.

## 11. Quyết định cần chốt

- Form MVP tạo GitHub Issue trực tiếp hay dùng một serverless endpoint?
- Contributor có bắt buộc đăng nhập GitHub không?
- Ai được phép duyệt Community Journey?
- Một topic cần một hay hai approval?
- Security-sensitive changes có luôn cần hai approval không?
- Chu kỳ freshness là 6 hay 12 tháng?
- Journey được publish ngay sau editorial review hay cần technical review?
- Có cho phép vendor employee đóng góp topic nói về sản phẩm của họ không? Khuyến nghị: có, nhưng bắt buộc disclosure và reviewer độc lập.
