# Bảng công việc — 24 thẻ theo màn hình

Bảng này dùng để nhập lên mục **Bảng công việc** của LMS ở Mốc 1: mỗi dòng là một thẻ gồm tên màn hình/chức năng, vai trò, người phụ trách và hạn hoàn thành.

- Người phụ trách đã ghi họ tên thật: Nguyễn Anh Vũ (SV1), Dương Văn Tú (SV2), Đoàn Ngọc Vinh (SV3).
- Hạn trên mỗi thẻ là hạn hoàn thành giao diện (Mốc 2) của người phụ trách, xếp trước hạn LMS 23:59 20/12/2026: SV2 17/12, SV1 18/12, SV3 19/12.
- Phần JavaScript/Mock API (Mốc 3) và video OBS (Mốc 4) theo lịch từng thành viên ở mục cuối trang.
- Thứ tự và cách đánh số trùng với bảng kê tại [`docs/screen-list.md`](screen-list.md).

| # | Tên thẻ (màn hình/chức năng) | Vai trò | Người phụ trách | Hạn hoàn thành | Nhánh |
| --- | --- | --- | --- | --- | --- |
| 1 | Trang chủ Khách — giới thiệu khóa Địa lý, vùng nổi bật | Khách | Nguyễn Anh Vũ | 18/12/2026 | `feature/sv1-khach-hocsinh` |
| 2 | Preview bản đồ mẫu — xem thử bản đồ công khai | Khách | Nguyễn Anh Vũ | 18/12/2026 | `feature/sv1-khach-hocsinh` |
| 3 | Đăng ký — tạo tài khoản học sinh/giáo viên, kiểm tra biểu mẫu | Khách | Nguyễn Anh Vũ | 18/12/2026 | `feature/sv1-khach-hocsinh` |
| 4 | Đăng nhập — đăng nhập theo vai trò, ghi nhớ phiên | Khách | Nguyễn Anh Vũ | 18/12/2026 | `feature/sv1-khach-hocsinh` |
| 5 | Quên mật khẩu — gửi yêu cầu đặt lại mật khẩu | Khách | Nguyễn Anh Vũ | 18/12/2026 | `feature/sv1-khach-hocsinh` |
| 6 | Bảng điều khiển học sinh — tiến độ theo vùng, điểm quiz, bài sắp hạn | Học sinh | Nguyễn Anh Vũ | 18/12/2026 | `feature/sv1-khach-hocsinh` |
| 7 | Bản đồ tương tác — duyệt 7 vùng, tìm kiếm, zoom, chi tiết địa danh | Học sinh | Nguyễn Anh Vũ | 18/12/2026 | `feature/sv1-khach-hocsinh` |
| 8 | Lớp chồng thông tin — bật/tắt lớp khí hậu, địa hình, dân cư | Học sinh | Nguyễn Anh Vũ | 18/12/2026 | `feature/sv1-khach-hocsinh` |
| 9 | Giáo trình 8 bài — bài đọc dạng sách giáo khoa, ảnh và sơ đồ | Học sinh | Nguyễn Anh Vũ | 18/12/2026 | `feature/sv1-khach-hocsinh` |
| 10 | Quiz ôn tập — 10 câu ngẫu nhiên đủ vùng, chấm điểm | Học sinh | Nguyễn Anh Vũ | 18/12/2026 | `feature/sv1-khach-hocsinh` |
| 11 | Nộp bài — làm bài, nộp, xem điểm và phản hồi | Học sinh | Nguyễn Anh Vũ | 18/12/2026 | `feature/sv1-khach-hocsinh` |
| 12 | Bảng điều khiển giáo viên — tổng quan lớp, bài chờ chấm | Giáo viên | Dương Văn Tú | 17/12/2026 | `feature/sv2-giaovien` |
| 13 | Quản lý vùng/địa danh — thêm, sửa, xóa vùng và địa danh | Giáo viên | Dương Văn Tú | 17/12/2026 | `feature/sv2-giaovien` |
| 14 | Dựng bản đồ/lớp chồng — dựng bản đồ, định nghĩa lớp, thứ tự lớp | Giáo viên | Dương Văn Tú | 17/12/2026 | `feature/sv2-giaovien` |
| 15 | Soạn bài học — soạn nội dung, lưu nháp, xuất bản | Giáo viên | Dương Văn Tú | 17/12/2026 | `feature/sv2-giaovien` |
| 16 | Giao và chấm bài — giao bài theo lớp, chấm điểm, phản hồi | Giáo viên | Dương Văn Tú | 17/12/2026 | `feature/sv2-giaovien` |
| 17 | Dashboard Admin — người dùng, nội dung, hoạt động hệ thống | Quản trị | Đoàn Ngọc Vinh | 19/12/2026 | `feature/sv3-admin-shared` |
| 18 | Quản lý tài khoản — tạo, khóa/mở, gán vai trò và lớp | Quản trị | Đoàn Ngọc Vinh | 19/12/2026 | `feature/sv3-admin-shared` |
| 19 | Cấu hình và vùng — cấu hình hệ thống, quản lý vùng và loại lớp | Quản trị | Đoàn Ngọc Vinh | 19/12/2026 | `feature/sv3-admin-shared` |
| 20 | Hồ sơ — xem và sửa thông tin cá nhân | Dùng chung | Đoàn Ngọc Vinh | 19/12/2026 | `feature/sv3-admin-shared` |
| 21 | Thông báo — danh sách, đánh dấu đã đọc, lọc theo loại | Dùng chung | Đoàn Ngọc Vinh | 19/12/2026 | `feature/sv3-admin-shared` |
| 22 | Cài đặt — đổi mật khẩu, chọn giao diện sáng/tối | Dùng chung | Đoàn Ngọc Vinh | 19/12/2026 | `feature/sv3-admin-shared` |
| 23 | Lỗi 403 — báo không có quyền truy cập | Hệ thống | Đoàn Ngọc Vinh | 19/12/2026 | `feature/sv3-admin-shared` |
| 24 | Lỗi 404 — báo không tìm thấy trang | Hệ thống | Đoàn Ngọc Vinh | 19/12/2026 | `feature/sv3-admin-shared` |

