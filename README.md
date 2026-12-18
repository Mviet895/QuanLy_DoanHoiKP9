# Công Cụ Hỗ Trợ Quản Lý Nội Bộ Chi Đoàn & Chi Hội LHTN Khu Phố 9 — Phường Phú Thọ

Ứng dụng web hỗ trợ quản lý sinh hoạt nội bộ cho **Chi đoàn Khu phố 9** (Đoàn TNCS Hồ Chí Minh Phường Phú Thọ) và **Chi hội LHTN Việt Nam Khu phố 9** (Ủy ban Hội LHTN Việt Nam Phường Phú Thọ, TP. Hồ Chí Minh).

> **Lưu ý phạm vi & bảo vệ dữ liệu:**
> - Đây là công cụ hỗ trợ quản lý nội bộ cấp Chi đoàn – Chi hội, **không thay thế Phần mềm Quản lý đoàn viên chính thức** của Trung ương Đoàn.
> - Dữ liệu thành viên và nội dung sinh hoạt được lưu trữ **cục bộ trên trình duyệt thiết bị** (`localStorage` kết hợp `IndexedDB`), không thu thập hay truyền dữ liệu cá nhân về máy chủ riêng. Các tính năng nhúng bản đồ / tra cứu địa chỉ / liên kết video ngoài (`maps.google.com`, `nominatim.openstreetmap.org`, `youtube.com`, `fonts.googleapis.com`) chỉ thực hiện kết nối bên thứ ba khi người dùng sử dụng trực tuyến.
> - Để sử dụng sau khi đăng nhập, quản trị viên cần bảo mật thông tin tài khoản riêng và sao lưu dữ liệu định kỳ. Cổng người dùng (`user/index.html`) cho phép từng Đoàn viên – Hội viên tự xem thông tin cá nhân và đổi Username/Mật khẩu qua nút **🔐 Đổi User / Mật khẩu**.

## Cấu Trúc Tệp Dự Án

- [`index.html`](index.html) — **Trang Chủ Quản Lý Nội Bộ KP9 (ADMIN)** gồm 4 nhóm điều hướng chính (`Quản lý`: Đoàn viên, Hội viên, Tài khoản USER; `Nghiệp vụ công tác`; `Nhật ký / Bảng tin hoạt động nội bộ`; `Giới thiệu chung`).
- [`user/index.html`](user/index.html) — **Cổng Đoàn viên – Hội viên KP9 (USER)** hiển thị Công văn, Lịch hoạt động, Nhật ký hoạt động nội bộ, Bài hát, Cán bộ, Giới thiệu & Bản đồ cùng chức năng xem Thông tin cá nhân và Đổi Username/Mật khẩu riêng.
- [`about-kp9.html`](about-kp9.html) — **Giới Thiệu Tổ Chức Đoàn – Hội & Bản Đồ Minh Họa Khu Phố 9** (ẩn toàn bộ danh sách nhân sự khi chưa đăng nhập Quản trị tại trang chính).
- [`ban-do-tphcm-168.html`](ban-do-tphcm-168.html) — **Bản Đồ Minh Họa Tham Khảo 168 ĐVHC TP.HCM & Phường Phú Thọ** phục vụ sinh hoạt nội bộ.
- **Tài nguyên (`assets/`):**
  - `assets/css/reset.css`, `assets/css/style.css` — Chuẩn hóa hiển thị và giao diện đáp ứng cho cả Desktop & Mobile.
  - `assets/js/main.js` — Nghiệp vụ trung tâm, lưu trữ `IndexedDB`/`localStorage`, kiểm tra ràng buộc Điều lệ Đoàn & dữ liệu, nhật ký kiểm toán thao tác (`audit log`), tạo file `.xlsx`/`.xls`/`.csv`/`.json`/`.jpg`.
  - `assets/js/map-phutho-18kp.js`, `assets/js/map-tphcm-168-data.js`, `assets/js/map-tphcm-168-ui.js` — Dữ liệu và trình dựng bản đồ tương tác SVG minh họa.
  - `assets/audio/`, `assets/images/` — Nhạc nền Đoàn ca, Hội ca và huy hiệu, hình ảnh minh họa.

## Hướng Dẫn Sử Dụng Chi Tiết

### 1. Điều Hướng Thanh Trạng Thái Đầu Trang
- Thanh điều hướng chính tại [`index.html`](index.html) gồm 4 nhóm chính:
  - **Quản lý**: `Đoàn viên`, `Hội viên`, `Tài khoản USER`.
  - **Nghiệp vụ công tác**: `Công Văn Đoàn – Hội`, `Lịch Hoạt Động`.
  - **Nhật ký / Bảng tin hoạt động nội bộ**: ghi nhận hình ảnh, video clip (dưới 100 MB), cảm xúc và bình luận sinh hoạt nội bộ Chi đoàn – Chi hội.
  - **Giới thiệu chung**: `Bài hát Đoàn - Hội`, `Cán bộ Đoàn - Hội`, `Giới thiệu & Bản đồ`.

