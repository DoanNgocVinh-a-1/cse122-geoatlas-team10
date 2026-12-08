# Bảng kê màn hình GeoAtlas

Bảng kê đầy đủ 24 màn hình theo từng vai trò. Cột **CRUD** theo quy ước C = tạo, R = xem, U = sửa, D = xóa. Cột **Người phụ trách** dùng mã SV1/SV2/SV3: SV1 – Nguyễn Anh Vũ, SV2 – Dương Văn Tú, SV3 – Đoàn Ngọc Vinh.

## 1. Khách (5)

| # | Màn hình | Tệp | CRUD | Nghiệp vụ chính | Người phụ trách | Trạng thái |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Trang chủ Khách | `pages/index.html` | R | Giới thiệu khóa Địa lý, vùng nổi bật, điều hướng vào học liệu | SV1 | Hoàn thành |
| 2 | Preview bản đồ mẫu | `pages/visitor-preview.html` | R | Xem thử bản đồ tương tác công khai, click địa danh xem chi tiết mẫu | SV1 | Hoàn thành |
| 3 | Đăng ký | `pages/register.html` | C | Tạo tài khoản học sinh/giáo viên, kiểm tra hợp lệ biểu mẫu | SV1 | Hoàn thành |
| 4 | Đăng nhập | `pages/login.html` | C (phiên) | Đăng nhập theo vai trò, ghi nhớ phiên, chuyển hướng đúng vai trò | SV1 | Hoàn thành |
| 5 | Quên mật khẩu | `pages/forgot-password.html` | C (yêu cầu) | Gửi yêu cầu đặt lại mật khẩu (mô phỏng), xác nhận qua email | SV1 | Hoàn thành |

## 2. Học sinh (6)

| # | Màn hình | Tệp | CRUD | Nghiệp vụ chính | Người phụ trách | Trạng thái |
| --- | --- | --- | --- | --- | --- | --- |
| 6 | Bảng điều khiển | `pages/student-dashboard.html` | R | Tiến độ học theo vùng, điểm quiz gần đây, bài tập sắp tới hạn | SV1 | Hoàn thành |
| 7 | Bản đồ tương tác | `pages/student-map.html` | R | Duyệt bản đồ 7 vùng, tìm kiếm địa danh, zoom, click xem chi tiết và bài học liên quan | SV1 | Hoàn thành |
| 8 | Lớp chồng thông tin | `pages/student-layers.html` | R | Bật/tắt lớp khí hậu – địa hình – dân cư, chú giải dùng họa tiết khác nhau | SV1 | Hoàn thành |
| 9 | Giáo trình (8 bài) | `pages/student-textbook.html?bai=l1…l8` | R | Đọc kiến thức từng vùng dạng sách giáo khoa; mỗi bài một trang, có bảng, hộp ghi chú, ảnh kèm nguồn, sơ đồ | SV1 | Hoàn thành |
| 10 | Quiz ôn tập | `pages/student-quiz.html` | C/R | Làm 10 câu ngẫu nhiên đủ 8 vùng, chấm điểm, xem giải thích, lưu kết quả | SV1 | Hoàn thành |
| 11 | Nộp bài | `pages/student-submission.html` | C/R | Chọn bài tập, làm bài, nộp, xem điểm và phản hồi của giáo viên | SV1 | Hoàn thành |

## 3. Giáo viên (5)

| # | Màn hình | Tệp | CRUD | Nghiệp vụ chính | Người phụ trách | Trạng thái |
| --- | --- | --- | --- | --- | --- | --- |
| 12 | Bảng điều khiển | `pages/teacher-dashboard.html` | R | Tổng quan lớp: học sinh, điểm, bài nộp chờ chấm, hoạt động gần đây | SV2 | Hoàn thành |
| 13 | Quản lý vùng/địa danh | `pages/teacher-region-manage.html` | C/R/U/D | Thêm, sửa, xóa vùng và địa danh; nhập đặc điểm, tọa độ | SV2 | Hoàn thành |
| 14 | Dựng bản đồ/lớp chồng | `pages/teacher-map-build.html` | C/R/U/D | Dựng bản đồ, định nghĩa lớp khí hậu/địa hình/dân cư, thứ tự lớp | SV2 | Hoàn thành |
| 15 | Soạn bài học | `pages/teacher-lesson-build.html` | C/R/U/D | Soạn bài học gắn vùng và lớp bản đồ, lưu nháp, xuất bản | SV2 | Hoàn thành |
| 16 | Giao và chấm bài | `pages/teacher-assignment.html` | C/R/U | Giao bài theo lớp, đặt hạn nộp, chấm điểm và phản hồi | SV2 | Hoàn thành |

## 4. Quản trị viên (3)

| # | Màn hình | Tệp | CRUD | Nghiệp vụ chính | Người phụ trách | Trạng thái |
| --- | --- | --- | --- | --- | --- | --- |
| 17 | Dashboard Admin | `pages/admin-dashboard.html` | R | Xem người dùng, nội dung, hoạt động, số liệu tổng quan | SV3 | Hoàn thành |
| 18 | Quản lý tài khoản | `pages/admin-user-management.html` | C/R/U/D | Tạo, khóa/mở, gán vai trò và lớp cho tài khoản | SV3 | Hoàn thành |
| 19 | Cấu hình và vùng | `pages/admin-config.html` | C/R/U | Quản lý vùng, loại lớp bản đồ, cấu hình hệ thống (năm học, điểm đạt, số lượt) | SV3 | Hoàn thành |

## 5. Dùng chung (3)

| # | Màn hình | Tệp | CRUD | Nghiệp vụ chính | Người phụ trách | Trạng thái |
| --- | --- | --- | --- | --- | --- | --- |
| 20 | Hồ sơ | `pages/profile.html` | R/U | Xem và sửa thông tin cá nhân, ảnh đại diện | SV3 | Hoàn thành |
| 21 | Thông báo | `pages/notifications.html` | R/U | Danh sách thông báo, đánh dấu đã đọc, lọc theo loại | SV3 | Hoàn thành |
| 22 | Cài đặt | `pages/settings.html` | R/U | Đổi mật khẩu, chọn giao diện sáng/tối | SV3 | Hoàn thành |

## 6. Hệ thống (2)

| # | Màn hình | Tệp | CRUD | Nghiệp vụ chính | Người phụ trách | Trạng thái |
| --- | --- | --- | --- | --- | --- | --- |
| 23 | Không có quyền | `pages/403.html` | — | Báo lỗi 403, gợi ý quay lại đúng vai trò | SV3 | Hoàn thành |
| 24 | Không tìm thấy | `pages/404.html` | — | Báo lỗi 404, quay về trang chủ | SV3 | Hoàn thành |

## Ghi chú

- `index.html` ở thư mục gốc chỉ chuyển hướng vào `pages/index.html`, không tính là màn hình riêng.
- Bao phủ trạng thái: mọi trang danh sách/bảng có đang tải (skeleton), rỗng, lỗi; các trang quản trị có thêm vô hiệu hóa, đang chờ, bị từ chối, hoàn thành, lưu trữ khi phù hợp.
- Mọi màn hình dùng chung khung giao diện, bảng, biểu mẫu và mock API `GeoAPI`; dữ liệu mẫu đặt lại được bằng `GeoAPI.reset()`.
