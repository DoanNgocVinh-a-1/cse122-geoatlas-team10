# GeoAtlas — Website dạy và học Địa lý THPT

GeoAtlas là đồ án môn CSE122 gồm 24 trang HTML tĩnh, chạy hoàn toàn trên trình duyệt. Không cần cài đặt, không dùng framework, npm hay thư viện ngoài.

## Tài liệu đồ án

- [Đề tài và phân tích nghiệp vụ](docs/project-proposal.md)
- [Bảng kê màn hình theo vai trò](docs/screen-list.md)
- [Phân công công việc và quy ước Git](docs/team-assignment.md)
- [Liên kết thiết kế Figma/Canva](design/figma-link.txt)
- [Bộ thiết kế giao diện (PDF, 13 trang)](design/GeoAtlas-Mockup.pdf)

## Cách chạy

1. Mở thư mục dự án.
2. Nháy đúp `index.html` ở thư mục gốc (tự chuyển tới `pages/index.html`).
3. Có thể mở trực tiếp `pages/index.html` nếu muốn.

Toàn bộ dữ liệu là dữ liệu mẫu, được lưu trong `localStorage` của trình duyệt. Mở bằng `file://` vẫn hoạt động bình thường.

## Tài khoản mẫu

| Vai trò | Email | Mật khẩu |
| --- | --- | --- |
| Quản trị viên | admin@geoatlas.vn | 123456 |
| Giáo viên | teacher@geoatlas.vn | 123456 |
| Học sinh | student@geoatlas.vn | 123456 |

Khách chưa đăng nhập vẫn có thể xem trang chủ, xem bản đồ công khai và mở các trang nội bộ để chấm điểm.

## Nhóm trang

- Công khai: `index.html`, `visitor-preview.html`, `login.html`, `register.html`, `forgot-password.html`.
- Học sinh: bảng điều khiển, bản đồ tương tác, lớp chuyên đề, giáo trình (mỗi bài một trang), quiz ôn tập, nộp bài.
- Giáo viên: bảng điều khiển, quản lý vùng và địa danh, dựng bản đồ, soạn bài học, giao và chấm bài.
- Quản trị: bảng điều khiển, quản lý tài khoản, cấu hình hệ thống.
- Dùng chung cho mọi tài khoản: hồ sơ, thông báo, cài đặt.
- Lỗi: `403.html`, `404.html`.

## Cấu trúc thư mục

```
index.html              chuyển hướng vào pages/
db.json                 bản dữ liệu mẫu tham khảo
css/
  tokens.css            biến màu, chữ, khoảng cách, chế độ tối
  style.css             bố cục và thành phần dùng chung
  responsive.css        ba điểm ngắt 1200 / 768 / 375
js/
  data.js               dữ liệu seed (window.GEO_DB)
  api.js                mock API Promise + localStorage
  main.js               khung giao diện, bảng dùng chung, tiện ích
  modules/              mã riêng của từng trang
pages/                  24 trang HTML
assets/ design/ docs/   thư mục dành cho tài nguyên và tài liệu đồ án
```

## Ghi chú kỹ thuật

- Ảnh minh hoạ quiz và giáo trình nằm trong `assets/quiz/`, lấy từ Wikimedia Commons (giấy phép mở), có ghi tác giả, giấy phép và liên kết nguồn ngay dưới mỗi ảnh.
- Các sơ đồ trong giáo trình (lát cắt địa hình, chuỗi đô thị – cảng, các vùng biển…) được vẽ bằng SVG ngay trong trang, không cần tệp ảnh ngoài.
- Kho quiz có 160 câu, chia đều 20 câu cho mỗi vùng; mỗi lượt làm bốc ngẫu nhiên 10 câu, đủ các vùng, xáo trộn thứ tự và ưu tiên câu chưa làm nên các lượt không lặp nhau (lưu ở khóa `geoatlas.quiz.seen.<mã học sinh>`).
- Mật khẩu mặc định là `123456`; người dùng có thể đổi trong trang Cài đặt.
- Dữ liệu được lưu tại khóa `geoatlas.db.v1`, phiên đăng nhập tại `geoatlas.session`.
- Muốn đưa dữ liệu về trạng thái ban đầu, mở Console trình duyệt và chạy `GeoAPI.reset()`, sau đó tải lại trang.
- Các trang quản trị có nút “Trống / Lỗi / Dữ liệu mẫu” để minh hoạ trạng thái giao diện.
