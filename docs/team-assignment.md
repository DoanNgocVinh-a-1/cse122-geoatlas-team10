# Phân công công việc — GeoAtlas

## 1. Thành viên và vai trò

| Mã | Họ tên | Vai trò nhóm | Phụ trách chính | Nhánh Git |
| --- | --- | --- | --- | --- |
| SV1 | Nguyễn Anh Vũ | Nhóm trưởng, chủ repo | Trang Khách + Học sinh, bảng kê màn hình | `feature/sv1-khach-hocsinh` |
| SV2 | Dương Văn Tú | Thành viên | Trang Giáo viên (dựng nội dung, giao/chấm bài) | `feature/sv2-giaovien` |
| SV3 | Đoàn Ngọc Vinh | Thành viên | Trang Quản trị + dùng chung + trang lỗi, hợp nhất `dev`, tài liệu | `feature/sv3-admin-shared` |

## 2. Phân công theo màn hình

Xem cột "Người phụ trách" trong [`docs/screen-list.md`](screen-list.md). Danh sách 24 thẻ để nhập vào Bảng công việc LMS nằm tại [`docs/task-board.md`](task-board.md).

- **SV1 (11 màn hình):** trang chủ, preview, đăng ký, đăng nhập, quên mật khẩu, dashboard HS, bản đồ, lớp chồng, giáo trình, quiz, nộp bài.
- **SV2 (5 màn hình):** dashboard GV, quản lý vùng/địa danh, dựng bản đồ/lớp, soạn bài học, giao và chấm bài.
- **SV3 (8 màn hình):** dashboard Admin, quản lý tài khoản, cấu hình, hồ sơ, thông báo, cài đặt, 403, 404.

## 3. Luồng end-to-end mỗi thành viên tự hoàn thành

Mỗi người phải làm chủ và giảng giải được một luồng từ đầu đến cuối:

- **SV1:** Khách xem bản đồ mẫu → đăng ký → đăng nhập học sinh → học bài → làm quiz → nộp bài → xem điểm.
- **SV2:** Giáo viên đăng nhập → tạo vùng/địa danh → dựng bản đồ và lớp chồng → soạn và xuất bản bài học → giao bài → chấm và phản hồi.
- **SV3:** Quản trị đăng nhập → tạo/khóa tài khoản, gán vai trò → cấu hình hệ thống → xem báo cáo hoạt động; kiểm tra trang dùng chung và trang lỗi.

## 4. Quy ước Git/GitHub

- Nhánh `main`: bản ổn định để nộp. Nhánh `dev`: tích hợp thường xuyên.
- Mỗi thành viên làm trên nhánh `feature/...` riêng, mở Pull Request vào `dev`, được ít nhất một bạn review rồi mới merge.
- Không push trực tiếp lên `main`; chỉ merge từ `dev` khi đã kiểm tra.
- Mẫu commit: `feat: thêm bộ lọc địa danh`, `fix: sửa lỗi validate đăng ký`, `docs: cập nhật bảng kê màn hình`.
- Chỉ commit thư mục dự án; không commit file tạm của hệ điều hành.

## 5. Định nghĩa hoàn thành (DoD) mỗi màn hình

- HTML ngữ nghĩa, CSS responsive, tương tác JavaScript.
- Kiểm tra hợp lệ biểu mẫu, có trạng thái rỗng/đang tải/lỗi khi phù hợp.
- Dùng dữ liệu mock API, không dữ liệu gõ tay trong HTML.
- Đã review và merge vào `dev`; đã thử trên màn hình hẹp.
- Cập nhật README/bảng kê nếu có thay đổi.

## 6. Lịch mốc

| Mốc | Nội dung | Thời hạn | Người chịu trách nhiệm |
| --- | --- | --- | --- |
| Mốc 1 | Chốt đề tài, phân tích nghiệp vụ, bảng kê màn hình, thiết kế, khung repo | 06/12/2026 | Cả nhóm, SV1 tổng hợp |
| Mốc 2 | Giao diện HTML/CSS chuẩn ngữ nghĩa, responsive & design system | 23:59 20/12/2026 | SV1, SV2, SV3 |
| Mốc 3 | Tương tác JavaScript, Mock API & hoàn thiện nghiệp vụ đầu-cuối | 23:59 03/01/2027 | Cả nhóm |
| Mốc 4 | Video OBS giảng giải, báo cáo AI, kiểm thử & triển khai demo | 23:59 15/01/2027 | Cả nhóm |

Lịch từng phần việc theo thành viên (hạn nội bộ trước hạn LMS):

| Thành viên | Mốc 2 — giao diện HTML/CSS (hạn LMS 20/12) | Mốc 3 — JS, Mock API, nghiệp vụ (hạn LMS 03/01) | Mốc 4 — video OBS, báo cáo AI (hạn LMS 15/01) |
| --- | --- | --- | --- |
| SV1 — Nguyễn Anh Vũ (11 màn: 1–11) | 18/12/2026 | 30/12/2026 | Video 01–11 + báo cáo cá nhân: 12/01/2027 |
| SV2 — Dương Văn Tú (5 màn: 12–16) | 17/12/2026 | 31/12/2026 | Video 12–16: 11/01/2027 |
| SV3 — Đoàn Ngọc Vinh (8 màn: 17–24) | 19/12/2026 | 02/01/2027 (gồm hợp nhất `dev`) | Video 17–24 + tổng hợp báo cáo nhóm: 13/01/2027 |
| Cả nhóm | 20/12/2026: rà soát, merge `dev` | 03/01/2027: kiểm thử tích hợp | 14/01/2027: triển khai demo công khai + README; 15/01/2027 nộp Mốc 4 |
