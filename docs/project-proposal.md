# Đề tài: GeoAtlas — Hệ thống hỗ trợ giảng dạy và học tập Địa lý THPT

> **Môn học:** CSE122 — Phát triển ứng dụng Frontend
> **Nhóm:** Team10
> **Thành viên:** SV1 — Nguyễn Anh Vũ, SV2 — Dương Văn Tú, SV3 — Đoàn Ngọc Vinh
> **Kho mã nguồn:** https://github.com/DoanNgocVinh-a-1/cse122-geoatlas-team10
> **Thiết kế:** Bản mô phỏng giao diện trên Canva: https://canva.link/l6qq6mh9hp8yrm7 (bản PDF: `design/GeoAtlas-Mockup.pdf`)
> **Ngày chốt đề tài:** 08/12/2026

## 1. Lĩnh vực

Giáo dục trung học phổ thông / Giảng dạy Địa lý.

## 2. Tóm tắt sản phẩm

GeoAtlas là website nhiều trang, nhiều vai trò, giúp giáo viên dựng học liệu trực quan (bản đồ tương tác, lớp chồng khí hậu – địa hình – dân cư, giáo trình, quiz) và giúp học sinh học Địa lý qua bản đồ tương tác, giáo trình dạng sách giáo khoa và quiz ôn tập có hình ảnh. Sản phẩm tập trung vào frontend thuần HTML/CSS/JavaScript, dữ liệu qua mock API trên `localStorage`.

## 3. Ngữ cảnh

Địa lý THPT yêu cầu đọc hiểu bản đồ, nắm đặc điểm địa hình, khí hậu và các vùng kinh tế. Bản đồ giấy và slide tĩnh khó thể hiện sự phân bố, chồng ghép lớp thông tin và mối quan hệ địa hình – khí hậu – kinh tế. Giáo viên cần công cụ dựng bản đồ, soạn bài, giao và chấm bài nhanh; học sinh cần kênh tự ôn trực quan.

## 4. Phát biểu vấn đề

- **P1.** Bản đồ tĩnh khó thể hiện sự phân bố và quan hệ giữa các lớp thông tin (địa hình, khí hậu, dân cư).
- **P2.** Học sinh khó nắm đặc điểm từng vùng và ý nghĩa vị trí địa lý khi chỉ đọc slide.
- **P3.** Giáo viên tốn công dựng bản đồ minh họa, khó đồng bộ học liệu giữa các lớp.
- **P4.** Học sinh thiếu kênh tự ôn về bản đồ/vùng bằng câu hỏi trắc nghiệm có hình ảnh.

## 5. Mục tiêu

- **O1.** Xây dựng sản phẩm frontend có hành trình người dùng rõ ràng cho bốn vai trò.
- **O2.** Thiết kế đầy đủ giao diện: Khách, Học sinh, Giáo viên, Quản trị viên (24 trang).
- **O3.** Thể hiện nghiệp vụ CRUD và trạng thái: vùng, địa danh, lớp bản đồ, bài học, quiz, nộp bài, tài khoản, cấu hình.
- **O4.** Dùng JavaScript/DOM cho bản đồ tương tác, bật/tắt lớp chồng, tooltip, tìm kiếm, lọc, validation.
- **O5.** Dữ liệu qua mock API + `localStorage`, có dữ liệu seed và khả năng đặt lại.
- **O6.** Bao phủ trạng thái bắt buộc: đang tải, rỗng, thành công, lỗi, vô hiệu hóa, đang chờ, bị từ chối, hoàn thành, lưu trữ.
- **O7.** Làm việc nhóm theo Git/GitHub: nhánh `main`, `dev`, nhánh tính năng và PR.

## 6. Đối tượng và vai trò

| Vai trò | Trách nhiệm chính |
| --- | --- |
| Khách | Xem giới thiệu khóa học, xem bản đồ mẫu công khai, đăng ký tài khoản |
| Học sinh | Khám phá bản đồ tương tác, xem lớp chồng, đọc giáo trình, làm quiz, nộp bài, xem tiến độ |
| Giáo viên | Dựng vùng, địa danh, lớp bản đồ, bài học; giao bài; chấm và phản hồi |
| Quản trị viên | Quản lý tài khoản, vùng/lớp bản đồ, cấu hình, báo cáo |

