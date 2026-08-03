# Homelab Roadmap

Homelab Roadmap là dự án cộng đồng giúp mọi người xây dựng, vận hành và chia sẻ hành trình homelab theo từng bước có thể kiểm chứng.

## Định vị

Dự án không nhằm trở thành một danh sách phần mềm self-hosted khác. Mục tiêu là trả lời:

> Với mục tiêu, ngân sách và kỹ năng hiện tại, tôi nên xây gì tiếp theo và làm sao biết nó vận hành an toàn?

Sản phẩm sẽ có hai lớp nội dung:

- **Canonical Roadmaps:** lộ trình trung lập, được cộng đồng kiểm duyệt.
- **Community Journeys:** hành trình thực tế của từng cá nhân, được phép liên kết website, blog và repository của tác giả theo chính sách của dự án.

## Trạng thái

Website MVP đang được triển khai bằng Astro và React islands, theo design system Apple trong [`DESIGN.md`](DESIGN.md). Roadmap, Community Journeys và contribution workflow đều được lưu trong repository để review công khai.

## Chạy local

```bash
npm install
npm run dev
```

Kiểm tra trước khi gửi thay đổi:

```bash
npm run check
npm run build
```

## Tài liệu kế hoạch

- [Kế hoạch tổng thể](docs/PROJECT_PLAN.md)
- [Phạm vi website MVP](docs/WEBSITE_MVP.md)
- [Mô hình contribution đề xuất](docs/CONTRIBUTION_MODEL.md)

## Quyết định MVP

- Landing page dùng marketing layout; route Community Paths dùng workspace layout riêng, không có marketing hero/footer.
- Workspace render một Community Path tại một thời điểm trên canvas pan/zoom; Focus path tự căn hành trình và Random path chuyển sang contributor khác.
- Topic mở trong side drawer và có deep-link qua query parameter.
- Progress lưu trong `localStorage`, hỗ trợ export/import JSON.
- Contribution dùng GitHub Issue forms và Pull Request; chưa cần tài khoản riêng.
- Personal website, blog và source repository được phép theo [chính sách contribution](CONTRIBUTING.md).

## Tài liệu cộng đồng

- [Contribution guide](CONTRIBUTING.md)
- [Code of Conduct](CODE_OF_CONDUCT.md)
- [Security policy](SECURITY.md)
- [Source code license](LICENSE)
- [Content license](CONTENT_LICENSE.md)
