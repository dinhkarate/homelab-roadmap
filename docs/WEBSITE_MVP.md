# Phạm vi website MVP

## 1. Mục đích

Website MVP phải chứng minh rằng visual roadmap giúp người mới biết nên xây gì tiếp theo và rằng cộng đồng có thể cải thiện nội dung mà không cần một backend phức tạp.

## 2. Người dùng chính

### Người học

- Muốn bắt đầu homelab nhưng chưa biết thứ tự.
- Có thể dùng máy cũ, laptop, mini PC hoặc VM.
- Không nhất thiết biết Proxmox, Docker hoặc Kubernetes.

### Contributor

- Có kinh nghiệm thực tế và muốn sửa nội dung, thêm tài nguyên hoặc chia sẻ hành trình.
- Có thể biết hoặc không biết quy trình GitHub Pull Request.

### Reviewer

- Kiểm tra tính chính xác, an toàn và trung lập của nội dung.

## 3. Hành trình người dùng chính

```text
Landing page
→ Chọn mục tiêu
→ Mở Homelab Foundation Roadmap
→ Xem các bước và prerequisite
→ Mở chi tiết một topic
→ Hoàn thành project/validation
→ Lưu tiến độ cục bộ
→ Xem Community Journey liên quan
→ Đề xuất sửa đổi hoặc chia sẻ journey của mình
```

## 4. Các trang cần có

### 4.1 Landing page

- Giải thích giá trị của dự án trong một câu.
- Nêu rõ đây không phải danh sách công cụ.
- Cho phép bắt đầu roadmap ngay.
- Hiển thị một số mục tiêu phổ biến.
- Có CTA cho contributor.

### 4.2 Roadmaps index

Trong MVP chỉ cần làm nổi bật Homelab Foundation. Các roadmap tương lai có thể hiển thị dưới trạng thái planned để giải thích hướng phát triển nhưng không nên tạo trang rỗng hàng loạt.

### 4.3 Community Path Canvas

- Dùng app workspace layout riêng; không hiển thị marketing navigation, hero hoặc footer của landing page.
- Desktop có sidebar chọn path và theo dõi milestone; mobile dùng path switcher ngang gọn.
- Canvas lấp đầy toàn bộ không gian còn lại trong viewport.
- Chỉ render một hành trình của một contributor tại một thời điểm.
- Canvas pan/zoom lớn cho desktop và mobile.
- Nút Focus path tự fit toàn bộ hành trình vào viewport.
- Nút Random path chuyển sang một hành trình cộng đồng khác.
- Mỗi path phải đi qua các milestone chung: goal, budget/power, hardware, network, platform, storage, services, access/security, backup/recovery và operations.
- Hiển thị tiến độ riêng cho từng path.

### 4.4 Topic detail

Mỗi topic cần có:

- lý do cần học hoặc triển khai;
- prerequisite;
- learning outcome;
- hướng dẫn tổng quan vendor-neutral;
- alternatives và trade-off;
- project hoặc validation nếu có;
- cảnh báo rủi ro;
- tài nguyên được chọn lọc;
- ngày review cuối;
- maintainer/reviewer;
- nút Suggest an edit.

### 4.5 Community Journeys

- Danh sách journey.
- Filter cơ bản theo ngân sách, phần cứng, mục tiêu và độ khó.
- Trang chi tiết có kiến trúc, chi phí, stack, kết quả, thất bại và bài học.
- Cho phép link website, blog và source repository của tác giả.

### 4.6 Contribute

- Giải thích các loại contribution.
- Luồng đơn giản cho người không biết Git.
- Luồng Pull Request cho contributor kỹ thuật.
- Quy tắc editorial, link và disclosure.

### 4.7 About/Governance

- Mission.
- Ai đang duy trì.
- Cách ra quyết định.
- License.
- Sponsor disclosure khi có.

## 5. Chức năng MVP

### Bắt buộc

- Render Community Path từ dữ liệu có schema.
- Responsive desktop/mobile.
- Topic detail.
- Local progress tracking.
- Export/import progress dạng JSON.
- Community Journey pages.
- Suggest edit bằng URL có context.
- Submit journey bằng form có cấu trúc.
- CI kiểm tra schema và link.
- Preview deployment cho nội dung mới.
- Sitemap, metadata và social preview cơ bản.

### Nên có nếu không làm chậm MVP

- Dark mode.
- Search nội dung.
- Share URL tới một node cụ thể.
- Printable checklist.
- Download roadmap dưới dạng Markdown.

### Để sau

- Login.
- Cloud progress sync.
- Comments.
- Notifications.
- Voting.
- Visual editor.
- Personalized AI recommendation.

## 6. Dữ liệu roadmap tối thiểu

Mỗi node cần các trường:

- ID ổn định.
- Tiêu đề.
- Loại node.
- Mô tả ngắn.
- Prerequisite.
- Difficulty.
- Estimated time.
- Learning outcomes.
- Validation hoặc Definition of Done.
- Resources.
- Last reviewed.
- Maintainer.

Chi phí, điện năng, rủi ro và alternatives có thể là trường tùy chọn trong schema đầu tiên nhưng nên được hỗ trợ từ đầu.

## 7. Tiêu chí hoàn thành website MVP

- Roadmap vẫn hiểu được trên màn hình điện thoại.
- Người mới tìm được bước tiếp theo trong tối đa ba tương tác.
- Progress không mất sau khi reload trình duyệt.
- Người dùng export và import lại được tiến độ.
- Mỗi node có URL riêng hoặc deep link.
- Một contributor không biết code gửi được đề xuất qua form.
- Một contributor kỹ thuật sửa nội dung qua Pull Request được.
- Reviewer xem được preview trước khi merge.
- Nội dung không hợp lệ bị CI từ chối.
- Không cần tài khoản để sử dụng các chức năng cốt lõi.

## 8. Câu hỏi thiết kế cần giải quyết trước khi code

- Chuẩn validation nào quyết định một Community Path đủ điều kiện publish?
- Path dài hơn canvas chuẩn sẽ dùng layout tự động hay contributor cung cấp tọa độ?
- Random path có ưu tiên path đã verify, locale hoặc mục tiêu của người xem không?
- Khi số lượng path lớn, selector sẽ chuyển thành search/filter như thế nào?