## 7. Phạm vi và tính năng chính

Bảng kê đầy đủ 24 màn hình theo vai trò nằm tại [`docs/screen-list.md`](screen-list.md).

- **Bản đồ tương tác:** SVG 7 vùng kinh tế – xã hội, zoom, tìm kiếm, click địa danh xem chi tiết.
- **Lớp chồng thông tin:** bật/tắt lớp khí hậu, địa hình, dân cư; chú giải dùng họa tiết khác nhau để phân biệt khi trùng màu.
- **Giáo trình:** 8 bài đọc dạng sách giáo khoa, mỗi bài một trang (`student-textbook.html?bai=l1…l8`), có bảng, hộp "Em có biết", từ khóa, ảnh minh họa kèm nguồn và sơ đồ SVG.
- **Quiz ôn tập:** 160 câu chia đều 8 vùng, mỗi lượt bốc 10 câu đủ vùng, chấm điểm và giải thích.
- **Giáo viên:** CRUD vùng/địa danh, dựng bản đồ và lớp chồng, soạn và xuất bản bài học, giao bài, chấm và phản hồi.
- **Quản trị:** quản lý tài khoản, khóa/mở, phân vai trò và lớp, cấu hình hệ thống.
- **Dùng chung:** hồ sơ, thông báo, cài đặt (giao diện sáng/tối), trang lỗi 403/404.

## 8. Kiến trúc và công nghệ

- HTML5 ngữ nghĩa, CSS thuần với biến thiết kế (`tokens.css`), responsive 3 điểm ngắt.
- JavaScript thuần dạng IIFE, không framework, không npm, không bước build.
- Mock API `GeoAPI` bọc `localStorage`: Promise, độ trễ giả lập, kiểm tra phiên bản dữ liệu (`DB_VERSION`), dữ liệu seed trong `window.GEO_DB`.
- Mỗi trang một module trong `js/modules/`; khung giao diện, bảng và tiện ích dùng chung ở `js/main.js`.
- Chạy trực tiếp bằng `file://`, không cần máy chủ.

## 9. Dữ liệu mẫu

Các thực thể: người dùng, vùng, địa danh, lớp bản đồ, bài học, câu hỏi quiz, kết quả quiz, bài tập, bài nộp, thông báo, hoạt động, cấu hình. Toàn bộ nằm trong `js/data.js` (bản tham khảo: `db.json`).

## 10. Kế hoạch thực hiện

| Mốc | Nội dung | Thời hạn |
| --- | --- | --- |
| Mốc 1 | Chốt đề tài, phân tích nghiệp vụ, bảng kê màn hình, thiết kế Figma/Canva, khung repo | 06/12/2026 |
| Mốc 2 | Giao diện HTML/CSS chuẩn ngữ nghĩa, responsive & design system | 23:59 20/12/2026 |
| Mốc 3 | Tương tác JavaScript, Mock API & hoàn thiện nghiệp vụ đầu-cuối | 23:59 03/01/2027 |
| Mốc 4 | Video OBS giảng giải, báo cáo AI, kiểm thử & triển khai demo | 23:59 15/01/2027 |

Phân công chi tiết: [`docs/team-assignment.md`](team-assignment.md).

## 11. Tiêu chí nghiệm thu

- Đủ 24 màn hình theo bảng kiểm kê, mỗi màn hình có HTML ngữ nghĩa, CSS responsive, tương tác JS, validation và trạng thái rỗng/lỗi phù hợp.
- Luồng nghiệp vụ chạy end-to-end cho cả bốn vai trò.
- Dữ liệu mock ổn định, đặt lại được; tài khoản mẫu đăng nhập được.
- Mỗi thành viên tự hoàn thành và giảng giải được ít nhất một luồng end-to-end.
- Repo GitHub Public có nhánh `main`, `dev`, lịch sử commit và PR rõ ràng.

## 12. Liên kết

- Kho mã nguồn: https://github.com/DoanNgocVinh-a-1/cse122-geoatlas-team10
- Thiết kế Canva: https://canva.link/l6qq6mh9hp8yrm7
- Bảng kê màn hình: [`docs/screen-list.md`](screen-list.md)