### 2. Quản Lý Đoàn Viên & Hội Viên
- **Thêm / Sửa & Bảo vệ dữ liệu cá nhân:** Bắt buộc xác nhận sự đồng ý của chủ thể dữ liệu (hoặc cha/mẹ/người giám hộ đối với người dưới 16 tuổi) theo Nghị định 13/2023/NĐ-CP; hỗ trợ **Số thẻ ĐV điện tử / Mã định danh bất biến**, **Trạng thái sinh hoạt** (`Đang sinh hoạt`, `Miễn sinh hoạt`, `Chuyển sinh hoạt`, `Trưởng thành Đoàn`), và tùy chọn đồng bộ sang Hội viên (`isHoiMember`).
- **Kiểm tra theo Điều lệ Đoàn:** Cảnh báo khi độ tuổi kết nạp ngoài khung đủ 15 đến không quá 30 tuổi, phân loại đoàn viên trưởng thành Đoàn (>30 tuổi) / quá 35 tuổi, và cảnh báo điều kiện số lượng đoàn viên `>= 9` khi gán Ủy viên Ban Chấp hành Chi đoàn.
- **Ảnh chân dung tối ưu dung lượng:** Ảnh tải lên từ máy được tự động nén và lưu vào `IndexedDB` (tránh tràn giới hạn `localStorage`).
- **Kiểm tra ràng buộc & Xuất báo cáo:** Kiểm tra trùng Số điện thoại, CCCD 12 số, ngày vào Đoàn hợp lệ; hỗ trợ xuất `.xls`, `.csv`, `.json` và In / Lưu PDF (được ghi vết trong nhật ký kiểm toán hệ thống).

### 3. Kho Bài Hát Đoàn – Hội
- Phát trực tiếp Đoàn ca (`assets/audio/doan-ca.mp3`), Hội ca (`assets/audio/len-dang.mp3`), tải file MP3 riêng lưu vào `IndexedDB`, xem lời bài hát và mở Clip MV / Lyrics.

### 4. Công Văn Đoàn – Hội
- Lọc văn bản theo tổ chức ban hành (**Tất cả / Đoàn / Hội**), **Loại văn bản** (`Công văn`, `Kế hoạch`, `Thông báo`, `Hướng dẫn`, `Quyết định`, `Thư mời / Triệu tập`, `Báo cáo`), **Cấp ban hành** (`Cấp Khu phố`, `Cấp Phường`, `Cấp Thành phố`, `Cấp Trung ương`) và từ khóa tìm kiếm (số văn bản, tiêu đề, trích yếu).
- Hỗ trợ Upload / Thêm / Sửa / Xem trước / Tải xuống và Xóa văn bản (tệp đính kèm lưu trong `IndexedDB`).

### 5. Lịch Hoạt Động (Tuần / Tháng / Năm)
- Chuyển đổi linh hoạt chế độ xem **Tuần**, **Tháng**, **Năm**; lọc theo cấp độ hoạt động (`KP9`, `WARD`, `CITY`, `CENTRAL`) và tổ chức chủ trì (`DOAN`, `HOI`, `BOTH`).
- **Cảnh báo trùng giờ / nhân sự:** Khi thêm hoặc sửa sự kiện, hệ thống tự động đối chiếu các sự kiện cùng ngày và hiển thị cảnh báo trực quan ngay trên hộp thoại nếu phát hiện **trùng khung giờ**, **cùng tổ chức chủ trì**, hoặc **trùng đơn vị phối hợp / nhân sự tham gia**; đồng thời hỏi xác nhận lại trước khi lưu.
- **In / Xuất Lịch theo Tuần hoặc Tháng:** Bấm nút **🖨️ In / Xuất Lịch ▾** để:
  - **📊 Xuất file Excel (`.xlsx`):** Tự động xuất bảng lịch đúng theo **Tuần** hoặc **Tháng** (hoặc Năm) và bộ lọc đang xem thành tệp `.xlsx` chuẩn OpenXML.
  - **🖨️ In / Lưu PDF:** Mở biểu mẫu lịch khổ ngang chuẩn A4 kèm quốc hiệu để in trực tiếp hoặc chọn **Save as PDF**.

### 6. Cán Bộ Đoàn – Hội
- Sơ đồ Ban Chấp Hành Chi đoàn và Ban Điều Hành Chi hội được **tự động tổng hợp từ danh sách Đoàn viên – Hội viên** (theo chức vụ `Bí thư` / `Phó bí thư` / `Ủy viên ban chấp hành` bên Đoàn và `Chi Hội trưởng` / `Chi hội Phó` / `Ủy viên Ban điều hành` bên Hội).
- Mặc định **ẩn SĐT cá nhân** khi hiển thị và xuất ảnh `.jpg` sơ đồ cán bộ (chỉ bật hiển thị SĐT khi tick chọn cho báo cáo nội bộ), kèm tiêu đề tổ chức cấp trên đầy đủ.
- Bấm **🖼️ Tải ảnh .JPG** trên từng sơ đồ để xuất ảnh `.jpg` giữ nguyên nền, huy hiệu, ảnh chân dung và thông tin cán bộ.