## Nhánh và Pull Request của từng thành viên

Mỗi thành viên commit phần việc của mình lên nhánh riêng, sau đó tạo Pull Request vào `dev`. Link Pull Request được dán vào thẻ tương ứng trên Bảng công việc LMS.

| Thành viên | Nhánh | Tạo Pull Request vào `dev` |
| --- | --- | --- |
| Nguyễn Anh Vũ (SV1) | `feature/sv1-khach-hocsinh` | [So sánh dev…feature/sv1-khach-hocsinh](https://github.com/DoanNgocVinh-a-1/cse122-geoatlas-team10/compare/dev...feature/sv1-khach-hocsinh?expand=1) |
| Dương Văn Tú (SV2) | `feature/sv2-giaovien` | [So sánh dev…feature/sv2-giaovien](https://github.com/DoanNgocVinh-a-1/cse122-geoatlas-team10/compare/dev...feature/sv2-giaovien?expand=1) |
| Đoàn Ngọc Vinh (SV3) | `feature/sv3-admin-shared` | [So sánh dev…feature/sv3-admin-shared](https://github.com/DoanNgocVinh-a-1/cse122-geoatlas-team10/compare/dev...feature/sv3-admin-shared?expand=1) |

## Mẫu nội dung một thẻ trên LMS

- **Tên thẻ:** 07 — Bản đồ tương tác
- **Mô tả:** Duyệt bản đồ 7 vùng, tìm kiếm địa danh, zoom, bấm xem chi tiết và bài học liên quan.
- **Người phụ trách:** Nguyễn Anh Vũ
- **Hạn hoàn thành:** 18/12/2026
- **Nhánh:** `feature/sv1-khach-hocsinh`
- **Pull Request:** dán link PR sau khi mở (xem bảng trên)
- **Trạng thái:** Todo / Doing / Review / Done

## Lịch từng phần việc theo thành viên

Hạn LMS: Mốc 2 – 23:59 20/12/2026, Mốc 3 – 23:59 03/01/2027, Mốc 4 – 23:59 15/01/2027.

| Thành viên | Mốc 2 — giao diện HTML/CSS (24 thẻ) | Mốc 3 — JS, Mock API, nghiệp vụ | Mốc 4 — video OBS, báo cáo AI |
| --- | --- | --- | --- |
| SV1 — Nguyễn Anh Vũ (11 màn: 1–11) | 18/12/2026 | 30/12/2026 | Video 01–11 + báo cáo cá nhân: 12/01/2027 |
| SV2 — Dương Văn Tú (5 màn: 12–16) | 17/12/2026 | 31/12/2026 | Video 12–16: 11/01/2027 |
| SV3 — Đoàn Ngọc Vinh (8 màn: 17–24) | 19/12/2026 | 02/01/2027 (gồm hợp nhất `dev`) | Video 17–24 + tổng hợp báo cáo nhóm: 13/01/2027 |
| Cả nhóm | 20/12/2026: rà soát, merge `dev` | 03/01/2027: kiểm thử tích hợp | 14/01/2027: triển khai demo công khai + README; 15/01/2027 nộp Mốc 4 |