### 7. Sao Lưu & Khôi Phục Dữ Liệu (JSON)
- Bấm **💾 Sao lưu / Khôi phục** trên thanh công cụ đầu trang để xuất dữ liệu nghiệp vụ (Đoàn viên, Hội viên, Bài hát, Công văn, Lịch hoạt động, Nhật ký hoạt động nội bộ, tiêu đề xuất file) thành file `.json`, và nhập khôi phục lại bất kỳ lúc nào (không xuất thông tin xác thực tài khoản quản trị vào file sao lưu).

## Kiến Trúc Bảo Mật & Vận Hành (2 Chế Độ)

Hệ thống tự động nhận diện môi trường vận hành để áp dụng lớp bảo vệ phù hợp:

### A. Chế Độ Offline / Cục Bộ (`file://` — Giai đoạn 1)
- **Mã hóa AES-256-GCM cho `localStorage` (`assets/js/security-vault.js`):** Các khóa nhạy cảm (`QLDV_DOAN_MEMBERS_V4`, `QLDV_HOI_MEMBERS_V4`, `QLDV_USER_ACCOUNTS_V1`) được mã hóa bằng **WebCrypto AES-256-GCM + PBKDF2-SHA256 (100.000 vòng)**. Khóa giải mã chỉ tồn tại trong RAM khi ADMIN đang đăng nhập và bị xóa khi đăng xuất hoặc hết phiên 30 phút.
- **Băm một chiều tài khoản USER:** Mật khẩu USER chỉ lưu mã băm một chiều (chỉ hiển thị mật khẩu gốc tạm 1 lần trong phiên vừa tạo/cấp lại); `sessionStorage` chỉ ghi nhớ Username (không lưu mật khẩu thô).
- **Chặn thao tác lưu nhanh `Ctrl+S` / `Cmd+S`:** Ứng dụng chặn tổ hợp phím `Ctrl+S` / `Cmd+S` trong DOM kèm cảnh báo bảo mật. *(Lưu ý kỹ thuật: trình duyệt và hệ điều hành không cho phép JavaScript chặn tuyệt đối menu Save Page As hoặc DevTools ở cấp trình duyệt; khả năng chống lộ dữ liệu thực chất đến từ kiến trúc Server Mode dưới đây).*

### B. Chế Độ Máy Chủ 3 Tầng (`Node.js Express + SQLite` — Giai đoạn 2, Khuyến nghị khi lên Internet)
- **Kho lưu trữ trung tâm (`backend/` + `database/kp9.sqlite`):**
  - Mật khẩu đăng nhập băm bằng `scrypt` kèm salt ngẫu nhiên 16 byte và so sánh an toàn thời gian (`crypto.timingSafeEqual`).
  - Các trường dữ liệu nhạy cảm (`cccd`, `phone`, `dob`, `birthPlace`, `hometown`, `politicalTheory`) được mã hóa **AES-256-GCM** (`GCM_V1:...`) trước khi ghi vào SQLite.
  - Phiên làm việc sử dụng Cookie `HttpOnly; SameSite=Strict` (`Secure` khi bật HTTPS), header `Cache-Control: no-store` cho mọi `/api/*`, giới hạn tần suất đăng nhập chống brute-force và nhật ký kiểm toán phía server (`audit_logs`).
  - **Phân quyền tuyệt đối ở Backend:** Khi Đoàn viên – Hội viên đăng nhập tại `user/index.html`, `/api/me/profile` chỉ trả hồ sơ của đúng người đang đăng nhập vào RAM (không lưu `localStorage`), `/api/me/public-data` loại bỏ toàn bộ CCCD/SĐT/ngày sinh/quê quán khỏi danh sách cán bộ, và các file tĩnh hoàn toàn không chứa dữ liệu cá nhân nên kể cả khi người dùng dùng menu `Ctrl+S` lưu trang về máy vẫn không lộ dữ liệu người khác.

#### Hướng dẫn chạy Chế Độ Server (Node.js v22+ / v26+)
```powershell
cd backend
npm.cmd install
# Sao chép file cấu hình mẫu và thiết lập khóa mã hóa riêng trước khi chạy thật:
Copy-Item .env.example .env
node server.js
```
Mở trình duyệt:
- Cổng **ADMIN**: `http://localhost:3000/index.html`
- Cổng **USER**: `http://localhost:3000/user/index.html`

> **Khuyến nghị khi triển khai Internet tại Việt Nam:** Thuê VPS đặt tại Việt Nam (theo Nghị định 53/2022/NĐ-CP và Nghị định 13/2023/NĐ-CP), cấu hình Reverse Proxy HTTPS (Nginx/Caddy), điền khóa ngẫu nhiên 64 ký tự hex vào `MASTER_ENCRYPTION_KEY`, và đặt `COOKIE_SECURE=true` và `NODE_ENV=production` trong `backend/.env`.
