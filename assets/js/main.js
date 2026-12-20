/* ==========================================================================
   MAIN.JS - Hệ thống Quản lý Chi đoàn & Chi hội LHTN Khu phố 9 — Phường Phú Thọ
   - Quản lý chuyên biệt cho Chi đoàn Khu phố 9 & Chi hội LHTN Khu phố 9
   - Đồng bộ hai chiều Đoàn viên ⇄ Hội viên chuẩn hóa theo CCCD (tránh trùng lặp)
   - Tự động đôn mã ĐV / HV liên tục khi thêm hoặc xóa hồ sơ
   - Sơ đồ phân tầng Đơn vị hoạt động (168 ĐVHC cấp xã TP.HCM & tối đa 4 nấc Đơn vị 2)
   - Kho Bài hát Đoàn - Hội (kết nối MP3 tích hợp sẵn & lưu MP3 tải lên qua IndexedDB)
   - Quản lý Công văn & Văn bản Đoàn - Hội (Upload, Sửa, Xóa, Xem trước, Tải xuống)
   - Tờ lịch Việt Nam & Xuất danh sách (Excel, CSV, In/PDF, JSON)
   ========================================================================== */

const KP9_CONFIG = {
  kpNumber: 9,
  scopeId: 'kp-9',
  scopeLabel: 'Chi đoàn & Chi hội Khu phố 9 — Phường Phú Thọ',
  doanName: 'Chi đoàn Khu phố 9',
  hoiName: 'Chi hội Khu phố 9',
  wardName: 'Phường Phú Thọ',
  provinceName: 'TP. Hồ Chí Minh',
  defaultUsername: 'kp9@phutho',
  defaultPasswordHash: 'b476549fbc0213d722dcd63a35950e5adddf371fc1c0b32d224db21a673c1c16'
};

// DANH SÁCH 168 ĐƠN VỊ HÀNH CHÍNH CẤP XÃ TRỰC THUỘC TP. HỒ CHÍ MINH
// (113 Phường, 54 Xã, 01 Đặc khu Côn Đảo)
const HCM_168_UNITS = [
  // Khu vực TP.HCM cũ (78 phường, 24 xã)
  { name: 'Phường Hiệp Bình', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Tam Bình', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Thủ Đức', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Linh Xuân', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Long Bình', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Tăng Nhơn Phú', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Phước Long', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Long Phước', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Long Trường', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường An Khánh', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Bình Trưng', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Cát Lái', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Sài Gòn', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Tân Định', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Bến Thành', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Cầu Ông Lãnh', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Bàn Cờ', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Xuân Hòa', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Nhiêu Lộc', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Xóm Chiếu', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Khánh Hội', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Vĩnh Hội', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Chợ Quán', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường An Đông', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Chợ Lớn', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Bình Tây', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Bình Tiên', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Bình Phú', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Phú Lâm', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Tân Thuận', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Phú Thuận', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Tân Mỹ', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Tân Hưng', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Chánh Hưng', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Phú Định', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Bình Đông', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Diên Hồng', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Vườn Lài', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Hòa Hưng', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Minh Phụng', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Bình Thới', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Hòa Bình', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Phú Thọ', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Đông Hưng Thuận', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Trung Mỹ Tây', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Tân Thới Hiệp', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Thới An', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường An Phú Đông', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường An Lạc', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Bình Tân', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Tân Tạo', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Bình Trị Đông', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Bình Hưng Hòa', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Gia Định', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Bình Thạnh', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Bình Lợi Trung', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Thạnh Mỹ Tây', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Bình Quới', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Hạnh Thông', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường An Nhơn', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Gò Vấp', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường An Hội Đông', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Thông Tây Hội', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường An Hội Tây', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Đức Nhuận', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Cầu Kiệu', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Phú Nhuận', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Tân Sơn Hòa', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Tân Sơn Nhất', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Tân Hòa', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Bảy Hiền', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Tân Bình', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Tân Sơn', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Tây Thạnh', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Tân Sơn Nhì', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Phú Thọ Hòa', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Phú Thạnh', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Phường Tân Phú', type: 'PHUONG', region: 'KV_HCM' },
  { name: 'Xã Vĩnh Lộc', type: 'XA', region: 'KV_HCM' },
  { name: 'Xã Tân Vĩnh Lộc', type: 'XA', region: 'KV_HCM' },
  { name: 'Xã Bình Lợi', type: 'XA', region: 'KV_HCM' },
  { name: 'Xã Tân Nhựt', type: 'XA', region: 'KV_HCM' },
  { name: 'Xã Bình Chánh', type: 'XA', region: 'KV_HCM' },
  { name: 'Xã Hưng Long', type: 'XA', region: 'KV_HCM' },
  { name: 'Xã Bình Hưng', type: 'XA', region: 'KV_HCM' },
  { name: 'Xã Củ Chi', type: 'XA', region: 'KV_HCM' },
  { name: 'Xã Tân An Hội', type: 'XA', region: 'KV_HCM' },
  { name: 'Xã Thái Mỹ', type: 'XA', region: 'KV_HCM' },
  { name: 'Xã An Nhơn Tây', type: 'XA', region: 'KV_HCM' },
  { name: 'Xã Nhuận Đức', type: 'XA', region: 'KV_HCM' },
  { name: 'Xã Phú Hòa Đông', type: 'XA', region: 'KV_HCM' },
  { name: 'Xã Bình Mỹ', type: 'XA', region: 'KV_HCM' },
  { name: 'Xã Đông Thạnh', type: 'XA', region: 'KV_HCM' },
  { name: 'Xã Hóc Môn', type: 'XA', region: 'KV_HCM' },
  { name: 'Xã Xuân Thới Sơn', type: 'XA', region: 'KV_HCM' },
  { name: 'Xã Bà Điểm', type: 'XA', region: 'KV_HCM' },
  { name: 'Xã Nhà Bè', type: 'XA', region: 'KV_HCM' },
  { name: 'Xã Hiệp Phước', type: 'XA', region: 'KV_HCM' },
  { name: 'Xã Bình Khánh', type: 'XA', region: 'KV_HCM' },
  { name: 'Xã An Thới Đông', type: 'XA', region: 'KV_HCM' },
  { name: 'Xã Cần Giờ', type: 'XA', region: 'KV_HCM' },
  { name: 'Xã Thạnh An', type: 'XA', region: 'KV_HCM' },

  // Khu vực Bình Dương (24 phường, 12 xã)
  { name: 'Phường Đông Hòa', type: 'PHUONG', region: 'KV_BD' },
  { name: 'Phường Dĩ An', type: 'PHUONG', region: 'KV_BD' },
  { name: 'Phường Tân Đông Hiệp', type: 'PHUONG', region: 'KV_BD' },
  { name: 'Phường Thuận An', type: 'PHUONG', region: 'KV_BD' },
  { name: 'Phường Thuận Giao', type: 'PHUONG', region: 'KV_BD' },
  { name: 'Phường Bình Hòa', type: 'PHUONG', region: 'KV_BD' },
  { name: 'Phường Lái Thiêu', type: 'PHUONG', region: 'KV_BD' },
  { name: 'Phường An Phú', type: 'PHUONG', region: 'KV_BD' },
  { name: 'Phường Bình Dương', type: 'PHUONG', region: 'KV_BD' },
  { name: 'Phường Chánh Hiệp', type: 'PHUONG', region: 'KV_BD' },
  { name: 'Phường Thủ Dầu Một', type: 'PHUONG', region: 'KV_BD' },
  { name: 'Phường Phú Lợi', type: 'PHUONG', region: 'KV_BD' },
  { name: 'Phường Phú An', type: 'PHUONG', region: 'KV_BD' },
  { name: 'Phường Vĩnh Tân', type: 'PHUONG', region: 'KV_BD' },
  { name: 'Phường Bình Cơ', type: 'PHUONG', region: 'KV_BD' },
  { name: 'Phường Tân Uyên', type: 'PHUONG', region: 'KV_BD' },
  { name: 'Phường Tân Khánh', type: 'PHUONG', region: 'KV_BD' },
  { name: 'Phường Tân Hiệp', type: 'PHUONG', region: 'KV_BD' },
  { name: 'Phường Bến Cát', type: 'PHUONG', region: 'KV_BD' },
  { name: 'Phường Hòa Lợi', type: 'PHUONG', region: 'KV_BD' },
  { name: 'Phường Chánh Phú Hòa', type: 'PHUONG', region: 'KV_BD' },
  { name: 'Phường Thới Hòa', type: 'PHUONG', region: 'KV_BD' },
  { name: 'Phường Tây Nam', type: 'PHUONG', region: 'KV_BD' },
  { name: 'Phường Long Nguyên', type: 'PHUONG', region: 'KV_BD' },
  { name: 'Xã Bắc Tân Uyên', type: 'XA', region: 'KV_BD' },
  { name: 'Xã Thường Tân', type: 'XA', region: 'KV_BD' },
  { name: 'Xã Phước Hòa', type: 'XA', region: 'KV_BD' },
  { name: 'Xã Phú Giáo', type: 'XA', region: 'KV_BD' },
  { name: 'Xã Phước Thành', type: 'XA', region: 'KV_BD' },
  { name: 'Xã An Long', type: 'XA', region: 'KV_BD' },
  { name: 'Xã Trừ Văn Thố', type: 'XA', region: 'KV_BD' },
  { name: 'Xã Bàu Bàng', type: 'XA', region: 'KV_BD' },
  { name: 'Xã Minh Thạnh', type: 'XA', region: 'KV_BD' },
  { name: 'Xã Long Hòa', type: 'XA', region: 'KV_BD' },
  { name: 'Xã Dầu Tiếng', type: 'XA', region: 'KV_BD' },
  { name: 'Xã Thanh An', type: 'XA', region: 'KV_BD' },

  // Khu vực Bà Rịa - Vũng Tàu (11 phường, 18 xã, 01 đặc khu)
  { name: 'Phường Vũng Tàu', type: 'PHUONG', region: 'KV_BRVT' },
  { name: 'Phường Tam Thắng', type: 'PHUONG', region: 'KV_BRVT' },
  { name: 'Phường Rạch Dừa', type: 'PHUONG', region: 'KV_BRVT' },
  { name: 'Phường Phước Thắng', type: 'PHUONG', region: 'KV_BRVT' },
  { name: 'Phường Bà Rịa', type: 'PHUONG', region: 'KV_BRVT' },
  { name: 'Phường Long Hương', type: 'PHUONG', region: 'KV_BRVT' },
  { name: 'Phường Tam Long', type: 'PHUONG', region: 'KV_BRVT' },
  { name: 'Phường Phú Mỹ', type: 'PHUONG', region: 'KV_BRVT' },
  { name: 'Phường Tân Thành', type: 'PHUONG', region: 'KV_BRVT' },
  { name: 'Phường Tân Phước', type: 'PHUONG', region: 'KV_BRVT' },
  { name: 'Phường Tân Hải', type: 'PHUONG', region: 'KV_BRVT' },
  { name: 'Xã Long Sơn', type: 'XA', region: 'KV_BRVT' },
  { name: 'Xã Châu Pha', type: 'XA', region: 'KV_BRVT' },
  { name: 'Xã Ngãi Giao', type: 'XA', region: 'KV_BRVT' },
  { name: 'Xã Bình Giã', type: 'XA', region: 'KV_BRVT' },
  { name: 'Xã Kim Long', type: 'XA', region: 'KV_BRVT' },
  { name: 'Xã Châu Đức', type: 'XA', region: 'KV_BRVT' },
  { name: 'Xã Xuân Sơn', type: 'XA', region: 'KV_BRVT' },
  { name: 'Xã Nghĩa Thành', type: 'XA', region: 'KV_BRVT' },
  { name: 'Xã Hòa Hiệp', type: 'XA', region: 'KV_BRVT' },
  { name: 'Xã Bình Châu', type: 'XA', region: 'KV_BRVT' },
  { name: 'Xã Hồ Tràm', type: 'XA', region: 'KV_BRVT' },
  { name: 'Xã Xuyên Mộc', type: 'XA', region: 'KV_BRVT' },
  { name: 'Xã Hòa Hội', type: 'XA', region: 'KV_BRVT' },
  { name: 'Xã Bàu Lâm', type: 'XA', region: 'KV_BRVT' },
  { name: 'Xã Đất Đỏ', type: 'XA', region: 'KV_BRVT' },
  { name: 'Xã Phước Hải', type: 'XA', region: 'KV_BRVT' },
  { name: 'Xã Long Điền', type: 'XA', region: 'KV_BRVT' },
  { name: 'Xã Long Hải', type: 'XA', region: 'KV_BRVT' },
  { name: 'Đặc khu Côn Đảo', type: 'DACKHU', region: 'KV_BRVT' }
];

const DOAN_ROLES = ['Bí thư', 'Phó bí thư', 'Ủy viên ban chấp hành', 'Đoàn viên'];
const HOI_ROLES = ['Chi Hội trưởng', 'Chi hội Phó', 'Ủy viên Ban điều hành', 'Hội viên'];
const POLITICAL_THEORY_LEVELS = ['Cao cấp', 'Trung cấp', 'Sơ cấp', '4 bài LLCT'];
const MAX_UNIT2_TIERS = 4;

// DỮ LIỆU ĐOÀN VIÊN KHỞI TẠO CHI ĐOÀN KHU PHỐ 9 (Mặc định trống — không lưu dữ liệu cá nhân thật trong mã nguồn tĩnh)
const INITIAL_DOAN_MEMBERS = [];

// DANH SÁCH HỘI VIÊN KHỞI TẠO CHI HỘI KHU PHỐ 9 (Mặc định trống — không lưu dữ liệu cá nhân thật trong mã nguồn tĩnh)
const INITIAL_HOI_MEMBERS = [];

// DANH SÁCH BÀI HÁT ĐOÀN - HỘI MẶC ĐỊNH (KẾT NỐI TRỰC TIẾP MP3 THỰC TẾ TRONG ASSETS/AUDIO)
const INITIAL_SONGS = [
  {
    id: 'song-doan-1',
    category: 'doan',
    isOfficial: true,
    title: 'Đoàn ca (Thanh niên làm theo lời Bác)',
    author: 'Nhạc và lời: Hoàng Hòa',
    mp3Url: '',
    builtInAudioPath: 'assets/audio/doan-ca.mp3',
    mp3FileName: 'doan-ca.mp3 (Tích hợp sẵn)',
    mvUrl: 'https://www.youtube.com/results?search_query=Doan+ca+Thanh+nien+lam+theo+loi+Bac+MV+Lyrics',
    lyrics: `Kết liên lại thanh niên chúng ta cùng nhau đi lên
Giơ nắm tay thề gìn giữ hòa bình độc lập tự do
Kết liên lại thanh niên chúng ta cùng quyết tiến bước
Đánh tan quân thù xây đắp cuộc đời hạnh phúc ấm no.

Đi lên thanh niên chớ ngại ngần chi
Đi lên thanh niên làm theo lời Bác:
"Không có việc gì khó, chỉ sợ lòng không bền
Đào núi và lấp biển, quyết chí ắt làm nên!"`
  },
  {
    id: 'song-hoi-1',
    category: 'hoi',
    isOfficial: true,
    title: 'Hội ca (Lên Đàng)',
    author: 'Nhạc: Lưu Hữu Phước | Lời: Huỳnh Văn Tiểng - Lưu Hữu Phước',
    mp3Url: '',
    builtInAudioPath: 'assets/audio/len-dang.mp3',
    mp3FileName: 'len-dang.mp3 (Tích hợp sẵn)',
    mvUrl: 'https://www.youtube.com/results?search_query=Hoi+ca+Len+Dang+Hoi+LHTN+Viet+Nam+MV+Lyrics',
    lyrics: `Nào anh em ta cùng nhau xông pha lên đàng kiếm nguồn tươi sáng
Ta nguyện đồng lòng điểm tô non sông, từ nay ra sức anh tài
Đoàn ta chen vai nề chi chông gai lên đàng
Ta người Việt Nam nhìn tương lai huy hoàng.

Đoàn ta bước đều bước, nhìn non sông ta quyết tiến lên
Nào anh em ơi, từ nay bền chí tiến lên!`
  }
];

// TRẠNG THÁI ỨNG DỤNG
let doanMembers = [];
let hoiMembers = [];
let songsList = [];
let activeSongCategory = 'doan';
let pendingMp3File = null;
let pendingMp3FileName = '';

let selectedDoanIds = new Set();
let selectedHoiIds = new Set();

let batchEditState = {
  doan: false,
  hoi: false,
  doanBackup: null,
  hoiBackup: null
};

let currentUnitModalContext = {
  mode: 'FORM',
  memberType: 'doan',
  memberId: null,
  tempConfig: null
};
let currentHcmFilter = 'ALL';

let calendarState = {
  targetInput: null,
  day: 26,
  month: 3,
  year: 2005
};

// ==========================================================================
// LƯU TRỮ KHO BÀI HÁT + FILE MP3 (INDEXEDDB + LOCALSTORAGE)
// ==========================================================================
const KP_SONGS_STORAGE_KEY = 'QLDV_SONGS_V1';
const LEGACY_PORTAL_SONGS_KEY = 'CAP_PHUONGXA_SONGS_V1';
const AUDIO_DB_NAME = 'QLDV_AUDIO_DB_V1';
const LEGACY_AUDIO_DB_NAME = 'CAP_PHUONGXA_AUDIO_DB_V1';
const AUDIO_STORE_NAME = 'song_audio_files';
const SONGS_BROADCAST_CHANNEL = 'phutho_songs_sync_channel';
let kpSongsBroadcastChannel = null;

// ==========================================================================
// NÉN ẢNH CHÂN DUNG & LƯU TRỮ BỀN VỮNG QUA INDEXEDDB (TRÁNH ĐẦY LOCALSTORAGE)
// ==========================================================================
const AVATAR_DB_NAME = 'QLDV_AVATARS_DB_V1';
const AVATAR_STORE_NAME = 'member_avatars';
const IDB_AVATAR_PREFIX = 'idb-avatar://';
const avatarObjectUrlCache = new Map();

let pendingMemberAvatarBlob = null;
let pendingMemberAvatarName = '';
let pendingMemberAvatarPreviewUrl = '';
let pendingCadreAvatarBlob = null;
let pendingCadreAvatarName = '';
let pendingCadreAvatarPreviewUrl = '';

function openAvatarIndexedDb() {
  return new Promise((resolve) => {
    if (!window.indexedDB) {
      resolve(null);
      return;
    }
    try {
      const req = indexedDB.open(AVATAR_DB_NAME, 1);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(AVATAR_STORE_NAME)) {
          db.createObjectStore(AVATAR_STORE_NAME);
        }
      };
      req.onsuccess = (e) => resolve(e.target.result);
      req.onerror = () => resolve(null);
    } catch (err) {
      resolve(null);
    }
  });
}

function normalizeAvatarDbKey(refOrKey) {
  const s = String(refOrKey || '').trim();
  return s.startsWith(IDB_AVATAR_PREFIX) ? s.slice(IDB_AVATAR_PREFIX.length) : s;
}

async function saveAvatarBlobToDb(avatarRefOrKey, fileOrBlob, fileName = 'portrait.webp') {
  const key = normalizeAvatarDbKey(avatarRefOrKey);
  if (!key || !fileOrBlob) return false;
  try {
    const db = await openAvatarIndexedDb();
    if (!db) return false;
    const buffer = await fileOrBlob.arrayBuffer();
    const record = {
      key,
      fileName: fileName || 'portrait.webp',
      type: fileOrBlob.type || 'image/webp',
      size: fileOrBlob.size || buffer.byteLength,
      buffer,
      updatedAt: Date.now()
    };
    return await new Promise((resolve) => {
      const tx = db.transaction(AVATAR_STORE_NAME, 'readwrite');
      tx.objectStore(AVATAR_STORE_NAME).put(record, key);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    });
  } catch (err) {
    console.warn('Không thể lưu ảnh chân dung vào IndexedDB:', err);
    return false;
  }
}

async function getAvatarRecordFromDb(avatarRefOrKey) {
  const key = normalizeAvatarDbKey(avatarRefOrKey);
  if (!key) return null;
  try {
    const db = await openAvatarIndexedDb();
    if (!db) return null;
    const rec = await new Promise((resolve) => {
      const tx = db.transaction(AVATAR_STORE_NAME, 'readonly');
      const req = tx.objectStore(AVATAR_STORE_NAME).get(key);
      req.onsuccess = (e) => resolve(e.target.result || null);
      req.onerror = () => resolve(null);
    });
    if (!rec) return null;
    const blob = rec.blob instanceof Blob
      ? rec.blob
      : (rec.buffer ? new Blob([rec.buffer], { type: rec.type || 'image/webp' }) : null);
    if (!blob) return null;
    return { ...rec, key, blob };
  } catch (err) {
    return null;
  }
}

async function deleteAvatarRecordFromDb(avatarRefOrKey) {
  const key = normalizeAvatarDbKey(avatarRefOrKey);
  if (!key) return false;
  try {
    const db = await openAvatarIndexedDb();
    if (!db) return false;
    return await new Promise((resolve) => {
      const tx = db.transaction(AVATAR_STORE_NAME, 'readwrite');
      tx.objectStore(AVATAR_STORE_NAME).delete(key);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    });
  } catch (err) {
    return false;
  }
}

function getAllReferencedAvatarRefs() {
  const refs = new Set();
  [...doanMembers, ...hoiMembers].forEach(m => {
    const av = String(m?.avatar || '').trim();
    if (av.startsWith(IDB_AVATAR_PREFIX)) refs.add(av);
  });
  return refs;
}

async function cleanupUnusedAvatarsInDb() {
  try {
    const db = await openAvatarIndexedDb();
    if (!db) return;
    const usedRefs = getAllReferencedAvatarRefs();
    const usedKeys = new Set(Array.from(usedRefs).map(normalizeAvatarDbKey));

    avatarObjectUrlCache.forEach((url, ref) => {
      if (!usedRefs.has(ref)) {
        try { URL.revokeObjectURL(url); } catch (e) {}
        avatarObjectUrlCache.delete(ref);
      }
    });

    await new Promise((resolve) => {
      const tx = db.transaction(AVATAR_STORE_NAME, 'readwrite');
      const store = tx.objectStore(AVATAR_STORE_NAME);
      const req = store.openCursor();
      req.onsuccess = (e) => {
        const cursor = e.target.result;
        if (!cursor) return;
        if (!usedKeys.has(String(cursor.key))) {
          cursor.delete();
        }
        cursor.continue();
      };
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch (err) {}
}

let cachedWebpSupport = null;
function supportsWebpCanvasEncoding() {
  if (cachedWebpSupport !== null) return cachedWebpSupport;
  try {
    const c = document.createElement('canvas');
    c.width = 2;
    c.height = 2;
    cachedWebpSupport = c.toDataURL('image/webp').startsWith('data:image/webp');
  } catch (e) {
    cachedWebpSupport = false;
  }
  return cachedWebpSupport;
}

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Không thể đọc dữ liệu blob'));
    reader.readAsDataURL(blob);
  });
}

function dataUrlToBlob(dataUrl) {
  const str = String(dataUrl || '').trim();
  const commaIdx = str.indexOf(',');
  if (commaIdx === -1) return null;
  const header = str.slice(0, commaIdx);
  const body = str.slice(commaIdx + 1);
  const mimeMatch = header.match(/^data:([^;]+)/i);
  const mime = mimeMatch ? mimeMatch[1] : 'application/octet-stream';
  if (/;base64$/i.test(header) || /;base64;/i.test(header)) {
    const binStr = atob(body);
    const len = binStr.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binStr.charCodeAt(i);
    }
    return new Blob([bytes], { type: mime });
  }
  return new Blob([decodeURIComponent(body)], { type: mime });
}

function compressPortraitImage(fileOrBlob, maxDim = 400, quality = 0.82) {
  return new Promise((resolve, reject) => {
    if (!fileOrBlob) {
      reject(new Error('Không có tệp ảnh'));
      return;
    }
    if (fileOrBlob.type === 'image/svg+xml') {
      resolve({
        blob: fileOrBlob,
        originalSize: fileOrBlob.size || 0,
        compressedSize: fileOrBlob.size || 0,
        width: 0,
        height: 0,
        mimeType: fileOrBlob.type
      });
      return;
    }

    const objUrl = URL.createObjectURL(fileOrBlob);
    const img = new Image();
    img.onload = () => {
      try {
        const natW = img.naturalWidth || img.width || maxDim;
        const natH = img.naturalHeight || img.height || maxDim;
        const scale = Math.min(1, maxDim / Math.max(natW, natH));
        const targetW = Math.max(1, Math.round(natW * scale));
        const targetH = Math.max(1, Math.round(natH * scale));

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          URL.revokeObjectURL(objUrl);
          resolve({
            blob: fileOrBlob,
            originalSize: fileOrBlob.size || 0,
            compressedSize: fileOrBlob.size || 0,
            width: natW,
            height: natH,
            mimeType: fileOrBlob.type || 'image/jpeg'
          });
          return;
        }

        const useWebp = supportsWebpCanvasEncoding();
        const outMime = useWebp ? 'image/webp' : 'image/jpeg';
        if (!useWebp) {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, targetW, targetH);
        }
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 0, 0, targetW, targetH);

        canvas.toBlob((blob) => {
          URL.revokeObjectURL(objUrl);
          if (!blob) {
            resolve({
              blob: fileOrBlob,
              originalSize: fileOrBlob.size || 0,
              compressedSize: fileOrBlob.size || 0,
              width: natW,
              height: natH,
              mimeType: fileOrBlob.type || 'image/jpeg'
            });
            return;
          }
          const keepOriginal = scale === 1 && fileOrBlob.size > 0 && fileOrBlob.size <= 45 * 1024 && blob.size >= fileOrBlob.size;
          const finalBlob = keepOriginal ? fileOrBlob : blob;
          resolve({
            blob: finalBlob,
            originalSize: fileOrBlob.size || 0,
            compressedSize: finalBlob.size || 0,
            width: targetW,
            height: targetH,
            mimeType: finalBlob.type || outMime
          });
        }, outMime, quality);
      } catch (err) {
        URL.revokeObjectURL(objUrl);
        reject(err);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objUrl);
      reject(new Error('Tệp hình ảnh không hợp lệ hoặc bị hỏng'));
    };
    img.src = objUrl;
  });
}

function makeAvatarRefKey(seedHint = '') {
  const safeHint = String(seedHint || 'member').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 24) || 'member';
  return `${IDB_AVATAR_PREFIX}av-${safeHint}-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
}

function cacheAvatarObjectUrl(ref, blob) {
  if (!ref || !blob) return '';
  const prevUrl = avatarObjectUrlCache.get(ref);
  if (prevUrl) {
    try { URL.revokeObjectURL(prevUrl); } catch (e) {}
  }
  const objUrl = URL.createObjectURL(blob);
  avatarObjectUrlCache.set(ref, objUrl);
  return objUrl;
}

async function persistAvatarBlobForMember(blob, fileName = 'portrait.webp', seedHint = '') {
  const ref = makeAvatarRefKey(seedHint);
  const saved = await saveAvatarBlobToDb(ref, blob, fileName);
  if (typeof window !== 'undefined' && window.KP9_SERVER_MODE && !isUserPortalMode() && window.KP9_API?.uploadAdminMedia) {
    const mediaId = ref.slice(IDB_AVATAR_PREFIX.length);
    const upRes = await window.KP9_API.uploadAdminMedia('avatars', mediaId, blob, fileName);
    if (!upRes || !upRes.ok) {
      if (typeof handleServerWriteResult === 'function') handleServerWriteResult(upRes, 'ảnh chân dung');
    }
  }
  if (saved) {
    cacheAvatarObjectUrl(ref, blob);
    return ref;
  }
  if (typeof window !== 'undefined' && window.KP9_SERVER_MODE) {
    cacheAvatarObjectUrl(ref, blob);
    return ref;
  }
  // Fallback nếu trình duyệt chặn IndexedDB: trả về DataURL đã nén nhỏ
  return await blobToDataUrl(blob);
}

async function restorePersistedMemberAvatars() {
  try {
    let migrated = false;
    let hydrated = false;
    const migratedDataUrlMap = new Map();

    const allMembers = [
      ...doanMembers,
      ...hoiMembers,
      ...(Array.isArray(publicDoanCadresCache) ? publicDoanCadresCache : []),
      ...(Array.isArray(publicHoiCadresCache) ? publicHoiCadresCache : [])
    ];
    for (const m of allMembers) {
      const av = String(m?.avatar || '').trim();
      if (!av) continue;

      if (av.startsWith('data:image/')) {
        const dedupeKey = `${m.personKey || m.cccd || ''}::${av.slice(0, 64)}:${av.length}`;
        let newRef = migratedDataUrlMap.get(dedupeKey);
        if (!newRef) {
          const rawBlob = dataUrlToBlob(av);
          if (rawBlob) {
            try {
              const compressed = await compressPortraitImage(rawBlob, 400, 0.82);
              newRef = await persistAvatarBlobForMember(compressed.blob, 'migrated-portrait.webp', m.personKey || m.cccd || m.id);
              if (newRef && newRef.startsWith(IDB_AVATAR_PREFIX)) {
                migratedDataUrlMap.set(dedupeKey, newRef);
              }
            } catch (err) {}
          }
        }
        if (newRef && newRef !== av) {
          m.avatar = newRef;
          migrated = true;
        }
      } else if (av.startsWith(IDB_AVATAR_PREFIX) && !avatarObjectUrlCache.has(av)) {
        const rec = await getAvatarRecordFromDb(av);
        if (rec && rec.blob) {
          cacheAvatarObjectUrl(av, rec.blob);
          hydrated = true;
        } else if (typeof window !== 'undefined' && window.KP9_SERVER_MODE && window.KP9_API?.fetchServerMediaBlob) {
          const mediaId = av.slice(IDB_AVATAR_PREFIX.length);
          const remote = await window.KP9_API.fetchServerMediaBlob('avatars', mediaId);
          if (remote && remote.blob) {
            await saveAvatarBlobToDb(av, remote.blob, remote.fileName || 'portrait.webp');
            cacheAvatarObjectUrl(av, remote.blob);
            hydrated = true;
          }
        }
      }
    }

    if (migrated) {
      saveDataToStorage();
    }
    if (migrated || hydrated) {
      if (document.getElementById('app-screen')) {
        renderDoanTable();
        renderHoiTable();
        renderDoanCadresView();
        renderDoanCadresBoard('about-doan-cadres-host', { readOnly: true, includeMembers: true, hidePhone: true });
        renderHoiCadresBoard('about-hoi-cadres-host', { readOnly: true, includeMembers: true, hidePhone: true });
      } else {
        renderDoanCadresBoard('about-doan-cadres-host', { readOnly: true, includeMembers: true, hidePhone: true });
        renderHoiCadresBoard('about-hoi-cadres-host', { readOnly: true, includeMembers: true, hidePhone: true });
      }
    }
  } catch (err) {
    console.warn('Lỗi khôi phục ảnh chân dung từ IndexedDB:', err);
  }
}
let kpSongsSyncBound = false;

function openAudioIndexedDbByName(dbName) {
  return new Promise((resolve) => {
    if (!window.indexedDB) {
      resolve(null);
      return;
    }
    try {
      const request = indexedDB.open(dbName, 1);
      request.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(AUDIO_STORE_NAME)) {
          db.createObjectStore(AUDIO_STORE_NAME);
        }
      };
      request.onsuccess = (e) => resolve(e.target.result);
      request.onerror = () => resolve(null);
    } catch (e) {
      resolve(null);
    }
  });
}

async function putAudioRecordToDb(dbName, songId, record) {
  try {
    const db = await openAudioIndexedDbByName(dbName);
    if (!db) return false;
    return new Promise((resolve) => {
      const tx = db.transaction(AUDIO_STORE_NAME, 'readwrite');
      const store = tx.objectStore(AUDIO_STORE_NAME);
      const req = store.put(record, songId);
      req.onsuccess = () => resolve(true);
      req.onerror = () => resolve(false);
    });
  } catch (err) {
    return false;
  }
}

async function getAudioRecordFromDb(dbName, songId) {
  try {
    const db = await openAudioIndexedDbByName(dbName);
    if (!db) return null;
    return new Promise((resolve) => {
      const tx = db.transaction(AUDIO_STORE_NAME, 'readonly');
      const store = tx.objectStore(AUDIO_STORE_NAME);
      const req = store.get(songId);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
  } catch (err) {
    return null;
  }
}

async function deleteAudioRecordFromDb(dbName, songId) {
  try {
    const db = await openAudioIndexedDbByName(dbName);
    if (!db) return false;
    return new Promise((resolve) => {
      const tx = db.transaction(AUDIO_STORE_NAME, 'readwrite');
      const store = tx.objectStore(AUDIO_STORE_NAME);
      const req = store.delete(songId);
      req.onsuccess = () => resolve(true);
      req.onerror = () => resolve(false);
    });
  } catch (err) {
    return false;
  }
}

async function saveAudioBlobToDb(songId, fileOrBlob, fileName, customUpdatedAt) {
  const resolvedName = fileName || (fileOrBlob && fileOrBlob.name) || 'custom_song.mp3';
  const record = {
    blob: fileOrBlob,
    fileName: resolvedName,
    mimeType: (fileOrBlob && fileOrBlob.type) || 'audio/mpeg',
    size: fileOrBlob ? fileOrBlob.size : 0,
    updatedAt: customUpdatedAt || Date.now()
  };
  const localOk = await putAudioRecordToDb(AUDIO_DB_NAME, songId, record);
  if (typeof window !== 'undefined' && window.KP9_SERVER_MODE && !isUserPortalMode() && window.KP9_API?.uploadAdminMedia) {
    const upRes = await window.KP9_API.uploadAdminMedia('songs', songId, fileOrBlob, resolvedName);
    if (!upRes || !upRes.ok) {
      if (typeof handleServerWriteResult === 'function') handleServerWriteResult(upRes, 'tệp MP3 bài hát');
      return false;
    }
    return true;
  }
  return localOk;
}

async function getAudioBlobFromDb(songId) {
  const primary = await getAudioRecordFromDb(AUDIO_DB_NAME, songId);
  if (primary && primary.blob) return primary;
  const legacy = await getAudioRecordFromDb(LEGACY_AUDIO_DB_NAME, songId);
  if (legacy && legacy.blob) {
    putAudioRecordToDb(AUDIO_DB_NAME, songId, legacy);
    return legacy;
  }
  if (typeof window !== 'undefined' && window.KP9_SERVER_MODE && window.KP9_API?.fetchServerMediaBlob) {
    const remote = await window.KP9_API.fetchServerMediaBlob('songs', songId);
    if (remote && remote.blob) {
      const record = {
        blob: remote.blob,
        fileName: remote.fileName || 'custom_song.mp3',
        mimeType: remote.mimeType || 'audio/mpeg',
        size: remote.size || remote.blob.size,
        updatedAt: Date.now()
      };
      putAudioRecordToDb(AUDIO_DB_NAME, songId, record);
      return record;
    }
  }
  return null;
}

async function deleteAudioBlobFromDb(songId) {
  const [r1, r2] = await Promise.all([
    deleteAudioRecordFromDb(AUDIO_DB_NAME, songId),
    deleteAudioRecordFromDb(LEGACY_AUDIO_DB_NAME, songId)
  ]);
  if (typeof window !== 'undefined' && window.KP9_SERVER_MODE && !isUserPortalMode() && window.KP9_API?.deleteAdminMedia) {
    await window.KP9_API.deleteAdminMedia('songs', songId).catch(() => {});
  }
  return Boolean(r1 || r2);
}

function readJsonLocalStorageSafe(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}

function loadSongsFromStorage() {
  loadSongLoopMap();
  const savedSongs = readJsonLocalStorageSafe(KP_SONGS_STORAGE_KEY, null)
    || readJsonLocalStorageSafe(LEGACY_PORTAL_SONGS_KEY, null);

  songsList = (Array.isArray(savedSongs) && savedSongs.length > 0)
    ? JSON.parse(JSON.stringify(savedSongs))
    : JSON.parse(JSON.stringify(INITIAL_SONGS));

  INITIAL_SONGS.forEach(initSong => {
    const found = songsList.find(s => s.id === initSong.id);
    if (!found) {
      songsList.unshift(JSON.parse(JSON.stringify(initSong)));
    } else {
      found.isOfficial = true;
      found.builtInAudioPath = initSong.builtInAudioPath;
      if (!found.lyrics) found.lyrics = initSong.lyrics;
      if (!found.author) found.author = initSong.author;
      if (!found.mvUrl) found.mvUrl = initSong.mvUrl;
      if (!found.hasCustomAudio && (!found.mp3FileName || found.mp3FileName.includes('(Tích hợp sẵn)'))) {
        found.mp3FileName = initSong.mp3FileName;
      }
    }
  });
}

function saveSongsToStorage(shouldBroadcast = true) {
  try {
    const cleanSongs = songsList.map(s => ({
      ...s,
      mp3Url: (s.mp3Url && !s.mp3Url.startsWith('blob:') && !s.mp3Url.startsWith('data:')) ? s.mp3Url : ''
    }));
    localStorage.setItem(KP_SONGS_STORAGE_KEY, JSON.stringify(cleanSongs));
    markLocalPublicDataUpdated();
    if (typeof window !== 'undefined' && window.KP9_SERVER_MODE && !isUserPortalMode() && typeof scheduleServerCollectionSync === 'function') {
      scheduleServerCollectionSync('songs', cleanSongs);
    }
    if (shouldBroadcast && kpSongsBroadcastChannel) {
      try {
        kpSongsBroadcastChannel.postMessage({ type: 'SONGS_UPDATED', updatedAt: Date.now() });
      } catch (e) {}
    }
  } catch (err) {
    console.warn('Không thể lưu kho bài hát:', err);
  }
}

async function restorePersistedSongAudios() {
  try {
    let uiChanged = false;
    let metaChanged = false;
    for (const song of songsList) {
      const record = await getAudioBlobFromDb(song.id);
      if (record && record.blob) {
        if (song.mp3Url && song.mp3Url.startsWith('blob:')) {
          try { URL.revokeObjectURL(song.mp3Url); } catch (e) {}
        }
        song.mp3Url = URL.createObjectURL(record.blob);
        if (!song.hasCustomAudio || (record.fileName && song.mp3FileName !== record.fileName)) {
          song.updatedAt = record.updatedAt || Date.now();
          metaChanged = true;
        }
        song.mp3FileName = record.fileName || song.mp3FileName;
        song.hasCustomAudio = true;
        uiChanged = true;
      }
    }
    if (metaChanged) saveSongsToStorage(true);
    if (uiChanged) renderSongsView();
  } catch (err) {
    console.warn('Lỗi khi khôi phục âm thanh từ IndexedDB:', err);
  }
}

async function refreshKpSongsFromStorage() {
  loadSongsFromStorage();
  await restorePersistedSongAudios();
  renderSongsView();
}

function initKpSongsRealtimeSync() {
  if (kpSongsSyncBound) return;
  kpSongsSyncBound = true;

  if (typeof BroadcastChannel !== 'undefined') {
    try {
      kpSongsBroadcastChannel = new BroadcastChannel(SONGS_BROADCAST_CHANNEL);
      kpSongsBroadcastChannel.onmessage = (event) => {
        if (event && event.data && event.data.type === 'SONGS_UPDATED') {
          refreshKpSongsFromStorage();
        }
      };
    } catch (e) {}
  }

  window.addEventListener('storage', (e) => {
    if (!e.key || e.key === KP_SONGS_STORAGE_KEY) {
      refreshKpSongsFromStorage();
    }
  });
}

// ==========================================================================
// KHỞI ĐỘNG HỆ THỐNG KHU PHỐ 9
// ==========================================================================
function applyInitialTabFromQuery() {
  const params = new URLSearchParams(window.location.search);
  const tab = params.get('tab');
  if (tab === 'hoi' || tab === 'songs' || tab === 'doan' || tab === 'docs' || tab === 'calendar' || tab === 'social' || tab === 'cadres' || tab === 'about') {
    switchMainTab(tab);
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  if (typeof window !== 'undefined' && window.KP9_API?.detectServerMode) {
    await window.KP9_API.detectServerMode();
  }
  ensureDefaultWardDocsSeeded();
  ensureDefaultCalendarEventsSeeded();
  initAuthEvents();
  refreshKp9LoginCredHint();

  // Nếu đang ở trang phụ (Giới thiệu hoặc Bản đồ) không có #app-screen quản lý chính
  if (!document.getElementById('app-screen')) {
    if (document.getElementById('about-doan-cadres-host') || document.getElementById('about-hoi-cadres-host')) {
      const syncAboutBoards = async () => {
        const aboutCadresSection = document.getElementById('about-cadres-section');
        const doanHost = document.getElementById('about-doan-cadres-host');
        const hoiHost = document.getElementById('about-hoi-cadres-host');
        let adminSess = getUnifiedSession();
        if (window.KP9_SERVER_MODE && window.KP9_API?.getSession) {
          const srv = await window.KP9_API.getSession();
          if (srv?.authenticated && srv.user?.portalRole === 'ADMIN') {
            adminSess = srv.user;
            await loadServerPortalDataAfterAuth('ADMIN');
          } else {
            adminSess = null;
          }
        }
        const isAdminLoggedIn = Boolean(
          adminSess &&
          adminSess.portalRole !== 'USER' &&
          (adminSess.scopeId === KP9_CONFIG.scopeId || adminSess.isWardAdmin)
        );
        if (!isAdminLoggedIn) {
          if (aboutCadresSection) aboutCadresSection.style.display = 'none';
          if (doanHost) doanHost.innerHTML = '';
          if (hoiHost) hoiHost.innerHTML = '';
          return;
        }
        if (aboutCadresSection) aboutCadresSection.style.display = '';
        if (!window.KP9_SERVER_MODE) {
          loadDataFromStorage();
          if (doanMembers.length === 0 && hoiMembers.length === 0) {
            const pubSaved = readJsonLocalStorageSafe(PUBLIC_CADRES_STORAGE_KEY, null);
            if (pubSaved && typeof pubSaved === 'object') {
              if (Array.isArray(pubSaved.doan)) doanMembers = pubSaved.doan;
              if (Array.isArray(pubSaved.hoi)) hoiMembers = pubSaved.hoi;
            }
          }
        }
        renderDoanCadresBoard('about-doan-cadres-host', { readOnly: true, includeMembers: true, hidePhone: true });
        renderHoiCadresBoard('about-hoi-cadres-host', { readOnly: true, includeMembers: true, hidePhone: true });
        await restorePersistedMemberAvatars();
      };
      await syncAboutBoards();
      window.addEventListener('storage', (e) => {
        if (!e.key || e.key === 'QLDV_DOAN_MEMBERS_V4' || e.key === 'QLDV_HOI_MEMBERS_V4' || e.key === DOAN_CADRES_TERM_STORAGE_KEY || e.key === UNIFIED_SESSION_KEY) {
          syncAboutBoards();
        }
      });
    }
    return;
  }

  initKpSongsRealtimeSync();
  loadDataFromStorage();
  initCalendarSelects();
  initActivityCalendarControls();
  purgeLegacyActivityAlbumsData();
  initCadresModalControls();
  initGreenSocialModals();
  initUserAccountsModals();
  initIdleSessionWatcher();
  initHcm168Datalist();

  if (window.KP9_SERVER_MODE && window.KP9_API?.getSession) {
    const expectedRole = isUserPortalMode() ? 'USER' : 'ADMIN';
    if (isUserPortalMode()) {
      try {
        localStorage.removeItem('QLDV_DOAN_MEMBERS_V4');
        localStorage.removeItem('QLDV_HOI_MEMBERS_V4');
        localStorage.removeItem(USER_ACCOUNTS_STORAGE_KEY);
      } catch (e) {}
    }
    const srv = await window.KP9_API.getSession();
    if (srv?.authenticated && srv.user && srv.user.portalRole === expectedRole) {
      setUnifiedSession({
        scopeId: KP9_CONFIG.scopeId,
        username: srv.user.username,
        fullName: srv.user.fullName || '',
        roleSummary: srv.user.roleSummary || '',
        scopeLabel: KP9_CONFIG.scopeLabel,
        portalRole: expectedRole,
        accountId: srv.user.accountId || ''
      }, false);
      await loadServerPortalDataAfterAuth(expectedRole);
    } else {
      clearUnifiedSession();
      clearSensitiveMemoryOnLock();
    }
  }

  if (!window.KP9_SERVER_MODE && isUserPortalMode() && window.location?.protocol !== 'file:' && typeof loadPublicDataJsonIfStatic === 'function') {
    await loadPublicDataJsonIfStatic();
  }

  if (!window.KP9_SERVER_MODE && getUnifiedSession()) {
    if (!isUserPortalMode() && window.KP9_VAULT?.restoreSessionKey) {
      const restored = await window.KP9_VAULT.restoreSessionKey();
      if (restored) {
        await loadSensitiveVaultFromStorage();
      }
    } else if (isUserPortalMode() && typeof restoreUserActiveProfileFromSession === 'function') {
      await restoreUserActiveProfileFromSession();
    }
  }

  checkExistingSession();
  applyInitialTabFromQuery();
  renderKpDocsView();
  renderMonthlyActivityCalendar();
  renderGreenSocialFeed();
  renderDoanCadresView();
  await restorePersistedMemberAvatars();
  await restorePersistedSongAudios();

  window.addEventListener('beforeunload', (e) => {
    if (
      window.KP9_SERVER_MODE &&
      (serverRosterSyncTimer || serverAccountsSyncTimer || serverCollectionSyncTimers.size > 0)
    ) {
      e.preventDefault();
      e.returnValue = '';
    }
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('.nav-dropdown')) {
      closeAllNavDropdowns();
    }
    if (!e.target.closest('.export-dropdown-wrap')) {
      document.querySelectorAll('.export-menu').forEach(el => el.classList.remove('open'));
    }
    const calPopup = document.getElementById('vn-calendar-popup');
    if (calPopup && calPopup.classList.contains('open')) {
      if (!e.target.closest('#vn-calendar-popup') && !e.target.closest('.date-picker-wrapper') && !e.target.classList.contains('date-input-trigger')) {
        closeVnCalendar();
      }
    }
    if (!e.target.closest('#calendar-context-menu')) {
      closeCalendarEventContextMenu();
    }
  });

  document.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && String(e.key || '').toLowerCase() === 's') {
      e.preventDefault();
      if (typeof showToast === 'function') {
        showToast('🔒 Không cho phép lưu nhanh trang web chứa dữ liệu nội bộ (Ctrl+S)!', 'warning');
      }
      return;
    }
    if (e.key === 'Escape') {
      const lightbox = document.getElementById('social-media-lightbox');
      if (lightbox && lightbox.style.display !== 'none') {
        closeSocialMediaLightbox();
        return;
      }
      closeAllNavDropdowns();
      closeCalendarEventContextMenu();
      closeActivityDetailModal();
      closeActivityEventModal();
      closeCadreModal();
      closeCadreTermModal();
      closeDocSandboxPreviewModal();
      closeSocialPostModal();
      closeSocialProfileModal();
      closeUserAccountModal();
      closeUserAccountRecoverModal();
      closeUserPersonalProfileModal();
      closeUserSelfSecurityModal();
      closeBackupRestoreModal();
    }
  });

  window.addEventListener('scroll', () => closeCalendarEventContextMenu(), true);
});

// ==========================================================================
// CHUẨN HÓA ĐƠN VỊ & ĐỌC/GHI DỮ LIỆU ĐOÀN VIÊN - HỘI VIÊN KHU PHỐ 9
// ==========================================================================
function getDefaultUnitConfig() {
  return {
    count: 2,
    unit1: {
      wardName: 'Phường Phú Thọ',
      chiDoan: KP9_CONFIG.doanName
    },
    unit2: {
      mode: 'ORG',
      tiers: [
        'Đoàn Trường Đại học Bách Khoa - ĐHQG TP.HCM',
        'Đoàn Khoa Khoa học và Kỹ thuật Máy tính',
        'Chi đoàn Lớp MT23KHM1'
      ]
    }
  };
}

function normalizeUnitConfig(rawCfg) {
  const fallback = getDefaultUnitConfig();
  if (!rawCfg) return fallback;

  const wardName = rawCfg.unit1?.wardName || 'Phường Phú Thọ';
  const chiDoan1 = rawCfg.unit1?.chiDoan || KP9_CONFIG.doanName;

  let mode = rawCfg.unit2?.mode || 'ORG';
  let tiers = Array.isArray(rawCfg.unit2?.tiers) ? rawCfg.unit2.tiers.filter(Boolean) : [];

  if (tiers.length === 0 && rawCfg.unit2) {
    if (rawCfg.unit2.schoolName) tiers.push(rawCfg.unit2.schoolName);
    if (rawCfg.unit2.facultyName) tiers.push(rawCfg.unit2.facultyName);
    if (rawCfg.unit2.subFaculty) tiers.push(rawCfg.unit2.subFaculty);
    if (rawCfg.unit2.chiDoan) tiers.push(rawCfg.unit2.chiDoan);
  }
  if (tiers.length < 2) tiers = [...fallback.unit2.tiers];
  if (tiers.length > MAX_UNIT2_TIERS) tiers = tiers.slice(0, MAX_UNIT2_TIERS);

  return {
    count: rawCfg.count === 1 ? 1 : 2,
    unit1: { wardName, chiDoan: chiDoan1 },
    unit2: { mode, tiers }
  };
}

function getDefaultHoiUnitConfig() {
  return {
    count: 1,
    unit1: {
      wardName: 'Phường Phú Thọ',
      chiDoan: KP9_CONFIG.hoiName
    },
    unit2: {
      mode: 'ORG',
      tiers: []
    }
  };
}

function normalizeHoiUnitConfig(rawCfg, fallbackWard = 'Phường Phú Thọ', fallbackChiHoi = KP9_CONFIG.hoiName) {
  if (!rawCfg || !rawCfg.unit1) {
    return {
      count: 1,
      unit1: { wardName: fallbackWard, chiDoan: fallbackChiHoi },
      unit2: { mode: 'ORG', tiers: [] }
    };
  }
  const wardName = rawCfg.unit1.wardName || fallbackWard;
  let chiDoan = rawCfg.unit1.chiDoan || rawCfg.unit1.chiHoi || fallbackChiHoi;
  if (!/^Chi hội/i.test(chiDoan)) {
    chiDoan = chiDoan.replace(/^Chi đoàn\s*/i, 'Chi hội ');
  }
  return {
    count: 1,
    unit1: { wardName, chiDoan },
    unit2: { mode: 'ORG', tiers: [] }
  };
}

function renderHoiUnitSummaryHtml(uCfg) {
  const cfg = normalizeHoiUnitConfig(uCfg);
  const u1 = cfg.unit1;
  return `
    <div class="unit-mini-tag hoi">
      <strong>Ủy ban Hội LHTN ${escapeHtml(u1.wardName)}:</strong> ${escapeHtml(u1.chiDoan)}
    </div>
  `;
}

function normalizePoliticalTheory(val) {
  const s = String(val || '').trim();
  if (s === '6 bài LLCT') return '4 bài LLCT';
  return POLITICAL_THEORY_LEVELS.includes(s) ? s : '';
}

let userAccountsMemoryCache = null;
let vaultPersistChain = Promise.resolve();
const PUBLIC_CADRES_STORAGE_KEY = 'KP9_PUBLIC_CADRES_V1';
const PUBLIC_DATA_LOCAL_TS_KEY = 'KP9_LOCAL_PUBLIC_UPDATED_AT';
let publicDoanCadresCache = [];
let publicHoiCadresCache = [];
let staticPublicDataLoaded = false;

function markLocalPublicDataUpdated() {
  if (typeof window === 'undefined' || isUserPortalMode()) return;
  try {
    localStorage.setItem(PUBLIC_DATA_LOCAL_TS_KEY, String(Date.now()));
  } catch (e) {}
}

function syncPublicCadresToLocalStorage() {
  if (typeof window === 'undefined' || window.KP9_SERVER_MODE || isUserPortalMode()) return;
  try {
    const pick = (m, defAv) => ({
      id: String(m.id || ''),
      personKey: String(m.personKey || ''),
      code: String(m.code || ''),
      name: String(m.name || ''),
      role: String(m.role || ''),
      activityStatus: String(m.activityStatus || 'Đang sinh hoạt'),
      avatar: String(m.avatar || '').startsWith(IDB_AVATAR_PREFIX)
        ? m.avatar
        : (sanitizeSafeUrl(m.avatar, true) || defAv)
    });
    const payload = {
      doan: (Array.isArray(doanMembers) ? doanMembers : []).map((m) => pick(m, 'assets/images/DoanVien.png')),
      hoi: (Array.isArray(hoiMembers) ? hoiMembers : []).map((m) => pick(m, 'assets/images/HoiVien.png'))
    };
    localStorage.setItem(PUBLIC_CADRES_STORAGE_KEY, JSON.stringify(payload));
    markLocalPublicDataUpdated();
  } catch (e) {}
}

function hydratePublicCadresFromLocalStorageIfNeeded() {
  if (!isUserPortalMode() || window.KP9_SERVER_MODE) return;
  if (publicDoanCadresCache.length > 0 || publicHoiCadresCache.length > 0) return;
  const saved = readJsonLocalStorageSafe(PUBLIC_CADRES_STORAGE_KEY, null);
  if (saved && typeof saved === 'object') {
    if (Array.isArray(saved.doan)) publicDoanCadresCache = saved.doan;
    if (Array.isArray(saved.hoi)) publicHoiCadresCache = saved.hoi;
    if (publicDoanCadresCache.length > 0 || publicHoiCadresCache.length > 0) {
      staticPublicDataLoaded = true;
    }
  }
}
const pendingServerRawPasswords = new Map();
let serverRosterSyncTimer = null;
let serverAccountsSyncTimer = null;
const serverCollectionSyncTimers = new Map();

function applyServerCollectionsToClient(collections) {
  if (!collections || typeof collections !== 'object') return;
  try {
    if (Array.isArray(collections.wardDocs)) {
      localStorage.setItem(WARD_DOCS_STORAGE_KEY, JSON.stringify(collections.wardDocs));
    }
    if (Array.isArray(collections.calendarEvents)) {
      localStorage.setItem(CALENDAR_EVENTS_STORAGE_KEY, JSON.stringify(collections.calendarEvents));
    }
    if (Array.isArray(collections.songs)) {
      localStorage.setItem(KP_SONGS_STORAGE_KEY, JSON.stringify(collections.songs));
      loadSongsFromStorage();
    }
    if (collections.cadreTerm && typeof collections.cadreTerm === 'object') {
      localStorage.setItem(DOAN_CADRES_TERM_STORAGE_KEY, JSON.stringify(collections.cadreTerm));
    }
    if (Array.isArray(collections.socialPosts)) {
      localStorage.setItem(GREEN_SOCIAL_POSTS_KEY, JSON.stringify(collections.socialPosts));
    }
    if (collections.socialProfile && typeof collections.socialProfile === 'object') {
      localStorage.setItem(GREEN_SOCIAL_PROFILE_KEY, JSON.stringify(collections.socialProfile));
    }
    if (collections.exportHeaderDoan && typeof getExportHeaderStorageKey === 'function') {
      localStorage.setItem(getExportHeaderStorageKey('doan'), JSON.stringify(collections.exportHeaderDoan));
    }
    if (collections.exportHeaderHoi && typeof getExportHeaderStorageKey === 'function') {
      localStorage.setItem(getExportHeaderStorageKey('hoi'), JSON.stringify(collections.exportHeaderHoi));
    }
  } catch (e) {}
}

async function loadServerPortalDataAfterAuth(roleLabel) {
  if (!window.KP9_SERVER_MODE || !window.KP9_API) return false;
  if (roleLabel === 'ADMIN') {
    const boot = await window.KP9_API.getAdminBootstrap();
    if (!boot || !boot.ok) return false;
    doanMembers = Array.isArray(boot.doanMembers) ? boot.doanMembers.map(normalizeLoadedDoanMember) : [];
    hoiMembers = Array.isArray(boot.hoiMembers) ? boot.hoiMembers.map(normalizeLoadedHoiMember) : [];
    userAccountsMemoryCache = Array.isArray(boot.userAccounts)
      ? boot.userAccounts.map(normalizeUserAccountRecord).filter(Boolean)
      : [];
    applyServerCollectionsToClient(boot.collections);
    await restorePersistedMemberAvatars();
    await restorePersistedSongAudios();
    return true;
  }

  const [profRes, pubRes] = await Promise.all([
    window.KP9_API.getMyProfile(),
    window.KP9_API.getMyPublicData()
  ]);
  if (profRes && profRes.ok) {
    userAccountsMemoryCache = profRes.account ? [normalizeUserAccountRecord(profRes.account)].filter(Boolean) : [];
    doanMembers = profRes.doanMember ? [normalizeLoadedDoanMember(profRes.doanMember)] : [];
    hoiMembers = profRes.hoiMember ? [normalizeLoadedHoiMember(profRes.hoiMember)] : [];
  } else {
    userAccountsMemoryCache = [];
    doanMembers = [];
    hoiMembers = [];
  }
  if (pubRes && pubRes.ok) {
    publicDoanCadresCache = Array.isArray(pubRes.publicDoanCadres) ? pubRes.publicDoanCadres : [];
    publicHoiCadresCache = Array.isArray(pubRes.publicHoiCadres) ? pubRes.publicHoiCadres : [];
    applyServerCollectionsToClient(pubRes.collections);
  }
  await restorePersistedMemberAvatars();
  await restorePersistedSongAudios();
  return true;
}

function handleServerWriteResult(res, contextLabel = 'dữ liệu') {
  if (res && res.ok) return true;
  if (res && res.status === 401) {
    showToast('⚠️ Phiên làm việc trên máy chủ đã hết hạn. Vui lòng đăng nhập lại để lưu thay đổi!', 'danger');
    clearUnifiedSession();
    const appEl = document.getElementById('app-screen');
    const loginEl = document.getElementById('login-screen');
    if (appEl) appEl.style.display = 'none';
    if (loginEl) loginEl.style.display = 'flex';
    return false;
  }
  showToast(res?.error || `Không thể đồng bộ ${contextLabel} lên máy chủ!`, 'danger');
  return false;
}

function scheduleServerRosterSync() {
  if (!window.KP9_SERVER_MODE || isUserPortalMode() || !window.KP9_API?.saveAdminRoster) return;
  if (serverRosterSyncTimer) clearTimeout(serverRosterSyncTimer);
  const doanSnapshot = JSON.parse(JSON.stringify(doanMembers));
  const hoiSnapshot = JSON.parse(JSON.stringify(hoiMembers));
  serverRosterSyncTimer = setTimeout(async () => {
    serverRosterSyncTimer = null;
    const res = await window.KP9_API.saveAdminRoster(doanSnapshot, hoiSnapshot);
    handleServerWriteResult(res, 'danh sách Đoàn viên – Hội viên');
  }, 40);
}

function scheduleServerAccountsSync() {
  if (!window.KP9_SERVER_MODE || isUserPortalMode() || !window.KP9_API?.syncAdminUserAccounts) return;
  if (serverAccountsSyncTimer) clearTimeout(serverAccountsSyncTimer);
  serverAccountsSyncTimer = setTimeout(async () => {
    serverAccountsSyncTimer = null;
    const list = Array.isArray(userAccountsMemoryCache) ? userAccountsMemoryCache : [];
    const payload = list.map((acc) => ({
      ...acc,
      newRawPassword: pendingServerRawPasswords.get(acc.id) || ''
    }));
    const res = await window.KP9_API.syncAdminUserAccounts(payload);
    if (!handleServerWriteResult(res, 'tài khoản USER')) return;
    pendingServerRawPasswords.clear();
    if (Array.isArray(res.accounts)) {
      userAccountsMemoryCache = res.accounts.map(normalizeUserAccountRecord).filter(Boolean);
    }
    if (Array.isArray(res.issuedCredentials)) {
      res.issuedCredentials.forEach((item) => {
        if (item?.id && item?.password) {
          oneTimeVisibleUserPasswords.set(item.id, item.password);
        }
      });
    }
    renderUserAccountsView();
  }, 40);
}

function scheduleServerCollectionSync(key, value) {
  if (!window.KP9_SERVER_MODE || !window.KP9_API) return;
  if (serverCollectionSyncTimers.has(key)) {
    clearTimeout(serverCollectionSyncTimers.get(key));
  }
  const snapshot = value === undefined ? null : JSON.parse(JSON.stringify(value));
  const timer = setTimeout(async () => {
    serverCollectionSyncTimers.delete(key);
    let res = null;
    if (isUserPortalMode() && key === 'social_posts') {
      res = await window.KP9_API.saveSocialPostsAsUser(snapshot);
    } else if (!isUserPortalMode()) {
      res = await window.KP9_API.saveAdminCollection(key, snapshot);
    }
    if (res) handleServerWriteResult(res, `mục ${key}`);
  }, 40);
  serverCollectionSyncTimers.set(key, timer);
}

function isSensitiveStorageLocked() {
  if (typeof window === 'undefined' || !window.KP9_VAULT) return false;
  if (window.KP9_SERVER_MODE) return false;
  const sensitiveKeys = ['QLDV_DOAN_MEMBERS_V4', 'QLDV_HOI_MEMBERS_V4', USER_ACCOUNTS_STORAGE_KEY];
  return sensitiveKeys.some((k) => {
    try {
      return window.KP9_VAULT.isEncryptedPayload(localStorage.getItem(k));
    } catch (e) {
      return false;
    }
  });
}

function clearSensitiveMemoryOnLock() {
  try {
    sessionStorage.removeItem('KP9_USER_ACTIVE_PROFILE_SS');
  } catch (e) {}
  if (typeof window !== 'undefined' && window.KP9_VAULT) {
    window.KP9_VAULT.lock();
  }
  doanMembers = [];
  hoiMembers = [];
  userAccountsMemoryCache = null;
  publicDoanCadresCache = [];
  publicHoiCadresCache = [];
  pendingServerRawPasswords.clear();
  if (typeof avatarObjectUrlCache !== 'undefined' && avatarObjectUrlCache instanceof Map) {
    avatarObjectUrlCache.forEach((url) => {
      try { URL.revokeObjectURL(url); } catch (e) {}
    });
    avatarObjectUrlCache.clear();
  }
  if (typeof oneTimeVisibleUserPasswords !== 'undefined' && oneTimeVisibleUserPasswords instanceof Map) {
    oneTimeVisibleUserPasswords.clear();
  }
}

function normalizeLoadedDoanMember(m) {
  return {
    ...m,
    personKey: m.personKey || `p-${m.cccd || m.id}`,
    cardNumber: m.cardNumber ? String(m.cardNumber).trim() : '',
    activityStatus: m.activityStatus || 'Đang sinh hoạt',
    isHoiMember: m.isHoiMember !== undefined ? Boolean(m.isHoiMember) : false,
    dataConsent: Boolean(m.dataConsent),
    dataConsentAt: m.dataConsentAt || '',
    phone: m.phone !== undefined ? m.phone : '',
    doanJoinDate: m.doanJoinDate || '',
    avatar: sanitizeSafeUrl(m.avatar, true) || (String(m.avatar || '').startsWith(IDB_AVATAR_PREFIX) ? m.avatar : 'assets/images/DoanVien.png'),
    birthPlace: m.birthPlace || m.hometown || '',
    education: m.education !== undefined ? String(m.education) : '',
    politicalTheory: normalizePoliticalTheory(m.politicalTheory),
    occupation: m.occupation !== undefined ? String(m.occupation) : '',
    unitConfig: normalizeUnitConfig(m.unitConfig)
  };
}

function normalizeLoadedHoiMember(m) {
  return {
    ...m,
    personKey: m.personKey || `p-${m.cccd || m.id}`,
    cardNumber: m.cardNumber ? String(m.cardNumber).trim() : '',
    activityStatus: m.activityStatus || 'Đang sinh hoạt',
    dataConsent: Boolean(m.dataConsent),
    dataConsentAt: m.dataConsentAt || '',
    phone: m.phone !== undefined ? m.phone : '',
    avatar: sanitizeSafeUrl(m.avatar, true) || (String(m.avatar || '').startsWith(IDB_AVATAR_PREFIX) ? m.avatar : 'assets/images/HoiVien.png'),
    birthPlace: m.birthPlace || m.hometown || '',
    education: m.education !== undefined ? String(m.education) : '',
    politicalTheory: normalizePoliticalTheory(m.politicalTheory),
    occupation: m.occupation !== undefined ? String(m.occupation) : '',
    role: m.role === 'Ủy viên Chi Hội' ? 'Ủy viên Ban điều hành' : m.role,
    unitConfig: normalizeHoiUnitConfig(m.unitConfig)
  };
}

function enqueueVaultPersist() {
  if (typeof window === 'undefined' || window.KP9_SERVER_MODE || !window.KP9_VAULT || !window.KP9_VAULT.isUnlocked()) {
    return vaultPersistChain;
  }
  const doanSnapshot = JSON.parse(JSON.stringify(doanMembers));
  const hoiSnapshot = JSON.parse(JSON.stringify(hoiMembers));
  const accountsSnapshot = Array.isArray(userAccountsMemoryCache)
    ? JSON.parse(JSON.stringify(userAccountsMemoryCache))
    : null;

  vaultPersistChain = vaultPersistChain.then(async () => {
    if (!window.KP9_VAULT.isUnlocked()) return;
    const encDoan = await window.KP9_VAULT.encryptJson(doanSnapshot);
    const encHoi = await window.KP9_VAULT.encryptJson(hoiSnapshot);
    if (encDoan) localStorage.setItem('QLDV_DOAN_MEMBERS_V4', encDoan);
    if (encHoi) localStorage.setItem('QLDV_HOI_MEMBERS_V4', encHoi);
    if (accountsSnapshot !== null) {
      const encAcc = await window.KP9_VAULT.encryptJson(accountsSnapshot);
      if (encAcc) localStorage.setItem(USER_ACCOUNTS_STORAGE_KEY, encAcc);
    }
  }).catch((err) => {
    console.warn('Lỗi mã hóa kho lưu trữ nội bộ:', err);
  });
  return vaultPersistChain;
}

async function loadSensitiveVaultFromStorage() {
  if (typeof window === 'undefined' || window.KP9_SERVER_MODE || !window.KP9_VAULT || !window.KP9_VAULT.isUnlocked()) {
    return false;
  }
  let shouldMigrateEncryption = false;

  const rawDoan = localStorage.getItem('QLDV_DOAN_MEMBERS_V4')
    || localStorage.getItem('PX_PHUTHO_KP_9_DOAN_V1')
    || localStorage.getItem('QLDV_DOAN_MEMBERS_V3');
  const rawHoi = localStorage.getItem('QLDV_HOI_MEMBERS_V4')
    || localStorage.getItem('PX_PHUTHO_KP_9_HOI_V1')
    || localStorage.getItem('QLDV_HOI_MEMBERS_V3');
  const rawAcc = localStorage.getItem(USER_ACCOUNTS_STORAGE_KEY);

  const doanRes = await window.KP9_VAULT.tryDecryptStorageValue(rawDoan);
  if (doanRes.ok && Array.isArray(doanRes.data)) {
    doanMembers = doanRes.data.map(normalizeLoadedDoanMember);
    if (doanRes.wasPlaintext) shouldMigrateEncryption = true;
  } else if (doanRes.empty) {
    doanMembers = JSON.parse(JSON.stringify(INITIAL_DOAN_MEMBERS));
    shouldMigrateEncryption = true;
  }

  const hoiRes = await window.KP9_VAULT.tryDecryptStorageValue(rawHoi);
  if (hoiRes.ok && Array.isArray(hoiRes.data)) {
    hoiMembers = hoiRes.data.map(normalizeLoadedHoiMember);
    if (hoiRes.wasPlaintext) shouldMigrateEncryption = true;
  } else if (hoiRes.empty) {
    hoiMembers = JSON.parse(JSON.stringify(INITIAL_HOI_MEMBERS));
    shouldMigrateEncryption = true;
  }

  const accRes = await window.KP9_VAULT.tryDecryptStorageValue(rawAcc);
  if (accRes.ok && Array.isArray(accRes.data)) {
    const hadPlain = accRes.data.some((a) => a && (a.password || a.defaultPassword));
    userAccountsMemoryCache = accRes.data.map(normalizeUserAccountRecord).filter(Boolean);
    if (accRes.wasPlaintext || hadPlain) shouldMigrateEncryption = true;
  } else if (accRes.empty) {
    const testAcc = createDefaultSystemTestUserAccount();
    userAccountsMemoryCache = [testAcc];
    oneTimeVisibleUserPasswords.set(testAcc.id, 'Kp9@2026');
    shouldMigrateEncryption = true;
  }

  syncAllDoanIntoHoi();
  autoSyncMemberCodes('doan');
  autoSyncMemberCodes('hoi');
  if (!isUserPortalMode()) {
    if (mergeUserAuthIndexIntoAdminAccounts({ persist: false })) {
      shouldMigrateEncryption = true;
    }
    syncMemberUserAccountsWithRoster({ silent: true });
    if (Array.isArray(userAccountsMemoryCache)) {
      syncUserAuthIndexToLocalStorage(userAccountsMemoryCache);
      await syncKnownDefaultUserSelfProfiles();
    }
  }
  await restorePersistedMemberAvatars();
  if (shouldMigrateEncryption || window.KP9_VAULT.isUnlocked()) {
    await enqueueVaultPersist();
  }
  syncPublicCadresToLocalStorage();
  return true;
}

function loadDataFromStorage() {
  if (typeof window !== 'undefined' && window.KP9_SERVER_MODE) {
    loadSongsFromStorage();
    return;
  }

  hydratePublicCadresFromLocalStorageIfNeeded();

  try {
    const savedDoan = localStorage.getItem('QLDV_DOAN_MEMBERS_V4')
      || localStorage.getItem('PX_PHUTHO_KP_9_DOAN_V1')
      || localStorage.getItem('QLDV_DOAN_MEMBERS_V3');
    const savedHoi = localStorage.getItem('QLDV_HOI_MEMBERS_V4')
      || localStorage.getItem('PX_PHUTHO_KP_9_HOI_V1')
      || localStorage.getItem('QLDV_HOI_MEMBERS_V3');

    // Gỡ bỏ khóa nhân bản cũ khỏi localStorage sau khi đã đọc di trú
    try {
      localStorage.removeItem('PX_PHUTHO_KP_9_DOAN_V1');
      localStorage.removeItem('PX_PHUTHO_KP_9_HOI_V1');
    } catch (cleanErr) {}

    const doanEncrypted = window.KP9_VAULT?.isEncryptedPayload(savedDoan);
    const hoiEncrypted = window.KP9_VAULT?.isEncryptedPayload(savedHoi);

    if (doanEncrypted || hoiEncrypted) {
      if (!window.KP9_VAULT?.isUnlocked()) {
        doanMembers = [];
        hoiMembers = [];
        loadSongsFromStorage();
        return;
      }
    }

    doanMembers = (savedDoan && !doanEncrypted)
      ? JSON.parse(savedDoan).map(normalizeLoadedDoanMember)
      : JSON.parse(JSON.stringify(INITIAL_DOAN_MEMBERS));

    hoiMembers = (savedHoi && !hoiEncrypted)
      ? JSON.parse(savedHoi).map(normalizeLoadedHoiMember)
      : JSON.parse(JSON.stringify(INITIAL_HOI_MEMBERS));
  } catch (err) {
    doanMembers = JSON.parse(JSON.stringify(INITIAL_DOAN_MEMBERS));
    hoiMembers = JSON.parse(JSON.stringify(INITIAL_HOI_MEMBERS));
  }

  loadSongsFromStorage();
  syncAllDoanIntoHoi();
  autoSyncMemberCodes('doan');
  autoSyncMemberCodes('hoi');
  saveDataToStorage();
}

function saveDataToStorage() {
  if (typeof window !== 'undefined' && window.KP9_SERVER_MODE) {
    if (!isUserPortalMode() && typeof scheduleServerRosterSync === 'function') {
      scheduleServerRosterSync();
    }
    return;
  }

  if (isSensitiveStorageLocked() && !window.KP9_VAULT?.isUnlocked()) {
    return;
  }

  if (!isUserPortalMode()) {
    syncMemberUserAccountsWithRoster({ silent: true });
    syncPublicCadresToLocalStorage();
  }

  if (window.KP9_VAULT && window.KP9_VAULT.isUnlocked()) {
    enqueueVaultPersist();
    return;
  }

  try {
    const doanJson = JSON.stringify(doanMembers);
    const hoiJson = JSON.stringify(hoiMembers);
    localStorage.setItem('QLDV_DOAN_MEMBERS_V4', doanJson);
    localStorage.setItem('QLDV_HOI_MEMBERS_V4', hoiJson);
  } catch (err) {
    console.warn('Không thể lưu vào localStorage:', err);
    showToast('Cảnh báo: Bộ nhớ localStorage gần đầy! Hãy dùng Sao lưu JSON hoặc kiểm tra lại.', 'warning');
  }
}

function initHcm168Datalist() {
  const dl = document.getElementById('hcm-168-doan-datalist');
  if (!dl) return;
  dl.innerHTML = HCM_168_UNITS.map(u => `<option value="Đoàn ${escapeHtml(u.name)}"></option>`).join('');
}

// ==========================================================================
// ĐỒNG BỘ HAI CHIỀU ĐOÀN VIÊN <-> HỘI VIÊN (TRÁNH TRÙNG LẶP KHI THÊM & SỬA)
// ==========================================================================
function syncAllDoanIntoHoi() {
  doanMembers.forEach(dv => {
    if (!dv.personKey) dv.personKey = `p-${dv.cccd || dv.id}`;
    if (dv.isHoiMember !== true) return;

    const existingHoi = hoiMembers.find(
      hv => (hv.personKey && hv.personKey === dv.personKey) || (hv.cccd && hv.cccd === dv.cccd)
    );

    const dvWard = dv.unitConfig?.unit1?.wardName || 'Phường Phú Thọ';
    const dvChiDoan = dv.unitConfig?.unit1?.chiDoan || KP9_CONFIG.doanName;
    const hoiChiHoi = dvChiDoan.replace(/^Chi đoàn\s*/i, 'Chi hội ');

    if (existingHoi) {
      existingHoi.personKey = dv.personKey;
      existingHoi.cardNumber = dv.cardNumber || existingHoi.cardNumber || '';
      existingHoi.activityStatus = dv.activityStatus || existingHoi.activityStatus || 'Đang sinh hoạt';
      existingHoi.name = dv.name;
      existingHoi.dob = dv.dob;
      existingHoi.birthPlace = dv.birthPlace || existingHoi.birthPlace || dv.hometown || '';
      existingHoi.hometown = dv.hometown;
      existingHoi.cccd = dv.cccd;
      if (dv.phone !== undefined) existingHoi.phone = dv.phone;
      if (dv.avatar) existingHoi.avatar = dv.avatar;
      if (dv.education !== undefined) existingHoi.education = dv.education;
      if (dv.politicalTheory !== undefined) existingHoi.politicalTheory = normalizePoliticalTheory(dv.politicalTheory);
      if (dv.occupation !== undefined) existingHoi.occupation = dv.occupation;
      if (!existingHoi.unitConfig || !existingHoi.unitConfig.unit1) {
        existingHoi.unitConfig = {
          count: 1,
          unit1: { wardName: dvWard, chiDoan: hoiChiHoi },
          unit2: { mode: 'ORG', tiers: [] }
        };
      }
    } else {
      hoiMembers.push({
        id: `hv-sync-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
        personKey: dv.personKey,
        cardNumber: dv.cardNumber || '',
        activityStatus: dv.activityStatus || 'Đang sinh hoạt',
        dataConsent: Boolean(dv.dataConsent),
        dataConsentAt: dv.dataConsentAt || '',
        code: '',
        name: dv.name,
        dob: dv.dob,
        birthPlace: dv.birthPlace || dv.hometown || '',
        hometown: dv.hometown,
        education: dv.education || '',
        politicalTheory: normalizePoliticalTheory(dv.politicalTheory),
        occupation: dv.occupation || '',
        cccd: dv.cccd,
        phone: dv.phone || '',
        avatar: dv.avatar || 'assets/images/DoanVien.png',
        role: 'Hội viên',
        unitConfig: {
          count: 1,
          unit1: { wardName: dvWard, chiDoan: hoiChiHoi },
          unit2: { mode: 'ORG', tiers: [] }
        }
      });
    }
  });

  const seenKeys = new Set();
  const seenCccds = new Set();
  hoiMembers = hoiMembers.filter(hv => {
    const pKey = hv.personKey || '';
    const cccd = (hv.cccd || '').trim();
    if ((pKey && seenKeys.has(pKey)) || (cccd && seenCccds.has(cccd))) {
      return false;
    }
    if (pKey) seenKeys.add(pKey);
    if (cccd) seenCccds.add(cccd);
    return true;
  });

  autoSyncMemberCodes('doan');
  autoSyncMemberCodes('hoi');
}

function syncEditedHoiBackToDoan(hoiMember, oldCccd = '') {
  const linkedDoan = doanMembers.find(
    dv =>
      (hoiMember.personKey && dv.personKey === hoiMember.personKey) ||
      (oldCccd && dv.cccd === oldCccd) ||
      (hoiMember.cccd && dv.cccd === hoiMember.cccd)
  );
  if (linkedDoan) {
    linkedDoan.personKey = hoiMember.personKey;
    linkedDoan.name = hoiMember.name;
    linkedDoan.dob = hoiMember.dob;
    linkedDoan.birthPlace = hoiMember.birthPlace || linkedDoan.birthPlace || hoiMember.hometown || '';
    linkedDoan.hometown = hoiMember.hometown;
    linkedDoan.cccd = hoiMember.cccd;
    if (hoiMember.phone !== undefined) linkedDoan.phone = hoiMember.phone;
    if (hoiMember.avatar) linkedDoan.avatar = hoiMember.avatar;
    if (hoiMember.education !== undefined) linkedDoan.education = hoiMember.education;
    if (hoiMember.politicalTheory !== undefined) linkedDoan.politicalTheory = normalizePoliticalTheory(hoiMember.politicalTheory);
    if (hoiMember.occupation !== undefined) linkedDoan.occupation = hoiMember.occupation;
    if (hoiMember.unitConfig?.unit1 && linkedDoan.unitConfig?.unit1) {
      linkedDoan.unitConfig.unit1.wardName = hoiMember.unitConfig.unit1.wardName;
      const doanChiDoan = (hoiMember.unitConfig.unit1.chiDoan || '').replace(/^Chi hội\s*/i, 'Chi đoàn ');
      if (doanChiDoan) linkedDoan.unitConfig.unit1.chiDoan = doanChiDoan;
    }
  }
}

function getLinkedDoanCodeForHoi(hoiMember) {
  const linked = doanMembers.find(
    dv => (hoiMember.personKey && dv.personKey === hoiMember.personKey) || (hoiMember.cccd && dv.cccd === hoiMember.cccd)
  );
  return linked ? linked.code : null;
}

// ==========================================================================
// TỰ ĐỘNG ĐÔN MÃ ĐV & HV LIÊN TỤC
// ==========================================================================
function formatSequentialCode(type, indexOneBased) {
  const prefix = type === 'doan' ? 'ĐV' : 'HV';
  return `${prefix}${String(indexOneBased).padStart(4, '0')}`;
}

function autoSyncMemberCodes(type) {
  const list = type === 'doan' ? doanMembers : hoiMembers;
  list.forEach((item, idx) => {
    item.code = formatSequentialCode(type, idx + 1);
  });
}

function getNextMemberCode(type) {
  const list = type === 'doan' ? doanMembers : hoiMembers;
  return formatSequentialCode(type, list.length + 1);
}

// ==========================================================================
// QUẢN LÝ TÀI KHOẢN & ĐĂNG NHẬP CHI ĐOÀN KHU PHỐ 9
// ==========================================================================
const AUTH_CREDS_STORAGE_KEY = 'CAP_PHUONGXA_UNIT_CREDS_V2';
const UNIFIED_SESSION_KEY = 'CAP_PHUONGXA_ACTIVE_SESSION_V2';
const USER_SESSION_KEY = 'CAP_PHUONGXA_USER_SESSION_V1';
const AUTH_PASSWORD_SALT = 'KP9_PHUTHO_AUTH_SALT_V2::';
const ADMIN_LOGIN_GUARD_KEY = 'KP9_ADMIN_LOGIN_GUARD_V1';
const USER_LOGIN_GUARD_KEY = 'KP9_USER_LOGIN_GUARD_V1';
const SECURITY_AUDIT_LOG_KEY = 'QLDV_SECURITY_AUDIT_LOG_V1';
const ADMIN_IDLE_TIMEOUT_MS = 30 * 60 * 1000;

const USER_AUTH_CONFIG = {
  username: 'doanvien@kp9',
  passwordHash: 'ec26abd532ac2e6e2a1ae8071732ee406e735edf3cebc77691cdcbc902cdee3b',
  scopeId: 'kp-9',
  scopeLabel: 'Đoàn viên – Hội viên Khu phố 9 — Phường Phú Thọ'
};

function isUserPortalMode() {
  return document.body?.dataset?.portalMode === 'user';
}

function getActiveSessionStorageKey() {
  return isUserPortalMode() ? USER_SESSION_KEY : UNIFIED_SESSION_KEY;
}

function getActiveLoginGuardKey() {
  return isUserPortalMode() ? USER_LOGIN_GUARD_KEY : ADMIN_LOGIN_GUARD_KEY;
}

function sha256HexSync(message) {
  const bytes = new TextEncoder().encode(String(message || ''));
  const K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ];
  let H0 = 0x6a09e667, H1 = 0xbb67ae85, H2 = 0x3c6ef372, H3 = 0xa54ff53a;
  let H4 = 0x510e527f, H5 = 0x9b05688c, H6 = 0x1f83d9ab, H7 = 0x5be0cd19;

  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(paddedLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(paddedLen - 4, bitLen >>> 0, false);

  const w = new Int32Array(64);
  const rotr = (n, x) => (x >>> n) | (x << (32 - n));

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i++) {
      w[i] = view.getInt32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i++) {
      const s0 = rotr(7, w[i - 15]) ^ rotr(18, w[i - 15]) ^ (w[i - 15] >>> 3);
      const s1 = rotr(17, w[i - 2]) ^ rotr(19, w[i - 2]) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) | 0;
    }

    let a = H0, b = H1, c = H2, d = H3, e = H4, f = H5, g = H6, h = H7;
    for (let i = 0; i < 64; i++) {
      const S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
      const ch = (e & f) ^ ((~e) & g);
      const temp1 = (h + S1 + ch + K[i] + w[i]) | 0;
      const S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) | 0;

      h = g; g = f; f = e; e = (d + temp1) | 0;
      d = c; c = b; b = a; a = (temp1 + temp2) | 0;
    }
    H0 = (H0 + a) | 0; H1 = (H1 + b) | 0; H2 = (H2 + c) | 0; H3 = (H3 + d) | 0;
    H4 = (H4 + e) | 0; H5 = (H5 + f) | 0; H6 = (H6 + g) | 0; H7 = (H7 + h) | 0;
  }

  return [H0, H1, H2, H3, H4, H5, H6, H7]
    .map(v => (v >>> 0).toString(16).padStart(8, '0'))
    .join('');
}

function hashAuthPassword(rawPw) {
  return sha256HexSync(AUTH_PASSWORD_SALT + String(rawPw || ''));
}

function appendSecurityAuditLog(action, detail = '') {
  try {
    const existing = readJsonLocalStorageSafe(SECURITY_AUDIT_LOG_KEY, []);
    const list = Array.isArray(existing) ? existing : [];
    list.unshift({
      at: new Date().toISOString(),
      scope: 'ADMIN',
      action: String(action || ''),
      detail: String(detail || '')
    });
    localStorage.setItem(SECURITY_AUDIT_LOG_KEY, JSON.stringify(list.slice(0, 100)));
  } catch (e) {}
}

function getLoginGuardState(guardKey = ADMIN_LOGIN_GUARD_KEY) {
  const raw = readJsonLocalStorageSafe(guardKey, null);
  return (raw && typeof raw === 'object')
    ? { attempts: Number(raw.attempts) || 0, lockCount: Number(raw.lockCount) || 0, lockedUntil: Number(raw.lockedUntil) || 0 }
    : { attempts: 0, lockCount: 0, lockedUntil: 0 };
}

function getLoginLockRemainingSec(guardKey = ADMIN_LOGIN_GUARD_KEY) {
  const st = getLoginGuardState(guardKey);
  if (!st.lockedUntil || st.lockedUntil <= Date.now()) return 0;
  return Math.ceil((st.lockedUntil - Date.now()) / 1000);
}

function recordLoginFailure(guardKey = ADMIN_LOGIN_GUARD_KEY) {
  const st = getLoginGuardState(guardKey);
  const attempts = st.attempts + 1;
  let lockCount = st.lockCount;
  let lockedUntil = st.lockedUntil;
  if (attempts >= 5) {
    lockCount += 1;
    const lockSec = Math.min(300, 60 * Math.pow(2, lockCount - 1));
    lockedUntil = Date.now() + lockSec * 1000;
    try {
      localStorage.setItem(guardKey, JSON.stringify({ attempts: 0, lockCount, lockedUntil }));
    } catch (e) {}
    return { locked: true, lockSec, remainingAttempts: 0 };
  }
  try {
    localStorage.setItem(guardKey, JSON.stringify({ attempts, lockCount, lockedUntil: 0 }));
  } catch (e) {}
  return { locked: false, lockSec: 0, remainingAttempts: 5 - attempts };
}

function resetLoginGuard(guardKey = ADMIN_LOGIN_GUARD_KEY) {
  try {
    localStorage.removeItem(guardKey);
  } catch (e) {}
}

let lastUserActivityTs = Date.now();
let idleWatcherStarted = false;

function initIdleSessionWatcher() {
  if (idleWatcherStarted) return;
  idleWatcherStarted = true;
  let lastBump = 0;
  const bump = () => {
    const now = Date.now();
    if (now - lastBump > 5000) {
      lastUserActivityTs = now;
      lastBump = now;
    }
  };
  ['click', 'keydown', 'mousemove', 'scroll', 'touchstart'].forEach(ev => {
    window.addEventListener(ev, bump, { passive: true });
  });
}

function getAuthCredsStore() {
  const raw = readJsonLocalStorageSafe(AUTH_CREDS_STORAGE_KEY, null);
  const store = (raw && typeof raw === 'object') ? raw : {};
  if (!store.units || typeof store.units !== 'object') {
    store.units = {};
  }
  return store;
}

function saveAuthCredsStore(store) {
  try {
    localStorage.setItem(AUTH_CREDS_STORAGE_KEY, JSON.stringify(store));
  } catch (e) {}
}

function getActiveAuthCredentials() {
  const store = getAuthCredsStore();
  const unitCred = store.units[KP9_CONFIG.scopeId];
  if (unitCred && (unitCred.username || unitCred.passwordHash || unitCred.password)) {
    let pwHash = unitCred.passwordHash || '';
    if (!pwHash && unitCred.password) {
      pwHash = hashAuthPassword(unitCred.password);
      store.units[KP9_CONFIG.scopeId] = {
        username: (unitCred.username || KP9_CONFIG.defaultUsername).trim(),
        passwordHash: pwHash,
        updatedAt: unitCred.updatedAt || Date.now()
      };
      saveAuthCredsStore(store);
    }
    return {
      username: (unitCred.username || KP9_CONFIG.defaultUsername).trim(),
      passwordHash: pwHash || KP9_CONFIG.defaultPasswordHash,
      isUnitCustom: true,
      scopeId: KP9_CONFIG.scopeId,
      scopeLabel: KP9_CONFIG.scopeLabel
    };
  }
  return {
    username: KP9_CONFIG.defaultUsername,
    passwordHash: KP9_CONFIG.defaultPasswordHash,
    isUnitCustom: false,
    scopeId: KP9_CONFIG.scopeId,
    scopeLabel: KP9_CONFIG.scopeLabel
  };
}

function verifyKp9Credentials(inputUsername, inputPassword) {
  const u = (inputUsername || '').trim();
  const p = inputPassword || '';
  if (!u || !p) return null;

  const inputHash = hashAuthPassword(p);
  if (isUserPortalMode()) {
    const accounts = ensureUserAccountsInitialized();
    const candidates = accounts.filter(
      (acc) => String(acc.username || '').trim().toLowerCase() === u.toLowerCase()
    );
    const activeMatch = candidates.find(
      (acc) => acc.status !== 'LOCKED' && acc.passwordHash && acc.passwordHash === inputHash
    );
    if (activeMatch) {
      return {
        username: activeMatch.username,
        fullName: activeMatch.fullName || '',
        roleSummary: activeMatch.roleSummary || '',
        scopeId: USER_AUTH_CONFIG.scopeId,
        scopeLabel: activeMatch.fullName
          ? `${activeMatch.fullName} — ${USER_AUTH_CONFIG.scopeLabel}`
          : USER_AUTH_CONFIG.scopeLabel,
        portalRole: 'USER',
        loginUsername: activeMatch.username,
        accountId: activeMatch.id
      };
    }
    const lockedMatch = candidates.find(
      (acc) => acc.status === 'LOCKED' && acc.passwordHash && acc.passwordHash === inputHash
    ) || (candidates.length === 1 && candidates[0].status === 'LOCKED' ? candidates[0] : null);
    if (lockedMatch) {
      return { lockedAccount: true, username: lockedMatch.username, fullName: lockedMatch.fullName };
    }
    return null;
  }

  const cred = getActiveAuthCredentials();
  if (u === cred.username && inputHash === cred.passwordHash) {
    return { ...cred, portalRole: 'ADMIN', loginUsername: u };
  }
  return null;
}

function getActiveRememberPrefillKey() {
  return isUserPortalMode() ? 'KP9_USER_REMEMBER_PREFILL_V1' : 'KP9_ADMIN_REMEMBER_PREFILL_V1';
}

function getRememberedLoginPrefill() {
  try {
    const raw = sessionStorage.getItem(getActiveRememberPrefillKey());
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

function setRememberedLoginPrefill(username, _passwordOrRemember, maybeRemember) {
  const remember = typeof maybeRemember === 'boolean' ? maybeRemember : Boolean(_passwordOrRemember);
  try {
    const key = getActiveRememberPrefillKey();
    if (remember && username) {
      sessionStorage.setItem(key, JSON.stringify({ username: String(username).trim() }));
    } else {
      sessionStorage.removeItem(key);
    }
  } catch (e) {}
}

function applyRememberedLoginPrefill() {
  const prefill = getRememberedLoginPrefill();
  const uEl = document.getElementById('login-username');
  const pwEl = document.getElementById('login-password');
  const remEl = document.getElementById('login-remember');
  if (pwEl) pwEl.value = '';
  if (prefill && prefill.username) {
    if (uEl) uEl.value = prefill.username;
    if (remEl) remEl.checked = true;
  } else {
    if (remEl) remEl.checked = false;
  }
}

function getUnifiedSession() {
  try {
    const key = getActiveSessionStorageKey();
    localStorage.removeItem(key);
    const raw = sessionStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

function setUnifiedSession(sessionObj, remember = false) {
  try {
    const key = getActiveSessionStorageKey();
    const payload = {
      ...(sessionObj && typeof sessionObj === 'object' ? sessionObj : {}),
      remember: Boolean(remember),
      loggedInAt: Date.now()
    };
    const str = JSON.stringify(payload);
    sessionStorage.setItem(key, str);
    localStorage.removeItem(key);
  } catch (e) {}
}

function clearUnifiedSession() {
  try {
    const key = getActiveSessionStorageKey();
    sessionStorage.removeItem(key);
    localStorage.removeItem(key);
    if (!isUserPortalMode()) {
      localStorage.removeItem('CAP_PHUONGXA_AUTH_USER');
    }
  } catch (e) {}
}

function refreshKp9LoginCredHint() {
  const userLabel = document.getElementById('current-user-label');
  if (isUserPortalMode()) {
    if (userLabel) {
      const sess = getUnifiedSession();
      userLabel.textContent = sess?.username || USER_AUTH_CONFIG.username;
    }
    return;
  }

  const cred = getActiveAuthCredentials();
  if (userLabel) {
    const sess = getUnifiedSession();
    userLabel.textContent = sess?.username || cred.username;
  }
  const credInfoEl = document.querySelector('#login-screen .default-cred-info');
  if (credInfoEl) {
    const pwHint = cred.isUnitCustom
      ? '<em>Mật khẩu đã thay đổi theo cấu hình ADMIN</em>'
      : 'Mật khẩu mặc định: <code>Kp9@123</code>';
    credInfoEl.innerHTML = `Tài khoản: <code>${escapeHtml(cred.username)}</code> • ${pwHint}`;
  }
}

function initAuthEvents() {
  const loginForm = document.getElementById('login-form');
  const btnTogglePw = document.getElementById('btn-toggle-pw');
  const btnAutoFill = document.getElementById('btn-auto-fill');
  const btnLogout = document.getElementById('btn-logout');

  refreshKp9LoginCredHint();

  if (btnAutoFill && !isUserPortalMode()) {
    btnAutoFill.addEventListener('click', () => {
      const cred = getActiveAuthCredentials();
      const userInput = document.getElementById('login-username');
      const pwInput = document.getElementById('login-password');
      if (userInput) userInput.value = cred.username || KP9_CONFIG.defaultUsername;
      if (pwInput) {
        pwInput.value = cred.isUnitCustom ? '' : 'Kp9@123';
      }
      if (cred.isUnitCustom) {
        showToast(`Đã điền tên đăng nhập ${cred.username}. Vui lòng nhập mật khẩu mới đã đổi!`, 'info');
        pwInput?.focus();
      } else {
        showToast('Đã điền nhanh tài khoản & mật khẩu ADMIN mặc định.', 'info');
      }
    });
  }

  if (btnTogglePw) {
    btnTogglePw.addEventListener('click', () => {
      const pwInput = document.getElementById('login-password');
      if (!pwInput) return;
      const isPw = pwInput.type === 'password';
      pwInput.type = isPw ? 'text' : 'password';
      btnTogglePw.textContent = isPw ? 'Ẩn' : 'Hiện';
    });
  }

  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const username = (document.getElementById('login-username')?.value || '').trim();
      const password = document.getElementById('login-password')?.value || '';
      const remember = Boolean(document.getElementById('login-remember')?.checked);
      const errEl = document.getElementById('login-error-msg');
      const guardKey = getActiveLoginGuardKey();
      const roleLabel = isUserPortalMode() ? 'USER' : 'ADMIN';

      const lockRem = getLoginLockRemainingSec(guardKey);
      if (lockRem > 0) {
        const lockMsg = `Tạm khóa đăng nhập ${roleLabel} do nhập sai nhiều lần. Vui lòng thử lại sau ${lockRem} giây.`;
        if (errEl) {
          errEl.textContent = lockMsg;
          errEl.style.display = 'block';
        }
        showToast(lockMsg, 'danger');
        return;
      }

      if (!username || !password) {
        if (errEl) {
          errEl.textContent = 'Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu!';
          errEl.style.display = 'block';
        }
        showToast('Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu!', 'danger');
        return;
      }

      const matched = (typeof window !== 'undefined' && window.KP9_SERVER_MODE && window.KP9_API?.login)
        ? await window.KP9_API.login(username, password, roleLabel)
        : verifyKp9Credentials(username, password);
      if (matched && matched.lockedAccount) {
        const lockedMsg = `Tài khoản "${matched.username}" hiện đang bị ADMIN tạm khóa. Vui lòng liên hệ Ban Chấp hành Chi đoàn!`;
        appendSecurityAuditLog('LOGIN_LOCKED_ATTEMPT', `USER thử đăng nhập tài khoản đang khóa: "${matched.username}"`);
        if (errEl) {
          errEl.textContent = lockedMsg;
          errEl.style.display = 'block';
        }
        showToast(lockedMsg, 'warning');
        return;
      }
      if (matched) {
        resetLoginGuard(guardKey);
        appendSecurityAuditLog('LOGIN_SUCCESS', `${roleLabel} đăng nhập: ${matched.loginUsername || matched.username}${remember ? ' (Ghi nhớ phiên)' : ''}`);
        if (errEl) errEl.style.display = 'none';
        const loginUserDisplay = matched.loginUsername || matched.username;
        setUnifiedSession({
          scopeId: KP9_CONFIG.scopeId,
          username: loginUserDisplay,
          fullName: matched.fullName || '',
          roleSummary: matched.roleSummary || '',
          scopeLabel: matched.scopeLabel || KP9_CONFIG.scopeLabel,
          portalRole: roleLabel,
          accountId: matched.accountId || ''
        }, remember);
        setRememberedLoginPrefill(loginUserDisplay, remember);

        if (window.KP9_SERVER_MODE && typeof loadServerPortalDataAfterAuth === 'function') {
          await loadServerPortalDataAfterAuth(roleLabel);
        } else if (!isUserPortalMode() && window.KP9_VAULT) {
          await window.KP9_VAULT.unlockWithPassword(password);
          await loadSensitiveVaultFromStorage();
        } else if (isUserPortalMode() && typeof loadEncryptedUserSelfProfileOnLogin === 'function') {
          await loadEncryptedUserSelfProfileOnLogin(matched.accountId, password);
        }

        const pwInput = document.getElementById('login-password');
        if (pwInput) pwInput.value = '';
        enterApplication(loginUserDisplay);
        showToast(`Đăng nhập thành công: ${matched.scopeLabel || KP9_CONFIG.scopeLabel}!`, 'success');
      } else {
        const failRes = recordLoginFailure(guardKey);
        appendSecurityAuditLog('LOGIN_FAIL', `Đăng nhập ${roleLabel} thất bại cho user "${username}"`);
        const errText = failRes.locked
          ? `Bạn đã nhập sai 5 lần. Hệ thống tạm khóa đăng nhập trong ${failRes.lockSec} giây!`
          : `Tên đăng nhập hoặc mật khẩu không chính xác! (Còn ${failRes.remainingAttempts} lần thử trước khi tạm khóa).`;
        if (errEl) {
          errEl.textContent = errText;
          errEl.style.display = 'block';
        }
        showToast(errText, 'danger');
      }
    });
  }

  if (btnLogout) {
    btnLogout.addEventListener('click', async () => {
      const sess = getUnifiedSession();
      const roleLabel = isUserPortalMode() ? 'USER' : 'ADMIN';
      appendSecurityAuditLog('LOGOUT', `${roleLabel} đăng xuất: ${sess?.username || ''}`);
      if (typeof window !== 'undefined' && window.KP9_SERVER_MODE && window.KP9_API?.logout) {
        try { await window.KP9_API.logout(); } catch (e) {}
      }
      clearUnifiedSession();
      clearSensitiveMemoryOnLock();
      const appEl = document.getElementById('app-screen');
      const loginEl = document.getElementById('login-screen');
      if (appEl) appEl.style.display = 'none';
      if (loginEl) loginEl.style.display = 'flex';

      applyRememberedLoginPrefill();
      refreshKp9LoginCredHint();
      showToast('Đã đăng xuất khỏi hệ thống.', 'warning');
    });
  }
}

function checkExistingSession() {
  if (!document.getElementById('app-screen')) return;
  const session = getUnifiedSession();
  const hasAccess = session && (session.scopeId === KP9_CONFIG.scopeId || session.isWardAdmin);
  if (hasAccess && !window.KP9_SERVER_MODE && !isUserPortalMode() && isSensitiveStorageLocked() && !window.KP9_VAULT?.isUnlocked()) {
    clearUnifiedSession();
    clearSensitiveMemoryOnLock();
    const loginEl = document.getElementById('login-screen');
    const appEl = document.getElementById('app-screen');
    if (loginEl) loginEl.style.display = 'flex';
    if (appEl) appEl.style.display = 'none';
    applyRememberedLoginPrefill();
    showToast('🔐 Hồ sơ nội bộ đang mã hóa AES-256-GCM. Vui lòng đăng nhập lại để mở khóa!', 'info');
    return;
  }
  if (hasAccess) {
    enterApplication(session.username);
  } else {
    const loginEl = document.getElementById('login-screen');
    const appEl = document.getElementById('app-screen');
    if (loginEl) loginEl.style.display = 'flex';
    if (appEl) appEl.style.display = 'none';
    applyRememberedLoginPrefill();
  }
}

function enterApplication(username) {
  lastUserActivityTs = Date.now();
  const loginEl = document.getElementById('login-screen');
  const appEl = document.getElementById('app-screen');
  const userLabel = document.getElementById('current-user-label');
  const sess = getUnifiedSession();
  if (loginEl) loginEl.style.display = 'none';
  if (appEl) appEl.style.display = 'flex';
  if (userLabel) {
    userLabel.textContent = (isUserPortalMode() && sess?.fullName)
      ? `${sess.fullName} (${username})`
      : username;
  }
  if (isUserPortalMode()) {
    switchMainTab('docs');
  }
  renderAllViews();
}

let isPeekingCurrentPassword = false;

function ensureAccountSecurityModal() {
  if (document.getElementById('account-security-modal')) return;

  const modalWrap = document.createElement('div');
  modalWrap.id = 'account-security-modal';
  modalWrap.className = 'modal-backdrop';
  modalWrap.setAttribute('role', 'dialog');
  modalWrap.setAttribute('aria-modal', 'true');
  modalWrap.innerHTML = `
    <div class="modal-dialog modal-lg">
      <div class="modal-header doan-modal-header">
        <h3>🔐 Bảo Mật Tài Khoản — Đổi Username &amp; Mật Khẩu</h3>
        <button type="button" class="modal-close-btn" onclick="closeAccountSecurityModal()" aria-label="Đóng">✕</button>
      </div>

      <div class="modal-body">
        <div class="sec-unit-banner">
          <div class="sec-unit-banner-top">
            <div>
              <span class="sec-unit-badge">Tài khoản quản trị</span>
              <strong id="sec-modal-unit-name" class="sec-unit-title">${escapeHtml(KP9_CONFIG.scopeLabel)}</strong>
            </div>
            <div class="sec-current-cred-pill">
              <span>User: <code id="sec-current-username-display">${escapeHtml(KP9_CONFIG.defaultUsername)}</code></span>
              <span style="opacity:0.4;">|</span>
              <span>Mật khẩu: <code id="sec-current-password-display">••••••••</code></span>
              <button type="button" class="sec-peek-btn" onclick="togglePeekCurrentPassword()" id="btn-peek-current-pw" title="Hiện/ẩn mật khẩu hiện tại">👁️ Xem</button>
            </div>
          </div>

          <div class="sec-sync-checkbox" style="cursor:default;">
            <span>🔒 <strong>Bảo mật tài khoản Khu phố 9:</strong> Thông tin Username và Mật khẩu mới được lưu trữ trực tiếp trên trình duyệt cho trang quản lý <strong>Chi đoàn &amp; Chi hội Khu phố 9 — Phường Phú Thọ</strong>.</span>
          </div>
        </div>

        <div class="sec-cards-grid">
          <form class="sec-card" onsubmit="handleUpdateUsername(event)" autocomplete="off">
            <div class="sec-card-head">
              <span class="sec-card-icon">👤</span>
              <div>
                <h4>Đổi Tên Đăng Nhập (Username)</h4>
                <p>Nhập Username mới và xác nhận lại giống hệt để đổi</p>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label" for="sec-cur-password-username">Mật khẩu hiện tại (xác thực) <span class="req">*</span></label>
              <input type="password" id="sec-cur-password-username" class="form-control" placeholder="Nhập mật khẩu hiện tại..." autocomplete="current-password" required />
            </div>

            <div class="form-group">
              <label class="form-label" for="sec-new-username">1. Nhập Username mới <span class="req">*</span></label>
              <input type="text" id="sec-new-username" class="form-control" placeholder="VD: bithu.kp9@phutho" oninput="checkUsernameLiveMatch()" required />
            </div>

            <div class="form-group">
              <label class="form-label" for="sec-confirm-username">2. Xác nhận lại Username mới <span class="req">*</span></label>
              <input type="text" id="sec-confirm-username" class="form-control" placeholder="Nhập lại giống hệt tên Username mới..." oninput="checkUsernameLiveMatch()" required />
            </div>

            <div id="sec-username-match-hint" class="sec-match-hint">
              ℹ️ Vui lòng nhập cả 2 ô giống hệt nhau từng ký tự.
            </div>

            <button type="submit" class="btn btn-primary sec-submit-btn">✅ Xác Nhận Đổi Username</button>
          </form>

          <form class="sec-card" onsubmit="handleUpdatePassword(event)" autocomplete="off">
            <div class="sec-card-head">
              <span class="sec-card-icon">🔑</span>
              <div>
                <h4>Đổi Mật Khẩu (Password)</h4>
                <p>Nhập mật khẩu hiện tại và mật khẩu mới để xác nhận đổi</p>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label" for="sec-cur-password-password">Mật khẩu hiện tại (xác thực) <span class="req">*</span></label>
              <div class="input-with-icon">
                <input type="password" id="sec-cur-password-password" class="form-control" placeholder="Nhập mật khẩu hiện tại..." autocomplete="current-password" required />
                <button type="button" class="pw-toggle-btn" onclick="toggleSecInputVisibility('sec-cur-password-password', this)">Hiện</button>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label" for="sec-new-password">1. Nhập Mật khẩu mới <span class="req">*</span></label>
              <div class="input-with-icon">
                <input type="password" id="sec-new-password" class="form-control" placeholder="Nhập mật khẩu mới..." oninput="checkPasswordLiveMatch()" required />
                <button type="button" class="pw-toggle-btn" onclick="toggleSecInputVisibility('sec-new-password', this)">Hiện</button>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label" for="sec-confirm-password">2. Xác nhận lại Mật khẩu mới <span class="req">*</span></label>
              <div class="input-with-icon">
                <input type="password" id="sec-confirm-password" class="form-control" placeholder="Nhập lại giống hệt mật khẩu mới..." oninput="checkPasswordLiveMatch()" required />
                <button type="button" class="pw-toggle-btn" onclick="toggleSecInputVisibility('sec-confirm-password', this)">Hiện</button>
              </div>
            </div>

            <div id="sec-password-match-hint" class="sec-match-hint">
              ℹ️ Vui lòng nhập cả 2 ô giống hệt nhau từng ký tự.
            </div>

            <button type="submit" class="btn btn-hoi sec-submit-btn">🔑 Xác Nhận Đổi Mật Khẩu</button>
          </form>
        </div>
      </div>

      <div class="modal-footer" style="justify-content: space-between;">
        <button type="button" class="btn btn-outline btn-sm" onclick="resetDefaultAuthCreds()" title="Khôi phục tài khoản mặc định của Khu phố 9">🔄 Khôi phục mặc định (${escapeHtml(KP9_CONFIG.defaultUsername)})</button>
        <button type="button" class="btn btn-outline" onclick="closeAccountSecurityModal()">Đóng</button>
      </div>
    </div>
  `;

  modalWrap.addEventListener('click', (e) => {
    if (e.target === modalWrap) closeAccountSecurityModal();
  });

  document.body.appendChild(modalWrap);
}

function refreshSecurityModalDisplay() {
  const activeCred = getActiveAuthCredentials();
  const unitNameEl = document.getElementById('sec-modal-unit-name');
  if (unitNameEl) unitNameEl.textContent = KP9_CONFIG.scopeLabel;

  const userDisplay = document.getElementById('sec-current-username-display');
  if (userDisplay) userDisplay.textContent = activeCred.username;

  const pwDisplay = document.getElementById('sec-current-password-display');
  const peekBtn = document.getElementById('btn-peek-current-pw');
  if (pwDisplay) {
    pwDisplay.textContent = '•••••••• (Đã băm SHA-256)';
  }
  if (peekBtn) {
    peekBtn.style.display = 'none';
  }
}

function togglePeekCurrentPassword() {
  showToast('Mật khẩu quản trị được bảo vệ bằng hàm băm SHA-256 nên không hiển thị dạng chữ thô.', 'warning');
}

function toggleSecInputVisibility(inputId, btnEl) {
  const inp = document.getElementById(inputId);
  if (!inp) return;
  const isPw = inp.type === 'password';
  inp.type = isPw ? 'text' : 'password';
  if (btnEl) btnEl.textContent = isPw ? 'Ẩn' : 'Hiện';
}

function openAccountSecurityModal() {
  ensureAccountSecurityModal();
  isPeekingCurrentPassword = false;
  refreshSecurityModalDisplay();

  const u1 = document.getElementById('sec-new-username');
  const u2 = document.getElementById('sec-confirm-username');
  const p1 = document.getElementById('sec-new-password');
  const p2 = document.getElementById('sec-confirm-password');
  if (u1) u1.value = '';
  if (u2) u2.value = '';
  if (p1) { p1.value = ''; p1.type = 'password'; }
  if (p2) { p2.value = ''; p2.type = 'password'; }

  const uHint = document.getElementById('sec-username-match-hint');
  if (uHint) {
    uHint.className = 'sec-match-hint';
    uHint.textContent = 'ℹ️ Vui lòng nhập cả 2 ô giống hệt nhau từng ký tự.';
  }
  const pHint = document.getElementById('sec-password-match-hint');
  if (pHint) {
    pHint.className = 'sec-match-hint';
    pHint.textContent = 'ℹ️ Vui lòng nhập cả 2 ô giống hệt nhau từng ký tự.';
  }

  document.getElementById('account-security-modal')?.classList.add('open');
}

function closeAccountSecurityModal() {
  document.getElementById('account-security-modal')?.classList.remove('open');
}

function checkUsernameLiveMatch() {
  const u1 = (document.getElementById('sec-new-username')?.value || '').trim();
  const u2 = (document.getElementById('sec-confirm-username')?.value || '').trim();
  const hint = document.getElementById('sec-username-match-hint');
  if (!hint) return;

  if (!u1 && !u2) {
    hint.className = 'sec-match-hint';
    hint.textContent = 'ℹ️ Vui lòng nhập cả 2 ô giống hệt nhau từng ký tự.';
    return;
  }
  if (!u2) {
    hint.className = 'sec-match-hint warning';
    hint.textContent = '✍️ Hãy nhập lại giống hệt Username mới vào ô xác nhận bên dưới.';
    return;
  }
  if (u1 === u2) {
    hint.className = 'sec-match-hint match-ok';
    hint.textContent = `✅ Đã khớp Username mới: "${u1}" — Sẵn sàng lưu!`;
  } else {
    hint.className = 'sec-match-hint match-err';
    hint.textContent = '❌ Hai ô Username chưa khớp nhau! Vui lòng kiểm tra lại.';
  }
}

function checkPasswordLiveMatch() {
  const p1 = document.getElementById('sec-new-password')?.value || '';
  const p2 = document.getElementById('sec-confirm-password')?.value || '';
  const hint = document.getElementById('sec-password-match-hint');
  if (!hint) return;

  if (!p1 && !p2) {
    hint.className = 'sec-match-hint';
    hint.textContent = 'ℹ️ Vui lòng nhập cả 2 ô giống hệt nhau từng ký tự.';
    return;
  }
  if (!p2) {
    hint.className = 'sec-match-hint warning';
    hint.textContent = '✍️ Hãy nhập lại giống hệt Mật khẩu mới vào ô xác nhận bên dưới.';
    return;
  }
  if (p1 === p2) {
    hint.className = 'sec-match-hint match-ok';
    hint.textContent = '✅ Hai ô Mật khẩu mới đã khớp — Sẵn sàng lưu!';
  } else {
    hint.className = 'sec-match-hint match-err';
    hint.textContent = '❌ Hai ô Mật khẩu chưa khớp nhau! Vui lòng kiểm tra lại.';
  }
}

async function handleUpdateUsername(e) {
  if (e) e.preventDefault();
  if (!getUnifiedSession()) {
    showToast('Vui lòng đăng nhập ADMIN để thực hiện thao tác này!', 'danger');
    return;
  }
  const curPassword = document.getElementById('sec-cur-password-username')?.value || '';
  const currentActive = getActiveAuthCredentials();
  if (!window.KP9_SERVER_MODE && (!curPassword || hashAuthPassword(curPassword) !== currentActive.passwordHash)) {
    showToast('Mật khẩu hiện tại không chính xác!', 'danger');
    return;
  }

  const newUsername = (document.getElementById('sec-new-username')?.value || '').trim();
  const confirmUsername = (document.getElementById('sec-confirm-username')?.value || '').trim();
  const hint = document.getElementById('sec-username-match-hint');

  if (!newUsername || newUsername !== confirmUsername) {
    if (hint) {
      hint.className = 'sec-match-hint match-err';
      hint.textContent = '❌ Xác nhận Username không khớp! Vui lòng nhập giống hệt nhau.';
    }
    showToast('Username xác nhận không trùng khớp!', 'danger');
    return;
  }

  if (window.KP9_SERVER_MODE && window.KP9_API?.changeUsername) {
    const res = await window.KP9_API.changeUsername(curPassword, newUsername);
    if (!res?.ok) {
      showToast(res?.error || 'Không thể đổi Username trên máy chủ!', 'danger');
      return;
    }
  } else {
    const store = getAuthCredsStore();
    store.units[KP9_CONFIG.scopeId] = {
      username: newUsername,
      passwordHash: currentActive.passwordHash,
      updatedAt: Date.now()
    };
    saveAuthCredsStore(store);
  }
  appendSecurityAuditLog('UPDATE_USERNAME', `Đổi username ADMIN thành "${newUsername}"`);

  const curSess = getUnifiedSession();
  if (curSess) {
    curSess.username = newUsername;
    setUnifiedSession(curSess, Boolean(localStorage.getItem(UNIFIED_SESSION_KEY)));
  }

  const curPwEl = document.getElementById('sec-cur-password-username');
  if (curPwEl) curPwEl.value = '';
  document.getElementById('sec-new-username').value = '';
  document.getElementById('sec-confirm-username').value = '';
  refreshSecurityModalDisplay();
  refreshKp9LoginCredHint();

  if (hint) {
    hint.className = 'sec-match-hint match-ok';
    hint.textContent = `🎉 Đã đổi Username Khu phố 9 sang "${newUsername}"!`;
  }
  showToast(`Đã đổi Username sang "${newUsername}"!`, 'success');
}

async function handleUpdatePassword(e) {
  if (e) e.preventDefault();
  if (!getUnifiedSession()) {
    showToast('Vui lòng đăng nhập ADMIN để thực hiện thao tác này!', 'danger');
    return;
  }
  const curPassword = document.getElementById('sec-cur-password-password')?.value || '';
  const currentActive = getActiveAuthCredentials();
  if (!window.KP9_SERVER_MODE && (!curPassword || hashAuthPassword(curPassword) !== currentActive.passwordHash)) {
    showToast('Mật khẩu hiện tại không chính xác!', 'danger');
    return;
  }

  const newPassword = document.getElementById('sec-new-password')?.value || '';
  const confirmPassword = document.getElementById('sec-confirm-password')?.value || '';
  const hint = document.getElementById('sec-password-match-hint');

  if (!newPassword || newPassword !== confirmPassword) {
    if (hint) {
      hint.className = 'sec-match-hint match-err';
      hint.textContent = '❌ Xác nhận Mật khẩu không khớp! Vui lòng nhập giống hệt nhau.';
    }
    showToast('Mật khẩu xác nhận không trùng khớp!', 'danger');
    return;
  }

  if (newPassword.length < 8 || !/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) {
    if (hint) {
      hint.className = 'sec-match-hint match-err';
      hint.textContent = '❌ Mật khẩu mới phải tối thiểu 8 ký tự, gồm cả chữ cái và chữ số!';
    }
    showToast('Mật khẩu mới phải tối thiểu 8 ký tự, gồm chữ và số!', 'danger');
    return;
  }

  if (window.KP9_SERVER_MODE && window.KP9_API?.changePassword) {
    const res = await window.KP9_API.changePassword(curPassword, newPassword);
    if (!res?.ok) {
      showToast(res?.error || 'Không thể đổi mật khẩu trên máy chủ!', 'danger');
      return;
    }
  } else {
    if (window.KP9_VAULT && window.KP9_VAULT.isAvailable()) {
      await window.KP9_VAULT.rekeyVault(
        curPassword,
        newPassword,
        ['QLDV_DOAN_MEMBERS_V4', 'QLDV_HOI_MEMBERS_V4', USER_ACCOUNTS_STORAGE_KEY]
      );
    }
    const store = getAuthCredsStore();
    store.units[KP9_CONFIG.scopeId] = {
      username: currentActive.username,
      passwordHash: hashAuthPassword(newPassword),
      updatedAt: Date.now()
    };
    saveAuthCredsStore(store);
  }
  appendSecurityAuditLog('UPDATE_PASSWORD', `Đổi mật khẩu ADMIN cho "${currentActive.username}"`);

  const curPwEl = document.getElementById('sec-cur-password-password');
  if (curPwEl) curPwEl.value = '';
  document.getElementById('sec-new-password').value = '';
  document.getElementById('sec-confirm-password').value = '';
  refreshSecurityModalDisplay();
  refreshKp9LoginCredHint();

  if (hint) {
    hint.className = 'sec-match-hint match-ok';
    hint.textContent = '🎉 Đã đổi Mật khẩu cho Khu phố 9 thành công!';
  }
  showToast('Đã đổi Mật khẩu Khu phố 9 thành công!', 'success');
}

async function resetDefaultAuthCreds() {
  if (!getUnifiedSession()) {
    showToast('Vui lòng đăng nhập ADMIN để thực hiện thao tác này!', 'danger');
    return;
  }
  const curPw = window.prompt('Nhập mật khẩu hiện tại để xác nhận khôi phục tài khoản mặc định:');
  if (curPw === null) return;
  const currentActive = getActiveAuthCredentials();
  if (!window.KP9_SERVER_MODE && (!curPw || hashAuthPassword(curPw) !== currentActive.passwordHash)) {
    showToast('Mật khẩu xác nhận không chính xác!', 'danger');
    return;
  }

  if (!window.KP9_SERVER_MODE && window.KP9_VAULT && window.KP9_VAULT.isAvailable()) {
    await window.KP9_VAULT.rekeyVault(
      curPw,
      'Kp9@123',
      ['QLDV_DOAN_MEMBERS_V4', 'QLDV_HOI_MEMBERS_V4', USER_ACCOUNTS_STORAGE_KEY]
    );
  }

  const store = getAuthCredsStore();
  delete store.units[KP9_CONFIG.scopeId];
  saveAuthCredsStore(store);
  appendSecurityAuditLog('RESET_DEFAULT_CREDS', `Khôi phục tài khoản ADMIN mặc định (${KP9_CONFIG.defaultUsername})`);

  refreshSecurityModalDisplay();
  refreshKp9LoginCredHint();
  showToast(`Đã khôi phục tài khoản mặc định: ${KP9_CONFIG.defaultUsername}.`, 'warning');
}

// ==========================================================================
// ĐIỀU HƯỚNG TAB CHÍNH & HIỂN THỊ DỮ LIỆU
// ==========================================================================
function renderAboutTabView() {
  if (document.getElementById('about-doan-cadres-host')) {
    renderDoanCadresBoard('about-doan-cadres-host', { readOnly: true, includeMembers: true, hidePhone: true });
  }
  if (document.getElementById('about-hoi-cadres-host')) {
    renderHoiCadresBoard('about-hoi-cadres-host', { readOnly: true, includeMembers: true, hidePhone: true });
  }
  const phuThoHost = document.getElementById('kp-about-phutho-map');
  if (phuThoHost && phuThoHost.childElementCount === 0 && typeof renderPhuThoInteractiveMap === 'function') {
    renderPhuThoInteractiveMap('kp-about-phutho-map', { highlightKp: 9 });
  }
  const hcmHost = document.getElementById('kp-about-hcm168-map');
  if (hcmHost && hcmHost.childElementCount === 0 && typeof renderHcm168InteractiveMap === 'function') {
    renderHcm168InteractiveMap('kp-about-hcm168-map');
  }
}

const NAV_DROPDOWN_CONFIG = {
  manage: {
    wrapId: 'nav-manage-dropdown',
    btnId: 'tab-btn-manage',
    sublabelId: 'manage-active-sublabel',
    tabs: { doan: 'Đoàn viên', hoi: 'Hội viên', accounts: 'Tài khoản USER' }
  },
  ops: {
    wrapId: 'nav-ops-dropdown',
    btnId: 'tab-btn-ops',
    sublabelId: 'ops-active-sublabel',
    tabs: { docs: 'Công văn', calendar: 'Lịch hoạt động' }
  },
  info: {
    wrapId: 'nav-info-dropdown',
    btnId: 'tab-btn-info',
    sublabelId: 'info-active-sublabel',
    tabs: { songs: 'Bài hát', cadres: 'Cán bộ', about: 'Giới thiệu & Bản đồ' }
  }
};

function closeAllNavDropdowns(exceptKey = null) {
  Object.entries(NAV_DROPDOWN_CONFIG).forEach(([key, cfg]) => {
    if (key === exceptKey) return;
    document.getElementById(cfg.wrapId)?.classList.remove('open');
    document.getElementById(cfg.btnId)?.setAttribute('aria-expanded', 'false');
  });
}

function toggleNavDropdown(groupKey, event) {
  if (event) event.stopPropagation();
  const cfg = NAV_DROPDOWN_CONFIG[groupKey];
  if (!cfg) return;
  closeAllNavDropdowns(groupKey);
  const wrap = document.getElementById(cfg.wrapId);
  const btn = document.getElementById(cfg.btnId);
  if (!wrap) return;
  const isOpen = wrap.classList.toggle('open');
  if (btn) btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
}

function selectNavDropdownTab(tab) {
  closeAllNavDropdowns();
  switchMainTab(tab);
}

function toggleManageDropdown(event) {
  toggleNavDropdown('manage', event);
}

function closeManageDropdown() {
  closeAllNavDropdowns();
}

function selectManageTab(subTab) {
  selectNavDropdownTab(subTab === 'hoi' ? 'hoi' : 'doan');
}

function switchMainTab(tab) {
  if (isUserPortalMode() && (tab === 'doan' || tab === 'hoi' || tab === 'accounts')) {
    tab = 'docs';
  }
  document.getElementById('view-doan')?.classList.toggle('active', tab === 'doan');
  document.getElementById('view-hoi')?.classList.toggle('active', tab === 'hoi');
  document.getElementById('view-accounts')?.classList.toggle('active', tab === 'accounts');
  document.getElementById('view-songs')?.classList.toggle('active', tab === 'songs');
  document.getElementById('view-docs')?.classList.toggle('active', tab === 'docs');
  document.getElementById('view-calendar')?.classList.toggle('active', tab === 'calendar');
  document.getElementById('view-social')?.classList.toggle('active', tab === 'social');
  document.getElementById('view-cadres')?.classList.toggle('active', tab === 'cadres');
  document.getElementById('view-about')?.classList.toggle('active', tab === 'about');

  Object.entries(NAV_DROPDOWN_CONFIG).forEach(([key, cfg]) => {
    const parentBtn = document.getElementById(cfg.btnId);
    const sublabelEl = document.getElementById(cfg.sublabelId);
    const isInGroup = Object.prototype.hasOwnProperty.call(cfg.tabs, tab);

    if (parentBtn) {
      if (key === 'manage') {
        parentBtn.classList.toggle('active-doan', tab === 'doan' || tab === 'accounts');
        parentBtn.classList.toggle('active-hoi', tab === 'hoi');
      } else {
        parentBtn.classList.toggle('active-doan', isInGroup);
      }
    }

    if (isInGroup && sublabelEl) {
      sublabelEl.textContent = cfg.tabs[tab];
    }

    if (key === 'manage' && isInGroup) {
      const manageIcon = document.getElementById('manage-tab-icon');
      if (manageIcon) {
        manageIcon.src = tab === 'hoi' ? 'assets/images/HoiLHTN.png' : 'assets/images/Huy_Hiệu_Đoàn.png';
      }
    }

    Object.keys(cfg.tabs).forEach((itemTab) => {
      const itemBtn = document.getElementById(`tab-btn-${itemTab}`);
      if (!itemBtn) return;
      itemBtn.classList.toggle('active-doan', tab === itemTab && itemTab !== 'hoi');
      if (itemTab === 'hoi') {
        itemBtn.classList.toggle('active-hoi', tab === 'hoi');
      }
    });
  });

  document.getElementById('tab-btn-social')?.classList.toggle('active-doan', tab === 'social');

  if (tab === 'accounts' && !isUserPortalMode()) {
    renderUserAccountsView();
    if (typeof refreshAdminUserAccountsFromServer === 'function') {
      refreshAdminUserAccountsFromServer();
    }
  }
  if (tab === 'calendar') {
    renderMonthlyActivityCalendar();
  }
  if (tab === 'social') {
    renderGreenSocialFeed();
  }
  if (tab === 'cadres') {
    renderDoanCadresView();
  }
  if (tab === 'about') {
    renderAboutTabView();
  }
}

function renderAllViews() {
  if (!isUserPortalMode()) {
    renderDoanTable();
    renderHoiTable();
    renderUserAccountsView();
  }
  renderSongsView();
  renderKpDocsView();
  renderMonthlyActivityCalendar();
  renderGreenSocialFeed();
  renderDoanCadresView();
  if (document.getElementById('view-about')?.classList.contains('active')) {
    renderAboutTabView();
  }
}

function getRoleBadgeClass(role) {
  switch (role) {
    case 'Bí thư': return 'role-bithu';
    case 'Chi Hội trưởng': return 'role-chihoitruong';
    case 'Phó bí thư': return 'role-phobithu';
    case 'Chi hội Phó': return 'role-chihoipho';
    case 'Ủy viên ban chấp hành':
    case 'Ủy viên Ban điều hành':
    case 'Ủy viên Chi Hội': return 'role-uyvien';
    default: return 'role-member';
  }
}

function sanitizeSafeUrl(rawUrl, allowRelative = true) {
  return sanitizeExternalUrl(rawUrl, {
    allowRelative: Boolean(allowRelative),
    allowDataImage: true,
    allowBlob: true
  });
}

function sanitizeExternalUrl(rawUrl, options = {}) {
  const s = String(rawUrl || '').trim();
  if (!s) return '';
  if (options.allowRelative && (s.startsWith('assets/') || s.startsWith('./assets/'))) {
    return s;
  }
  if (options.allowDataImage && /^data:image\/(png|jpe?g|gif|webp);base64,/i.test(s)) {
    return s;
  }
  if (options.allowBlob && s.startsWith('blob:')) {
    return s;
  }
  try {
    const parsed = new URL(s);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
  } catch (e) {
    return '';
  }
  return '';
}

function resolveKp9AssetPath(src, fallback = 'assets/images/DoanVien.png') {
  const value = (src || '').trim();
  if (!value) return fallback;
  if (value.startsWith(IDB_AVATAR_PREFIX)) {
    return avatarObjectUrlCache.get(value) || fallback;
  }
  return sanitizeExternalUrl(value, { allowRelative: true, allowDataImage: true, allowBlob: true }) || fallback;
}

function renderPoliticalTheoryBadgeHtml(level) {
  const normalized = normalizePoliticalTheory(level);
  switch (normalized) {
    case 'Cao cấp':
      return `<span class="llct-pill llct-caocap">Cao cấp</span>`;
    case 'Trung cấp':
      return `<span class="llct-pill llct-trungcap">Trung cấp</span>`;
    case 'Sơ cấp':
      return `<span class="llct-pill llct-socap">Sơ cấp</span>`;
    case '4 bài LLCT':
      return `<span class="llct-pill llct-6bai">4 bài LLCT</span>`;
    default:
      return `<span class="llct-pill llct-empty">Chưa cập nhật</span>`;
  }
}

function parseStrictVnDate(dateStr) {
  const match = String(dateStr || '').trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!match) return null;
  const day = parseInt(match[1], 10);
  const month = parseInt(match[2], 10);
  const year = parseInt(match[3], 10);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const d = new Date(year, month - 1, day);
  if (d.getFullYear() !== year || d.getMonth() !== month - 1 || d.getDate() !== day) {
    return null;
  }
  return { day, month, year, dateObj: d };
}

function calculateAgeFromDob(dobStr, refDate = new Date()) {
  const parts = parseStrictVnDate(dobStr);
  if (!parts) return null;
  let age = refDate.getFullYear() - parts.year;
  const mDiff = (refDate.getMonth() + 1) - parts.month;
  if (mDiff < 0 || (mDiff === 0 && refDate.getDate() < parts.day)) {
    age -= 1;
  }
  return age >= 0 ? age : null;
}

function normalizePhoneNumber(phone) {
  return String(phone || '').replace(/\s+/g, '').trim();
}

function findDuplicatePhoneMember(normPhone, { excludeId = '', excludePersonKey = '', excludeCccds = [] } = {}) {
  const target = normalizePhoneNumber(normPhone);
  if (!target) return null;
  const excludedCccdSet = new Set((excludeCccds || []).map(c => String(c || '').trim()).filter(Boolean));

  const isExcluded = (m) => {
    if (!m) return true;
    if (excludeId && m.id === excludeId) return true;
    if (excludePersonKey && m.personKey && m.personKey === excludePersonKey) return true;
    if (m.cccd && excludedCccdSet.has(String(m.cccd).trim())) return true;
    return false;
  };

  for (const m of doanMembers) {
    if (isExcluded(m)) continue;
    if (normalizePhoneNumber(m.phone) === target) {
      return { listType: 'doan', member: m };
    }
  }
  for (const m of hoiMembers) {
    if (isExcluded(m)) continue;
    if (normalizePhoneNumber(m.phone) === target) {
      return { listType: 'hoi', member: m };
    }
  }
  return null;
}

function populateBirthPlaceFilterOptions(type) {
  const select = document.getElementById(type === 'doan' ? 'filter-birthplace-doan' : 'filter-birthplace-hoi');
  if (!select) return;
  const list = type === 'doan' ? doanMembers : hoiMembers;
  const prevVal = select.value || 'ALL';

  const uniquePlaces = Array.from(
    new Set(
      list
        .map(m => String(m.birthPlace || m.hometown || '').trim())
        .filter(Boolean)
    )
  ).sort((a, b) => a.localeCompare(b, 'vi'));

  select.innerHTML = `<option value="ALL">Tất cả nơi sinh</option>` +
    uniquePlaces.map(p => `<option value="${escapeHtml(p)}">${escapeHtml(p)}</option>`).join('');

  if (prevVal !== 'ALL' && uniquePlaces.includes(prevVal)) {
    select.value = prevVal;
  } else {
    select.value = 'ALL';
  }
}

function matchesAgeFilter(dobStr, ageFilter, minAgeRaw = '', maxAgeRaw = '') {
  if (!ageFilter || ageFilter === 'ALL') return true;
  const age = calculateAgeFromDob(dobStr);
  if (age === null) return false;
  switch (ageFilter) {
    case 'UNDER_18': return age < 18;
    case '18_22': return age >= 18 && age <= 22;
    case '23_26': return age >= 23 && age <= 26;
    case '27_30': return age >= 27 && age <= 30;
    case 'OVER_30': return age > 30;
    case 'CUSTOM': {
      const hasMin = String(minAgeRaw).trim() !== '';
      const hasMax = String(maxAgeRaw).trim() !== '';
      const minAge = hasMin ? Number(minAgeRaw) : null;
      const maxAge = hasMax ? Number(maxAgeRaw) : null;
      if (minAge !== null && !Number.isNaN(minAge) && age < minAge) return false;
      if (maxAge !== null && !Number.isNaN(maxAge) && age > maxAge) return false;
      return true;
    }
    default:
      return true;
  }
}

function matchesLlctFilter(politicalTheory, llctFilter) {
  if (!llctFilter || llctFilter === 'ALL') return true;
  const norm = normalizePoliticalTheory(politicalTheory);
  if (llctFilter === 'NONE') return !norm;
  return norm === llctFilter;
}

function onAgeFilterSelectChange(type) {
  const isDoan = type === 'doan';
  const selectEl = document.getElementById(isDoan ? 'filter-age-doan' : 'filter-age-hoi');
  const customWrap = document.getElementById(isDoan ? 'filter-age-custom-doan' : 'filter-age-custom-hoi');
  if (customWrap && selectEl) {
    customWrap.style.display = selectEl.value === 'CUSTOM' ? 'inline-flex' : 'none';
  }
  if (isDoan) renderDoanTable();
  else renderHoiTable();
}

function resetMemberFilters(type) {
  const isDoan = type === 'doan';
  const suffix = isDoan ? 'doan' : 'hoi';
  const searchEl = document.getElementById(`search-${suffix}`);
  const roleEl = document.getElementById(`filter-role-${suffix}`);
  const unitEl = document.getElementById(`filter-unit-${suffix}`);
  const bpEl = document.getElementById(`filter-birthplace-${suffix}`);
  const ageEl = document.getElementById(`filter-age-${suffix}`);
  const ageMinEl = document.getElementById(`filter-age-min-${suffix}`);
  const ageMaxEl = document.getElementById(`filter-age-max-${suffix}`);
  const customWrap = document.getElementById(`filter-age-custom-${suffix}`);
  const llctEl = document.getElementById(`filter-llct-${suffix}`);

  if (searchEl) searchEl.value = '';
  if (roleEl) roleEl.value = 'ALL';
  if (unitEl) unitEl.value = 'ALL';
  if (bpEl) bpEl.value = 'ALL';
  if (ageEl) ageEl.value = 'ALL';
  if (ageMinEl) ageMinEl.value = '';
  if (ageMaxEl) ageMaxEl.value = '';
  if (customWrap) customWrap.style.display = 'none';
  if (llctEl) llctEl.value = 'ALL';

  if (isDoan) renderDoanTable();
  else renderHoiTable();
}

function getFilteredMembers(type) {
  const isDoan = type === 'doan';
  const suffix = isDoan ? 'doan' : 'hoi';
  const list = isDoan ? doanMembers : hoiMembers;

  const searchVal = (document.getElementById(`search-${suffix}`)?.value || '').trim().toLowerCase();
  const roleFilter = document.getElementById(`filter-role-${suffix}`)?.value || 'ALL';
  const unitFilter = isDoan ? (document.getElementById('filter-unit-doan')?.value || 'ALL') : 'ALL';
  const birthPlaceFilter = document.getElementById(`filter-birthplace-${suffix}`)?.value || 'ALL';
  const ageFilter = document.getElementById(`filter-age-${suffix}`)?.value || 'ALL';
  const ageMinRaw = document.getElementById(`filter-age-min-${suffix}`)?.value ?? '';
  const ageMaxRaw = document.getElementById(`filter-age-max-${suffix}`)?.value ?? '';
  const llctFilter = document.getElementById(`filter-llct-${suffix}`)?.value || 'ALL';

  return list.filter(m => {
    const birthPlaceText = String(m.birthPlace || m.hometown || '').trim();
    const unitText = isDoan ? formatUnitSearchString(m.unitConfig).toLowerCase() : '';
    const matchSearch =
      !searchVal ||
      m.code.toLowerCase().includes(searchVal) ||
      m.name.toLowerCase().includes(searchVal) ||
      (m.phone && m.phone.toLowerCase().includes(searchVal)) ||
      (isDoan && m.doanJoinDate && m.doanJoinDate.toLowerCase().includes(searchVal)) ||
      m.cccd.toLowerCase().includes(searchVal) ||
      birthPlaceText.toLowerCase().includes(searchVal) ||
      (m.hometown && m.hometown.toLowerCase().includes(searchVal)) ||
      (m.education && m.education.toLowerCase().includes(searchVal)) ||
      (m.politicalTheory && m.politicalTheory.toLowerCase().includes(searchVal)) ||
      (m.occupation && m.occupation.toLowerCase().includes(searchVal)) ||
      m.role.toLowerCase().includes(searchVal) ||
      (isDoan && unitText.includes(searchVal));

    const matchRole = roleFilter === 'ALL' || m.role === roleFilter;
    const uCount = m.unitConfig?.count || 1;
    const matchUnit = !isDoan || unitFilter === 'ALL' || String(uCount) === unitFilter;
    const matchBirthPlace = birthPlaceFilter === 'ALL' || birthPlaceText.toLowerCase() === birthPlaceFilter.trim().toLowerCase();
    const matchAge = matchesAgeFilter(m.dob, ageFilter, ageMinRaw, ageMaxRaw);
    const matchLlct = matchesLlctFilter(m.politicalTheory, llctFilter);

    return matchSearch && matchRole && matchUnit && matchBirthPlace && matchAge && matchLlct;
  });
}

function renderDoanTable() {
  const tbody = document.getElementById('tbody-doan');
  if (!tbody) return;

  populateBirthPlaceFilterOptions('doan');
  const filtered = getFilteredMembers('doan');
  const isBatch = batchEditState.doan;

  document.getElementById('nav-count-doan').textContent = doanMembers.length;
  document.getElementById('next-code-doan').textContent = getNextMemberCode('doan');
  document.getElementById('footer-info-doan').textContent = `Hiển thị ${filtered.length} / ${doanMembers.length} đoàn viên (Đã đồng bộ sang danh sách Hội viên Chi hội KP9)`;

  const countBiThu = doanMembers.filter(m => m.role === 'Bí thư').length;
  const countPho = doanMembers.filter(m => m.role === 'Phó bí thư').length;
  const countUV = doanMembers.filter(m => m.role === 'Ủy viên ban chấp hành').length;
  const countDV = doanMembers.filter(m => m.role === 'Đoàn viên').length;

  document.getElementById('stats-doan').innerHTML = `
    <div class="stat-chip">Tổng số: <strong>${doanMembers.length}</strong></div>
    <div class="stat-chip">Bí thư: <strong>${countBiThu}</strong></div>
    <div class="stat-chip">Phó Bí thư: <strong>${countPho}</strong></div>
    <div class="stat-chip">Ủy viên BCH: <strong>${countUV}</strong></div>
    <div class="stat-chip">Đoàn viên: <strong>${countDV}</strong></div>
  `;

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="16" style="text-align:center; padding: 32px; color: var(--text-muted);">Không có đoàn viên phù hợp.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map((m, index) => {
    const isChecked = selectedDoanIds.has(m.id);
    const uCfg = normalizeUnitConfig(m.unitConfig);
    const avatarSrc = resolveKp9AssetPath(m.avatar || 'assets/images/DoanVien.png');
    const birthPlaceText = m.birthPlace || m.hometown || '';
    const educationText = m.education || '';
    const politicalTheoryText = normalizePoliticalTheory(m.politicalTheory);
    const occupationText = m.occupation || '';
    const age = calculateAgeFromDob(m.dob);
    const cardNumberText = m.cardNumber ? String(m.cardNumber).trim() : '';
    const statusText = m.activityStatus || 'Đang sinh hoạt';
    const ageCharterBadge = age !== null && age > 35
      ? `<div style="margin-top:2px;font-size:10.5px;font-weight:700;color:#b91c1c;">⚠️ Trên 35 tuổi (Điều lệ Đoàn)</div>`
      : age !== null && age > 30
        ? `<div style="margin-top:2px;font-size:10.5px;font-weight:700;color:#b45309;">🎓 Trưởng thành Đoàn (&gt;30 tuổi)</div>`
        : '';

    if (isBatch) {
      return `
        <tr data-id="${m.id}" class="${isChecked ? 'selected-row' : ''}">
          <td><input type="checkbox" ${isChecked ? 'checked' : ''} onchange="toggleSelectRow('doan', '${m.id}', this.checked)" /></td>
          <td>${index + 1}</td>
          <td><span class="code-badge doan">${escapeHtml(m.code)}</span></td>
          <td>
            <div class="member-name-cell">
              <img src="${escapeHtml(avatarSrc)}" alt="Avatar" class="member-avatar" onerror="this.src='assets/images/DoanVien.png'" />
              <input type="text" class="inline-input batch-name" value="${escapeHtml(m.name)}" />
            </div>
          </td>
          <td>
            <div class="date-picker-wrapper">
              <input type="text" class="inline-input batch-dob date-input-trigger" value="${escapeHtml(m.dob)}" readonly onclick="openVnCalendar(this)" />
            </div>
          </td>
          <td><input type="text" class="inline-input batch-phone" placeholder="0901234567" value="${escapeHtml(m.phone || '')}" /></td>
          <td>
            <div class="date-picker-wrapper">
              <input type="text" class="inline-input batch-doan-join-date date-input-trigger" value="${escapeHtml(m.doanJoinDate || '')}" readonly onclick="openVnCalendar(this)" />
            </div>
          </td>
          <td><input type="text" class="inline-input batch-cccd" maxlength="12" value="${escapeHtml(m.cccd)}" /></td>
          <td><input type="text" class="inline-input batch-birthplace" list="hometown-suggestions" value="${escapeHtml(birthPlaceText)}" /></td>
          <td><input type="text" class="inline-input batch-hometown" list="hometown-suggestions" value="${escapeHtml(m.hometown)}" /></td>
          <td><input type="text" class="inline-input batch-education" list="education-suggestions" placeholder="Trình độ học vấn" value="${escapeHtml(educationText)}" /></td>
          <td>
            <select class="inline-select batch-political-theory">
              <option value="">-- Chưa cập nhật --</option>
              ${POLITICAL_THEORY_LEVELS.map(lv => `<option value="${lv}" ${politicalTheoryText === lv ? 'selected' : ''}>${lv}</option>`).join('')}
            </select>
          </td>
          <td><input type="text" class="inline-input batch-occupation" list="occupation-suggestions" placeholder="Nghề nghiệp" value="${escapeHtml(occupationText)}" /></td>
          <td>
            <select class="inline-select batch-role">
              ${DOAN_ROLES.map(r => `<option value="${r}" ${m.role === r ? 'selected' : ''}>${r}</option>`).join('')}
            </select>
          </td>
          <td>
            <div class="unit-cell-box">
              ${renderUnitSummaryHtml(uCfg)}
              <button type="button" class="btn-open-unit-dialog" onclick="openUnitModalForMember('${m.id}')">🏢 Sửa (${uCfg.count}/2)</button>
            </div>
          </td>
          <td>
            <button type="button" class="icon-btn delete" title="Xóa & đôn mã" onclick="deleteSingleMember('doan', '${m.id}')">🗑</button>
          </td>
        </tr>
      `;
    }

    return `
      <tr class="${isChecked ? 'selected-row' : ''}">
        <td><input type="checkbox" ${isChecked ? 'checked' : ''} onchange="toggleSelectRow('doan', '${m.id}', this.checked)" /></td>
        <td>${index + 1}</td>
        <td><span class="code-badge doan">${escapeHtml(m.code)}</span></td>
        <td>
          <div class="member-name-cell">
            <img src="${escapeHtml(avatarSrc)}" alt="Avatar" class="member-avatar" onerror="this.src='assets/images/DoanVien.png'" />
            <div>
              <span class="member-name-text">${escapeHtml(m.name)}</span>
              ${cardNumberText ? `<div class="text-muted" style="font-size:11px;">Số thẻ ĐV: <strong>${escapeHtml(cardNumberText)}</strong></div>` : ''}
              <div style="font-size:11px;color:#0369a1;font-weight:600;">${escapeHtml(statusText)}</div>
            </div>
          </div>
        </td>
        <td>
          <div>${escapeHtml(m.dob)}</div>
          ${age !== null ? `<div class="text-muted" style="font-size:11px;">(${age} tuổi)</div>` : ''}
          ${ageCharterBadge}
        </td>
        <td><span class="phone-pill">📞 ${escapeHtml(m.phone || 'Chưa có')}</span></td>
        <td><span class="join-date-pill">⭐ ${escapeHtml(m.doanJoinDate || 'Chưa rõ')}</span></td>
        <td><span class="cccd-pill">${escapeHtml(m.cccd)}</span></td>
        <td>${escapeHtml(birthPlaceText)}</td>
        <td>${escapeHtml(m.hometown)}</td>
        <td>${educationText ? escapeHtml(educationText) : '<span class="text-muted">Chưa cập nhật</span>'}</td>
        <td>${renderPoliticalTheoryBadgeHtml(politicalTheoryText)}</td>
        <td>${occupationText ? escapeHtml(occupationText) : '<span class="text-muted">Chưa cập nhật</span>'}</td>
        <td><span class="role-badge ${getRoleBadgeClass(m.role)}">${escapeHtml(m.role)}</span></td>
        <td>
          <div class="unit-cell-box">
            ${renderUnitSummaryHtml(uCfg)}
            <button type="button" class="btn-open-unit-dialog" onclick="openUnitModalForMember('${m.id}')">🏢 Chi tiết (${uCfg.count}/2)</button>
          </div>
        </td>
        <td>
          <div class="row-actions">
            <button type="button" class="icon-btn edit" title="Sửa" onclick="openMemberModal('doan', '${m.id}')">✎</button>
            <button type="button" class="icon-btn edit" title="Đơn vị hoạt động" onclick="openUnitModalForMember('${m.id}')">🏢</button>
            <button type="button" class="icon-btn delete" title="Xóa" onclick="deleteSingleMember('doan', '${m.id}')">🗑</button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

function renderHoiTable() {
  const tbody = document.getElementById('tbody-hoi');
  if (!tbody) return;

  populateBirthPlaceFilterOptions('hoi');
  const filtered = getFilteredMembers('hoi');
  const isBatch = batchEditState.hoi;

  document.getElementById('nav-count-hoi').textContent = hoiMembers.length;
  document.getElementById('next-code-hoi').textContent = getNextMemberCode('hoi');
  document.getElementById('footer-info-hoi').textContent = `Hiển thị ${filtered.length} / ${hoiMembers.length} hội viên (Bao gồm ${doanMembers.length} Đoàn viên Chi đoàn KP9)`;

  const countCHT = hoiMembers.filter(m => m.role === 'Chi Hội trưởng').length;
  const countCHP = hoiMembers.filter(m => m.role === 'Chi hội Phó').length;
  const countUV = hoiMembers.filter(m => m.role === 'Ủy viên Ban điều hành').length;
  const countHV = hoiMembers.filter(m => m.role === 'Hội viên').length;

  document.getElementById('stats-hoi').innerHTML = `
    <div class="stat-chip">Tổng số: <strong>${hoiMembers.length}</strong></div>
    <div class="stat-chip">Chi Hội trưởng: <strong>${countCHT}</strong></div>
    <div class="stat-chip">Chi hội Phó: <strong>${countCHP}</strong></div>
    <div class="stat-chip">Ủy viên: <strong>${countUV}</strong></div>
    <div class="stat-chip">Hội viên: <strong>${countHV}</strong></div>
  `;

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="15" style="text-align:center; padding: 32px; color: var(--text-muted);">Không có hội viên phù hợp.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map((m, index) => {
    const isChecked = selectedHoiIds.has(m.id);
    const linkedDoanCode = getLinkedDoanCodeForHoi(m);
    const avatarSrc = resolveKp9AssetPath(m.avatar || 'assets/images/HoiVien.png', 'assets/images/HoiVien.png');
    const birthPlaceText = m.birthPlace || m.hometown || '';
    const educationText = m.education || '';
    const politicalTheoryText = normalizePoliticalTheory(m.politicalTheory);
    const occupationText = m.occupation || '';
    const age = calculateAgeFromDob(m.dob);
    const cardNumberText = m.cardNumber ? String(m.cardNumber).trim() : '';
    const statusText = m.activityStatus || 'Đang sinh hoạt';
    const ageCharterBadge = age !== null && age > 35
      ? `<div style="margin-top:2px;font-size:10.5px;font-weight:700;color:#b91c1c;">⚠️ Trên 35 tuổi (Điều lệ Đoàn)</div>`
      : age !== null && age > 30
        ? `<div style="margin-top:2px;font-size:10.5px;font-weight:700;color:#b45309;">🎓 Trưởng thành Đoàn (&gt;30 tuổi)</div>`
        : '';

    if (isBatch) {
      return `
        <tr data-id="${m.id}" class="${isChecked ? 'selected-row' : ''}">
          <td><input type="checkbox" ${isChecked ? 'checked' : ''} onchange="toggleSelectRow('hoi', '${m.id}', this.checked)" /></td>
          <td>${index + 1}</td>
          <td><span class="code-badge hoi">${escapeHtml(m.code)}</span></td>
          <td>
            <div class="member-name-cell">
              <img src="${escapeHtml(avatarSrc)}" alt="Avatar" class="member-avatar" onerror="this.src='assets/images/HoiVien.png'" />
              <input type="text" class="inline-input batch-name" value="${escapeHtml(m.name)}" />
            </div>
          </td>
          <td>
            <div class="date-picker-wrapper">
              <input type="text" class="inline-input batch-dob date-input-trigger" value="${escapeHtml(m.dob)}" readonly onclick="openVnCalendar(this)" />
            </div>
          </td>
          <td><input type="text" class="inline-input batch-phone" placeholder="0901234567" value="${escapeHtml(m.phone || '')}" /></td>
          <td><input type="text" class="inline-input batch-cccd" maxlength="12" value="${escapeHtml(m.cccd)}" /></td>
          <td><input type="text" class="inline-input batch-birthplace" list="hometown-suggestions" value="${escapeHtml(birthPlaceText)}" /></td>
          <td><input type="text" class="inline-input batch-hometown" list="hometown-suggestions" value="${escapeHtml(m.hometown)}" /></td>
          <td><input type="text" class="inline-input batch-education" list="education-suggestions" placeholder="Trình độ học vấn" value="${escapeHtml(educationText)}" /></td>
          <td>
            <select class="inline-select batch-political-theory">
              <option value="">-- Chưa cập nhật --</option>
              ${POLITICAL_THEORY_LEVELS.map(lv => `<option value="${lv}" ${politicalTheoryText === lv ? 'selected' : ''}>${lv}</option>`).join('')}
            </select>
          </td>
          <td><input type="text" class="inline-input batch-occupation" list="occupation-suggestions" placeholder="Nghề nghiệp" value="${escapeHtml(occupationText)}" /></td>
          <td>
            <select class="inline-select batch-role">
              ${HOI_ROLES.map(r => `<option value="${r}" ${m.role === r ? 'selected' : ''}>${r}</option>`).join('')}
            </select>
          </td>
          <td>
            <div class="unit-cell-box">
              ${renderHoiUnitSummaryHtml(m.unitConfig)}
              <button type="button" class="btn-open-unit-dialog" onclick="openUnitModalForMember('${m.id}', 'hoi')" title="Đổi đơn vị">🕊️ Đổi đơn vị</button>
            </div>
          </td>
          <td>
            <button type="button" class="icon-btn delete" title="Xóa & đôn mã" onclick="deleteSingleMember('hoi', '${m.id}')">🗑</button>
          </td>
        </tr>
      `;
    }

    return `
      <tr class="${isChecked ? 'selected-row' : ''}">
        <td><input type="checkbox" ${isChecked ? 'checked' : ''} onchange="toggleSelectRow('hoi', '${m.id}', this.checked)" /></td>
        <td>${index + 1}</td>
        <td><span class="code-badge hoi">${escapeHtml(m.code)}</span></td>
        <td>
          <div class="member-name-cell">
            <img src="${escapeHtml(avatarSrc)}" alt="Avatar" class="member-avatar" onerror="this.src='assets/images/HoiVien.png'" />
            <div>
              <span class="member-name-text">${escapeHtml(m.name)}</span>
              ${linkedDoanCode ? `<span class="sync-pill" title="Đoàn viên Chi đoàn KP9 đồng bộ sang Chi hội">${escapeHtml(linkedDoanCode)}</span>` : ''}
            </div>
          </div>
        </td>
        <td>
          <div>${escapeHtml(m.dob)}</div>
          ${age !== null ? `<div class="text-muted" style="font-size:11px;">(${age} tuổi)</div>` : ''}
        </td>
        <td><span class="phone-pill">📞 ${escapeHtml(m.phone || 'Chưa có')}</span></td>
        <td><span class="cccd-pill">${escapeHtml(m.cccd)}</span></td>
        <td>${escapeHtml(birthPlaceText)}</td>
        <td>${escapeHtml(m.hometown)}</td>
        <td>${educationText ? escapeHtml(educationText) : '<span class="text-muted">Chưa cập nhật</span>'}</td>
        <td>${renderPoliticalTheoryBadgeHtml(politicalTheoryText)}</td>
        <td>${occupationText ? escapeHtml(occupationText) : '<span class="text-muted">Chưa cập nhật</span>'}</td>
        <td><span class="role-badge ${getRoleBadgeClass(m.role)}">${escapeHtml(m.role)}</span></td>
        <td>
          <div class="unit-cell-box">
            ${renderHoiUnitSummaryHtml(m.unitConfig)}
            <button type="button" class="btn-open-unit-dialog" onclick="openUnitModalForMember('${m.id}', 'hoi')" title="Xem & chỉnh sửa Chi hội trực thuộc 168 đơn vị cấp xã">🕊️ Chi tiết</button>
          </div>
        </td>
        <td>
          <div class="row-actions">
            <button type="button" class="icon-btn edit" title="Sửa" onclick="openMemberModal('hoi', '${m.id}')">✎</button>
            <button type="button" class="icon-btn edit" title="Chi hội trực thuộc" onclick="openUnitModalForMember('${m.id}', 'hoi')">🕊️</button>
            <button type="button" class="icon-btn delete" title="Xóa" onclick="deleteSingleMember('hoi', '${m.id}')">🗑</button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

function renderUnitSummaryHtml(uCfg) {
  const cfg = normalizeUnitConfig(uCfg);
  const u1 = cfg.unit1;
  const tiers2 = cfg.unit2.tiers.filter(Boolean);

  let html = `
    <div class="unit-mini-tag">
      <strong>[1] Đoàn ${escapeHtml(u1.wardName)}:</strong> ${escapeHtml(u1.chiDoan)}
    </div>
  `;

  if (cfg.count === 2 && tiers2.length > 0) {
    const topTier = tiers2[0];
    const lastTier = tiers2[tiers2.length - 1];
    const summary2 = tiers2.length === 1
      ? escapeHtml(topTier)
      : tiers2.length === 2
        ? `<strong>[2] ${escapeHtml(topTier)}:</strong> ${escapeHtml(lastTier)}`
        : `<strong>[2] ${escapeHtml(topTier)}:</strong> &hellip; &rarr; ${escapeHtml(lastTier)}`;

    html += `<div class="unit-mini-tag school">${summary2}</div>`;
  }
  return html;
}

function formatUnitSearchString(uCfg) {
  const cfg = normalizeUnitConfig(uCfg);
  let s = `Đoàn ${cfg.unit1.wardName} ${cfg.unit1.chiDoan}`;
  if (cfg.count === 2) {
    s += ' ' + cfg.unit2.tiers.join(' ');
  }
  return s;
}

// ==========================================================================
// QUẢN LÝ ẢNH ĐẠI DIỆN (NÉN + INDEXEDDB) & MODAL THÊM / SỬA ĐOÀN VIÊN - HỘI VIÊN
// ==========================================================================
function clearPendingMemberAvatar() {
  pendingMemberAvatarBlob = null;
  pendingMemberAvatarName = '';
  if (pendingMemberAvatarPreviewUrl) {
    try { URL.revokeObjectURL(pendingMemberAvatarPreviewUrl); } catch (e) {}
    pendingMemberAvatarPreviewUrl = '';
  }
}

function updateMemberAvatarStatusHint(text = '', isSaved = false) {
  const el = document.getElementById('form-avatar-status');
  if (!el) return;
  el.textContent = text || 'Ảnh tải lên từ máy sẽ tự động nén & lưu bền vững vào IndexedDB.';
  el.classList.toggle('saved-ok', Boolean(isSaved));
}

function setAvatarPreset(preset) {
  clearPendingMemberAvatar();
  const isDoan = document.getElementById('form-member-type').value === 'doan';
  const fallback = isDoan ? 'assets/images/DoanVien.png' : 'assets/images/HoiVien.png';
  const url = preset === 'doan'
    ? 'assets/images/DoanVien.png'
    : (preset === 'hoi' ? 'assets/images/HoiVien.png' : fallback);
  document.getElementById('form-avatar').value = url;
  document.getElementById('form-avatar-preview').src = resolveKp9AssetPath(url, fallback);
  const fileEl = document.getElementById('form-avatar-file');
  if (fileEl) fileEl.value = '';
  updateMemberAvatarStatusHint('Đang sử dụng ảnh mặc định của tổ chức.', false);
}

function onAvatarUrlInput(url) {
  clearPendingMemberAvatar();
  const trimmed = (url || '').trim();
  const preview = document.getElementById('form-avatar-preview');
  const isDoan = document.getElementById('form-member-type').value === 'doan';
  const fallback = isDoan ? 'assets/images/DoanVien.png' : 'assets/images/HoiVien.png';
  preview.src = resolveKp9AssetPath(trimmed || fallback, fallback);
  if (trimmed.startsWith(IDB_AVATAR_PREFIX)) {
    updateMemberAvatarStatusHint('💾 Ảnh chân dung đang lưu an toàn trong IndexedDB.', true);
  } else {
    updateMemberAvatarStatusHint('', false);
  }
}

async function handleAvatarFileSelect(input) {
  if (!input.files || !input.files[0]) return;
  const file = input.files[0];
  if (!file.type.startsWith('image/')) {
    showToast('Vui lòng chọn file hình ảnh hợp lệ!', 'warning');
    input.value = '';
    return;
  }

  try {
    updateMemberAvatarStatusHint('⏳ Đang nén ảnh chân dung...', false);
    const compressed = await compressPortraitImage(file, 400, 0.82);
    clearPendingMemberAvatar();
    pendingMemberAvatarBlob = compressed.blob;
    pendingMemberAvatarName = file.name || 'portrait.webp';
    pendingMemberAvatarPreviewUrl = URL.createObjectURL(compressed.blob);

    document.getElementById('form-avatar-preview').src = pendingMemberAvatarPreviewUrl;
    document.getElementById('form-avatar').value = '';
    const origText = formatDocFileSize(compressed.originalSize);
    const compText = formatDocFileSize(compressed.compressedSize);
    updateMemberAvatarStatusHint(`✅ Đã nén: ${origText} → ${compText} (${compressed.width}x${compressed.height}px) • Sẵn sàng lưu IndexedDB.`, true);
    showToast(`Đã nén ảnh chân dung (${origText} → ${compText})!`, 'success');
  } catch (err) {
    console.warn('Lỗi nén ảnh:', err);
    showToast('Không thể đọc hoặc nén file ảnh này!', 'danger');
    updateMemberAvatarStatusHint('', false);
    input.value = '';
  }
}

function copyHometownToBirthPlace() {
  const hometownVal = document.getElementById('form-hometown')?.value.trim() || '';
  const birthPlaceEl = document.getElementById('form-birthplace');
  if (birthPlaceEl) {
    birthPlaceEl.value = hometownVal || 'TP. Hồ Chí Minh';
    showToast('Đã điền nơi sinh giống quê quán!', 'success');
  }
}

function setMemberFormError(message = '', invalidFieldIds = []) {
  const errBox = document.getElementById('member-form-error');
  ['form-name', 'form-dob', 'form-phone', 'form-cccd', 'form-doan-join-date', 'form-birthplace', 'form-hometown'].forEach(id => {
    document.getElementById(id)?.classList.remove('input-invalid');
  });
  if (Array.isArray(invalidFieldIds)) {
    invalidFieldIds.forEach(id => document.getElementById(id)?.classList.add('input-invalid'));
  }
  if (!errBox) return;
  if (message) {
    errBox.textContent = `⚠️ ${message}`;
    errBox.style.display = 'block';
  } else {
    errBox.textContent = '';
    errBox.style.display = 'none';
  }
}

function validateMemberModalDatesLive() {
  const type = document.getElementById('form-member-type')?.value || 'doan';
  if (type !== 'doan') {
    setMemberFormError('');
    return;
  }
  const dob = document.getElementById('form-dob')?.value.trim() || '';
  const joinDate = document.getElementById('form-doan-join-date')?.value.trim() || '';
  const dobParsed = parseStrictVnDate(dob);
  const joinParsed = parseStrictVnDate(joinDate);
  if (dobParsed && joinParsed && joinParsed.dateObj.getTime() <= dobParsed.dateObj.getTime()) {
    const msg = joinParsed.dateObj.getTime() < dobParsed.dateObj.getTime()
      ? `Ngày vào Đoàn (${joinDate}) không được nhỏ hơn ngày sinh (${dob})!`
      : `Ngày vào Đoàn (${joinDate}) phải lớn hơn ngày sinh (${dob})!`;
    setMemberFormError(msg, ['form-doan-join-date', 'form-dob']);
  } else {
    setMemberFormError('');
  }
}

function openMemberModal(type, memberId = '') {
  const modal = document.getElementById('member-modal');
  const header = document.getElementById('member-modal-header');
  const logo = document.getElementById('member-modal-logo');
  const title = document.getElementById('member-modal-title');
  const roleSelect = document.getElementById('form-role');
  const unitSection = document.getElementById('form-doan-unit-section');
  const formUnitTitle = document.getElementById('form-unit-title');
  const formUnitBtn = document.getElementById('form-unit-btn');
  const joinDateGroup = document.getElementById('form-group-doan-join-date');
  const hoiSyncWrap = document.getElementById('form-hoi-sync-wrap');
  const cardNumberEl = document.getElementById('form-card-number');
  const activityStatusEl = document.getElementById('form-activity-status');
  const isHoiMemberEl = document.getElementById('form-is-hoi-member');
  const dataConsentEl = document.getElementById('form-data-consent');
  const avatarPreview = document.getElementById('form-avatar-preview');
  const avatarInput = document.getElementById('form-avatar');

  setMemberFormError('');
  document.getElementById('form-member-type').value = type;
  document.getElementById('form-member-id').value = memberId;
  currentUnitModalContext.memberType = type;

  const isDoan = type === 'doan';
  const roles = isDoan ? DOAN_ROLES : HOI_ROLES;
  roleSelect.innerHTML = roles.map(r => `<option value="${r}">${r}</option>`).join('');

  header.classList.toggle('hoi-header', !isDoan);
  avatarPreview.classList.toggle('hoi-avatar', !isDoan);
  logo.src = isDoan ? 'assets/images/Huy_Hiệu_Đoàn.png' : 'assets/images/HoiLHTN.png';
  document.getElementById('label-member-code').textContent = isDoan ? 'Mã Đoàn viên (Tự động)' : 'Mã Hội viên (Tự động)';
  document.getElementById('label-member-name').innerHTML = isDoan ? 'Tên Đoàn viên <span class="req">*</span>' : 'Tên Hội viên <span class="req">*</span>';

  unitSection.style.display = isDoan ? 'block' : 'none';
  if (formUnitTitle) {
    formUnitTitle.textContent = '🏛️ Đơn vị hoạt động';
  }
  if (formUnitBtn) {
    formUnitBtn.textContent = 'Chọn đơn vị';
  }
  if (joinDateGroup) joinDateGroup.style.display = isDoan ? 'block' : 'none';
  if (hoiSyncWrap) hoiSyncWrap.style.display = isDoan ? 'block' : 'none';

  const list = isDoan ? doanMembers : hoiMembers;
  const existing = memberId ? list.find(m => m.id === memberId) : null;
  clearPendingMemberAvatar();
  const avatarFileEl = document.getElementById('form-avatar-file');
  if (avatarFileEl) avatarFileEl.value = '';

  if (existing) {
    title.textContent = isDoan ? `Sửa Đoàn viên (${existing.code})` : `Sửa Hội viên (${existing.code})`;
    document.getElementById('form-code').value = existing.code;
    if (cardNumberEl) cardNumberEl.value = existing.cardNumber || '';
    if (activityStatusEl) activityStatusEl.value = existing.activityStatus || 'Đang sinh hoạt';
    if (isHoiMemberEl) isHoiMemberEl.checked = Boolean(existing.isHoiMember);
    if (dataConsentEl) dataConsentEl.checked = Boolean(existing.dataConsent);
    document.getElementById('form-name').value = existing.name;
    document.getElementById('form-dob').value = existing.dob;
    document.getElementById('form-phone').value = existing.phone || '';
    document.getElementById('form-cccd').value = existing.cccd;
    document.getElementById('form-birthplace').value = existing.birthPlace || existing.hometown || '';
    document.getElementById('form-hometown').value = existing.hometown;
    document.getElementById('form-education').value = existing.education || '';
    document.getElementById('form-occupation').value = existing.occupation || '';
    document.getElementById('form-political-theory').value = normalizePoliticalTheory(existing.politicalTheory);
    document.getElementById('form-role').value = existing.role;

    const fallback = isDoan ? 'assets/images/DoanVien.png' : 'assets/images/HoiVien.png';
    const currentAvatar = existing.avatar || fallback;
    avatarInput.value = currentAvatar;
    avatarPreview.src = resolveKp9AssetPath(currentAvatar, fallback);
    if (currentAvatar.startsWith(IDB_AVATAR_PREFIX)) {
      updateMemberAvatarStatusHint('💾 Ảnh chân dung đã được nén và lưu an toàn trong IndexedDB.', true);
    } else {
      updateMemberAvatarStatusHint('', false);
    }

    if (isDoan) {
      document.getElementById('form-doan-join-date').value = existing.doanJoinDate || '';
      currentUnitModalContext.tempConfig = normalizeUnitConfig(JSON.parse(JSON.stringify(existing.unitConfig)));
    } else {
      currentUnitModalContext.tempConfig = normalizeHoiUnitConfig(JSON.parse(JSON.stringify(existing.unitConfig)));
    }
    updateFormUnitPreviewText();
  } else {
    title.textContent = isDoan ? 'Thêm Đoàn viên Khu phố 9' : 'Thêm Hội viên Khu phố 9';
    document.getElementById('form-code').value = getNextMemberCode(type);
    if (cardNumberEl) cardNumberEl.value = '';
    if (activityStatusEl) activityStatusEl.value = 'Đang sinh hoạt';
    if (isHoiMemberEl) isHoiMemberEl.checked = false;
    if (dataConsentEl) dataConsentEl.checked = false;
    document.getElementById('form-name').value = '';
    document.getElementById('form-dob').value = '26/03/2005';
    document.getElementById('form-phone').value = '';
    document.getElementById('form-cccd').value = '';
    document.getElementById('form-birthplace').value = 'TP. Hồ Chí Minh';
    document.getElementById('form-hometown').value = 'Phường Phú Thọ, TP. Hồ Chí Minh';
    document.getElementById('form-education').value = '';
    document.getElementById('form-occupation').value = '';
    document.getElementById('form-political-theory').value = '';
    document.getElementById('form-role').value = isDoan ? 'Đoàn viên' : 'Hội viên';

    const defaultAvatar = isDoan ? 'assets/images/DoanVien.png' : 'assets/images/HoiVien.png';
    avatarInput.value = defaultAvatar;
    avatarPreview.src = resolveKp9AssetPath(defaultAvatar, defaultAvatar);
    updateMemberAvatarStatusHint('', false);

    if (isDoan) {
      document.getElementById('form-doan-join-date').value = '';
      currentUnitModalContext.tempConfig = {
        count: 1,
        unit1: { wardName: 'Phường Phú Thọ', chiDoan: KP9_CONFIG.doanName },
        unit2: getDefaultUnitConfig().unit2
      };
    } else {
      currentUnitModalContext.tempConfig = getDefaultHoiUnitConfig();
    }
    updateFormUnitPreviewText();
  }

  modal.classList.add('open');
}

function closeMemberModal() {
  clearPendingMemberAvatar();
  setMemberFormError('');
  document.getElementById('member-modal')?.classList.remove('open');
}

function updateFormUnitPreviewText() {
  const isHoi = currentUnitModalContext.memberType === 'hoi';
  const previewEl = document.getElementById('form-unit-preview-text');
  if (!previewEl) return;

  if (isHoi) {
    const cfg = normalizeHoiUnitConfig(currentUnitModalContext.tempConfig);
    previewEl.innerHTML = `Chi hội trực thuộc: <strong>Ủy ban Hội LHTN ${escapeHtml(cfg.unit1.wardName)}</strong> &rarr; <strong>${escapeHtml(cfg.unit1.chiDoan)}</strong>`;
    return;
  }

  const cfg = normalizeUnitConfig(currentUnitModalContext.tempConfig);
  if (cfg.count === 1) {
    previewEl.innerHTML = `1 đơn vị: Đoàn ${escapeHtml(cfg.unit1.wardName)} &rarr; ${escapeHtml(cfg.unit1.chiDoan)}`;
  } else {
    const t2 = cfg.unit2.tiers.filter(Boolean);
    previewEl.innerHTML = `2 đơn vị: [1] Đoàn ${escapeHtml(cfg.unit1.wardName)} &bull; [2] ${escapeHtml(t2[0] || '')} &rarr; ${escapeHtml(t2[t2.length - 1] || '')}`;
  }
}

async function handleMemberFormSubmit(e) {
  e.preventDefault();
  setMemberFormError('');

  const type = document.getElementById('form-member-type').value;
  const memberId = document.getElementById('form-member-id').value;
  const isDoan = type === 'doan';

  const name = document.getElementById('form-name').value.trim();
  const dob = document.getElementById('form-dob').value.trim();
  const phone = normalizePhoneNumber(document.getElementById('form-phone').value);
  const cccd = document.getElementById('form-cccd').value.trim();
  const hometown = document.getElementById('form-hometown').value.trim();
  const birthPlace = document.getElementById('form-birthplace').value.trim() || hometown;
  const education = document.getElementById('form-education')?.value.trim() || '';
  const occupation = document.getElementById('form-occupation')?.value.trim() || '';
  const politicalTheory = normalizePoliticalTheory(document.getElementById('form-political-theory')?.value);
  const role = document.getElementById('form-role').value;
  const cardNumber = (document.getElementById('form-card-number')?.value || '').trim();
  const activityStatus = document.getElementById('form-activity-status')?.value || 'Đang sinh hoạt';
  const isHoiMember = isDoan ? Boolean(document.getElementById('form-is-hoi-member')?.checked) : true;
  const dataConsent = Boolean(document.getElementById('form-data-consent')?.checked);
  const fallbackAvatar = isDoan ? 'assets/images/DoanVien.png' : 'assets/images/HoiVien.png';
  const rawAvatar = document.getElementById('form-avatar').value.trim();
  let avatar = rawAvatar || fallbackAvatar;
  let doanJoinDate = isDoan ? (document.getElementById('form-doan-join-date').value.trim() || '') : '';

  if (!dataConsent) {
    const msg = 'Vui lòng đánh dấu xác nhận sự đồng ý của chủ thể dữ liệu (hoặc người giám hộ) theo quy định bảo vệ dữ liệu cá nhân!';
    setMemberFormError(msg, ['form-data-consent']);
    showToast(msg, 'danger');
    return;
  }

  if (rawAvatar && !rawAvatar.startsWith(IDB_AVATAR_PREFIX) && !sanitizeExternalUrl(rawAvatar, { allowRelative: true, allowDataImage: true, allowBlob: true })) {
    const msg = 'Đường dẫn ảnh đại diện không hợp lệ (chỉ chấp nhận https://, http:// hoặc ảnh tải từ máy)!';
    setMemberFormError(msg, ['form-avatar']);
    showToast(msg, 'danger');
    return;
  }

  if (!name) {
    const msg = 'Vui lòng nhập đầy đủ Họ và tên!';
    setMemberFormError(msg, ['form-name']);
    showToast(msg, 'danger');
    return;
  }

  const dobParsed = parseStrictVnDate(dob);
  if (!dobParsed) {
    const msg = 'Ngày sinh không hợp lệ (định dạng chuẩn DD/MM/YYYY)!';
    setMemberFormError(msg, ['form-dob']);
    showToast(msg, 'danger');
    return;
  }

  if (phone && !/^\d{9,11}$/.test(phone)) {
    const msg = 'Số điện thoại phải gồm từ 9 đến 11 chữ số!';
    setMemberFormError(msg, ['form-phone']);
    showToast(msg, 'danger');
    return;
  }

  if (!/^\d{12}$/.test(cccd)) {
    const msg = 'Số CCCD phải gồm đúng 12 chữ số!';
    setMemberFormError(msg, ['form-cccd']);
    showToast(msg, 'danger');
    return;
  }

  if (!birthPlace || !hometown) {
    const msg = 'Vui lòng nhập đầy đủ Nơi sinh và Quê quán!';
    setMemberFormError(msg, [!birthPlace ? 'form-birthplace' : '', !hometown ? 'form-hometown' : ''].filter(Boolean));
    showToast(msg, 'danger');
    return;
  }

  // Kiểm tra ngày vào Đoàn & tuổi theo Điều lệ Đoàn TNCS Hồ Chí Minh
  if (isDoan) {
    const today = new Date();
    let currentAge = today.getFullYear() - dobParsed.year;
    if (today.getMonth() + 1 < dobParsed.month || (today.getMonth() + 1 === dobParsed.month && today.getDate() < dobParsed.day)) {
      currentAge -= 1;
    }

    if (currentAge < 15) {
      const msg = `Tuổi hiện tại là ${currentAge} tuổi (chưa đủ 15 tuổi theo quy định kết nạp của Điều lệ Đoàn TNCS Hồ Chí Minh)!`;
      setMemberFormError(msg, ['form-dob']);
      showToast(msg, 'danger');
      return;
    }

    let autoFilledJoinDate = false;
    if (!doanJoinDate) {
      // Đoàn viên đủ điều kiện nhưng để trống (quên ngày vào Đoàn): tự đặt 26/03/(năm sinh + 15)
      doanJoinDate = `26/03/${dobParsed.year + 15}`;
      autoFilledJoinDate = true;
    }

    const joinParsed = parseStrictVnDate(doanJoinDate);
    if (!joinParsed) {
      const msg = 'Ngày kết nạp Đoàn không hợp lệ (định dạng chuẩn DD/MM/YYYY)!';
      setMemberFormError(msg, ['form-doan-join-date']);
      showToast(msg, 'danger');
      return;
    }
    if (joinParsed.dateObj.getTime() <= dobParsed.dateObj.getTime()) {
      const msg = joinParsed.dateObj.getTime() < dobParsed.dateObj.getTime()
        ? `Ngày vào Đoàn (${doanJoinDate}) không được nhỏ hơn ngày sinh (${dob})!`
        : `Ngày vào Đoàn (${doanJoinDate}) phải lớn hơn ngày sinh (${dob})!`;
      setMemberFormError(msg, ['form-doan-join-date', 'form-dob']);
      showToast(msg, 'danger');
      return;
    }

    if (!autoFilledJoinDate) {
      if (joinParsed.dateObj.getTime() > today.getTime()) {
        const msg = `Ngày vào Đoàn (${doanJoinDate}) không thể lớn hơn ngày hiện tại!`;
        setMemberFormError(msg, ['form-doan-join-date']);
        showToast(msg, 'danger');
        return;
      }
      let joinAge = joinParsed.year - dobParsed.year;
      if (joinParsed.month < dobParsed.month || (joinParsed.month === dobParsed.month && joinParsed.day < dobParsed.day)) {
        joinAge -= 1;
      }
      if (joinAge < 15 || joinAge > 30) {
        const msg = `Độ tuổi kết nạp Đoàn theo ngày sinh (${dob}) và ngày vào Đoàn (${doanJoinDate}) là ${joinAge} tuổi — không hợp lệ theo Điều lệ Đoàn (phải từ đủ 15 đến không quá 30 tuổi)!`;
        setMemberFormError(msg, ['form-doan-join-date', 'form-dob']);
        showToast(msg, 'danger');
        return;
      }
    }

    if (role !== 'Đoàn viên' && currentAge > 35) {
      const msg = `⚠️ Theo Điều lệ Đoàn, Cán bộ Chi đoàn (${role}) không quá 35 tuổi (hiện tại ${currentAge} tuổi). Vui lòng chọn chức vụ khác hoặc kiểm tra lại ngày sinh!`;
      setMemberFormError(msg, ['form-role', 'form-dob']);
      showToast(msg, 'danger');
      return;
    }

    if (currentAge > 30 && activityStatus !== 'Trưởng thành Đoàn') {
      const okOver30 = window.confirm(
        `⚠️ CẢNH BÁO TRƯỞNG THÀNH ĐOÀN (Điều lệ Đoàn TNCS Hồ Chí Minh):\n` +
        `Đoàn viên hiện ${currentAge} tuổi (đã quá 30 tuổi, thuộc diện trưởng thành Đoàn).\n` +
        `Khuyến nghị cập nhật Trạng thái sinh hoạt sang "Trưởng thành Đoàn".\n\nBạn vẫn muốn tiếp tục lưu hồ sơ này?`
      );
      if (!okOver30) return;
    }

    // Kiểm tra điều kiện bầu Ủy viên BCH Chi đoàn (Chi đoàn có từ 9 đoàn viên trở lên)
    if (role === 'Ủy viên ban chấp hành') {
      const projectedCount = memberId ? doanMembers.length : (doanMembers.length + 1);
      if (projectedCount < 9) {
        const okQuorum = window.confirm(
          `⚠️ CẢNH BÁO THEO ĐIỀU LỆ ĐOÀN TNCS HỒ CHÍ MINH:\n` +
          `Chi đoàn hiện có ${projectedCount} đoàn viên (dưới 9 đoàn viên). Theo Điều lệ Đoàn, Chi đoàn có dưới 9 đoàn viên không bầu Ban Chấp hành mà chỉ bầu Bí thư và Phó Bí thư.\n\nBạn vẫn muốn gán chức vụ Ủy viên Ban Chấp hành?`
        );
        if (!okQuorum) return;
      }
    }
  }

  // Xác định hồ sơ hiện tại / liên kết để kiểm tra trùng CCCD & trùng SĐT chính xác
  let currentRecord = null;
  let linkedRecord = null;
  if (isDoan) {
    currentRecord = memberId ? doanMembers.find(m => m.id === memberId) : null;
    const dupDoan = doanMembers.find(m => m.cccd === cccd && m.id !== memberId);
    if (dupDoan) {
      const msg = `Số CCCD ${cccd} đã tồn tại ở Đoàn viên ${dupDoan.code} (${dupDoan.name})!`;
      setMemberFormError(msg, ['form-cccd']);
      showToast(msg, 'danger');
      return;
    }
    const curKey = currentRecord?.personKey || '';
    const oldCccd = currentRecord?.cccd || '';
    linkedRecord = hoiMembers.find(hv =>
      (curKey && hv.personKey === curKey) ||
      (oldCccd && hv.cccd === oldCccd) ||
      hv.cccd === cccd
    );
  } else {
    currentRecord = memberId ? hoiMembers.find(m => m.id === memberId) : hoiMembers.find(m => m.cccd === cccd);
    if (memberId) {
      const dupHoi = hoiMembers.find(m => m.cccd === cccd && m.id !== memberId);
      if (dupHoi) {
        const msg = `Số CCCD ${cccd} đã tồn tại ở Hội viên ${dupHoi.code} (${dupHoi.name})!`;
        setMemberFormError(msg, ['form-cccd']);
        showToast(msg, 'danger');
        return;
      }
    }
    const curKey = currentRecord?.personKey || '';
    const oldCccd = currentRecord?.cccd || '';
    linkedRecord = doanMembers.find(dv =>
      (curKey && dv.personKey === curKey) ||
      (oldCccd && dv.cccd === oldCccd) ||
      dv.cccd === cccd
    );
    if (linkedRecord && linkedRecord.doanJoinDate) {
      const linkedJoinParsed = parseStrictVnDate(linkedRecord.doanJoinDate);
      if (linkedJoinParsed && dobParsed.dateObj.getTime() >= linkedJoinParsed.dateObj.getTime()) {
        const msg = `Ngày sinh (${dob}) không thể lớn hơn hoặc bằng ngày vào Đoàn (${linkedRecord.doanJoinDate}) của Đoàn viên liên kết ${linkedRecord.code}!`;
        setMemberFormError(msg, ['form-dob']);
        showToast(msg, 'danger');
        return;
      }
    }
  }

  // Kiểm tra trùng Số điện thoại trong toàn bộ Đoàn viên & Hội viên (trừ bản ghi hiện tại và bản ghi liên kết 2 chiều)
  if (phone) {
    const dupPhone = findDuplicatePhoneMember(phone, {
      excludeId: currentRecord?.id || memberId || '',
      excludePersonKey: currentRecord?.personKey || linkedRecord?.personKey || '',
      excludeCccds: [cccd, currentRecord?.cccd, linkedRecord?.cccd].filter(Boolean)
    });
    if (dupPhone) {
      const orgLabel = dupPhone.listType === 'doan' ? 'Đoàn viên' : 'Hội viên';
      const msg = `Số điện thoại ${phone} đã tồn tại ở ${orgLabel} ${dupPhone.member.code} (${dupPhone.member.name})!`;
      setMemberFormError(msg, ['form-phone']);
      showToast(msg, 'danger');
      return;
    }
  }

  // Lưu ảnh chân dung nén vào IndexedDB nếu người dùng vừa chọn từ máy
  const seedHint = currentRecord?.personKey || `p-${cccd}`;
  if (pendingMemberAvatarBlob) {
    avatar = await persistAvatarBlobForMember(
      pendingMemberAvatarBlob,
      pendingMemberAvatarName || 'portrait.webp',
      seedHint
    );
  } else if (avatar.startsWith('data:image/')) {
    const rawBlob = dataUrlToBlob(avatar);
    if (rawBlob) {
      const compressed = await compressPortraitImage(rawBlob, 400, 0.82);
      avatar = await persistAvatarBlobForMember(compressed.blob, 'portrait.webp', seedHint);
    }
  }

  if (isDoan) {
    if (memberId) {
      const idx = doanMembers.findIndex(m => m.id === memberId);
      if (idx !== -1) {
        const oldCccd = doanMembers[idx].cccd;
        const pKey = doanMembers[idx].personKey || `p-${oldCccd}`;
        doanMembers[idx] = {
          ...doanMembers[idx],
          personKey: pKey,
          cardNumber,
          activityStatus,
          isHoiMember,
          dataConsent: true,
          dataConsentAt: doanMembers[idx].dataConsentAt || new Date().toISOString(),
          name,
          dob,
          phone,
          doanJoinDate,
          avatar,
          cccd,
          birthPlace,
          hometown,
          education,
          politicalTheory,
          occupation,
          role,
          unitConfig: normalizeUnitConfig(JSON.parse(JSON.stringify(currentUnitModalContext.tempConfig)))
        };
        const linkedHoi = hoiMembers.find(
          hv => hv.personKey === pKey || hv.cccd === oldCccd || hv.cccd === cccd
        );
        if (linkedHoi && isHoiMember) {
          linkedHoi.personKey = pKey;
          linkedHoi.cardNumber = cardNumber || linkedHoi.cardNumber || '';
          linkedHoi.activityStatus = activityStatus;
          linkedHoi.name = name;
          linkedHoi.dob = dob;
          linkedHoi.birthPlace = birthPlace;
          linkedHoi.hometown = hometown;
          linkedHoi.education = education;
          linkedHoi.politicalTheory = politicalTheory;
          linkedHoi.occupation = occupation;
          linkedHoi.cccd = cccd;
          linkedHoi.phone = phone;
          linkedHoi.avatar = avatar;
        }
        syncAllDoanIntoHoi();
        showToast(
          isHoiMember
            ? `Đã cập nhật ${doanMembers[idx].code} - ${name} (đồng bộ sang Hội viên).`
            : `Đã cập nhật ${doanMembers[idx].code} - ${name}.`,
          'success'
        );
      }
    } else {
      const pKey = `p-${cccd}-${Date.now()}`;
      const newItem = {
        id: `dv-${Date.now()}`,
        personKey: pKey,
        cardNumber,
        activityStatus,
        isHoiMember,
        dataConsent: true,
        dataConsentAt: new Date().toISOString(),
        code: getNextMemberCode('doan'),
        name,
        dob,
        phone,
        doanJoinDate,
        avatar,
        cccd,
        birthPlace,
        hometown,
        education,
        politicalTheory,
        occupation,
        role,
        unitConfig: normalizeUnitConfig(JSON.parse(JSON.stringify(currentUnitModalContext.tempConfig)))
      };
      doanMembers.push(newItem);
      syncAllDoanIntoHoi();
      showToast(
        isHoiMember
          ? `Đã thêm ${newItem.code} - ${name} vào cả Chi đoàn & Chi hội KP9!`
          : `Đã thêm ${newItem.code} - ${name} vào danh sách Chi đoàn KP9!`,
        'success'
      );
    }
  } else {
    const hoiUnitCfg = normalizeHoiUnitConfig(currentUnitModalContext.tempConfig);
    if (memberId) {
      const idx = hoiMembers.findIndex(m => m.id === memberId);
      if (idx !== -1) {
        const oldCccd = hoiMembers[idx].cccd;
        hoiMembers[idx] = {
          ...hoiMembers[idx],
          cardNumber,
          activityStatus,
          dataConsent: true,
          dataConsentAt: hoiMembers[idx].dataConsentAt || new Date().toISOString(),
          name,
          dob,
          phone,
          avatar,
          cccd,
          birthPlace,
          hometown,
          education,
          politicalTheory,
          occupation,
          role,
          unitConfig: hoiUnitCfg
        };
        syncEditedHoiBackToDoan(hoiMembers[idx], oldCccd);
        syncAllDoanIntoHoi();
        showToast(`Đã cập nhật ${hoiMembers[idx].code} - ${name}.`, 'success');
      }
    } else {
      const existingByCccd = hoiMembers.find(m => m.cccd === cccd);
      if (existingByCccd) {
        existingByCccd.cardNumber = cardNumber || existingByCccd.cardNumber || '';
        existingByCccd.activityStatus = activityStatus;
        existingByCccd.dataConsent = true;
        existingByCccd.dataConsentAt = existingByCccd.dataConsentAt || new Date().toISOString();
        existingByCccd.name = name;
        existingByCccd.dob = dob;
        existingByCccd.phone = phone;
        existingByCccd.avatar = avatar;
        existingByCccd.birthPlace = birthPlace;
        existingByCccd.hometown = hometown;
        existingByCccd.education = education;
        existingByCccd.politicalTheory = politicalTheory;
        existingByCccd.occupation = occupation;
        existingByCccd.role = role;
        existingByCccd.unitConfig = hoiUnitCfg;
        syncEditedHoiBackToDoan(existingByCccd, cccd);
        syncAllDoanIntoHoi();
        showToast(`Thành viên (${existingByCccd.code}) đã có trong danh sách, đã cập nhật tránh trùng lặp!`, 'warning');
      } else {
        const newHoi = {
          id: `hv-${Date.now()}`,
          personKey: `p-${cccd}-${Date.now()}`,
          cardNumber,
          activityStatus,
          dataConsent: true,
          dataConsentAt: new Date().toISOString(),
          code: getNextMemberCode('hoi'),
          name,
          dob,
          phone,
          avatar,
          cccd,
          birthPlace,
          hometown,
          education,
          politicalTheory,
          occupation,
          role,
          unitConfig: hoiUnitCfg
        };
        hoiMembers.push(newHoi);
        autoSyncMemberCodes('hoi');
        showToast(`Đã thêm ${newHoi.code} - ${name}.`, 'success');
      }
    }
  }

  saveDataToStorage();
  await cleanupUnusedAvatarsInDb();
  closeMemberModal();
  renderAllViews();
}

// ==========================================================================
// SỬA DANH SÁCH TRỰC TIẾP TRÊN BẢNG (BATCH INLINE EDIT)
// ==========================================================================
function toggleBatchEdit(type) {
  if (batchEditState[type]) {
    cancelBatchEdit(type);
    return;
  }

  batchEditState[type] = true;
  if (type === 'doan') {
    batchEditState.doanBackup = JSON.parse(JSON.stringify(doanMembers));
    batchEditState.hoiBackup = JSON.parse(JSON.stringify(hoiMembers));
    document.getElementById('batch-banner-doan').classList.add('active');
    document.getElementById('btn-batch-doan').classList.add('active');
    renderDoanTable();
  } else {
    batchEditState.hoiBackup = JSON.parse(JSON.stringify(hoiMembers));
    batchEditState.doanBackup = JSON.parse(JSON.stringify(doanMembers));
    document.getElementById('batch-banner-hoi').classList.add('active');
    document.getElementById('btn-batch-hoi').classList.add('active');
    renderHoiTable();
  }
}

function collectInlineInputsToMemory(type) {
  const tbodyId = type === 'doan' ? 'tbody-doan' : 'tbody-hoi';
  const list = type === 'doan' ? doanMembers : hoiMembers;
  const rows = document.querySelectorAll(`#${tbodyId} tr[data-id]`);

  rows.forEach(row => {
    const id = row.getAttribute('data-id');
    const item = list.find(m => m.id === id);
    if (!item) return;

    const oldCccd = item.cccd;
    const nameVal = row.querySelector('.batch-name')?.value.trim();
    const dobVal = row.querySelector('.batch-dob')?.value.trim();
    const phoneVal = row.querySelector('.batch-phone')?.value.trim();
    const joinDateVal = row.querySelector('.batch-doan-join-date')?.value.trim();
    const birthPlaceVal = row.querySelector('.batch-birthplace')?.value.trim();
    const hometownVal = row.querySelector('.batch-hometown')?.value.trim();
    const educationVal = row.querySelector('.batch-education')?.value.trim();
    const politicalTheoryVal = row.querySelector('.batch-political-theory')?.value;
    const occupationVal = row.querySelector('.batch-occupation')?.value.trim();
    const cccdVal = row.querySelector('.batch-cccd')?.value.trim();
    const roleVal = row.querySelector('.batch-role')?.value;

    if (nameVal !== undefined) item.name = nameVal;
    if (dobVal) item.dob = dobVal;
    if (phoneVal !== undefined) item.phone = normalizePhoneNumber(phoneVal);
    if (joinDateVal !== undefined && type === 'doan') item.doanJoinDate = joinDateVal;
    if (birthPlaceVal !== undefined) item.birthPlace = birthPlaceVal;
    if (hometownVal !== undefined) item.hometown = hometownVal;
    if (educationVal !== undefined) item.education = educationVal;
    if (politicalTheoryVal !== undefined) item.politicalTheory = normalizePoliticalTheory(politicalTheoryVal);
    if (occupationVal !== undefined) item.occupation = occupationVal;
    if (cccdVal !== undefined) item.cccd = cccdVal;
    if (roleVal) item.role = roleVal;

    if (type === 'hoi') {
      syncEditedHoiBackToDoan(item, oldCccd);
    }
  });
}

function addQuickRowInBatch(type) {
  collectInlineInputsToMemory(type);
  const isDoan = type === 'doan';
  const list = isDoan ? doanMembers : hoiMembers;
  const randomCccd = '079205' + String(Math.floor(100000 + Math.random() * 899999));
  const pKey = `p-${randomCccd}-${Date.now()}`;

  list.push({
    id: `${type}-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    personKey: pKey,
    code: '',
    name: isDoan ? 'Đoàn viên Mới' : 'Hội viên Mới',
    dob: '26/03/2005',
    phone: '090' + Math.floor(1000000 + Math.random() * 8999999),
    ...(isDoan ? { doanJoinDate: `26/03/${2005 + 15}` } : {}),
    avatar: isDoan ? 'assets/images/DoanVien.png' : 'assets/images/HoiVien.png',
    birthPlace: 'TP. Hồ Chí Minh',
    hometown: 'Phường Phú Thọ, TP. Hồ Chí Minh',
    education: '',
    politicalTheory: '',
    occupation: '',
    cccd: randomCccd,
    role: isDoan ? 'Đoàn viên' : 'Hội viên',
    ...(isDoan ? { unitConfig: { count: 1, unit1: { wardName: 'Phường Phú Thọ', chiDoan: KP9_CONFIG.doanName }, unit2: getDefaultUnitConfig().unit2 } } : { unitConfig: getDefaultHoiUnitConfig() })
  });

  autoSyncMemberCodes(type);
  if (isDoan) renderDoanTable();
  else renderHoiTable();
}

function saveBatchEdit(type) {
  collectInlineInputsToMemory(type);
  const isDoan = type === 'doan';
  const list = isDoan ? doanMembers : hoiMembers;
  const otherList = isDoan ? hoiMembers : doanMembers;
  const seenCccds = new Map();
  const seenPhones = new Map();

  for (const item of list) {
    if (!item.name) {
      showToast(`Họ và tên của mã ${item.code} không được để trống!`, 'danger');
      return;
    }
    const dobParsed = parseStrictVnDate(item.dob);
    if (!dobParsed) {
      showToast(`Ngày sinh của ${item.name} (${item.code}) không hợp lệ (DD/MM/YYYY)!`, 'danger');
      return;
    }
    if (!/^\d{12}$/.test(item.cccd)) {
      showToast(`Số CCCD của ${item.name} (${item.code}) phải đúng 12 chữ số!`, 'danger');
      return;
    }
    if (seenCccds.has(item.cccd)) {
      const prevItem = seenCccds.get(item.cccd);
      showToast(`Số CCCD ${item.cccd} bị trùng giữa ${prevItem.code} và ${item.code}!`, 'danger');
      return;
    }
    seenCccds.set(item.cccd, item);

    const normPhone = normalizePhoneNumber(item.phone);
    item.phone = normPhone;
    if (normPhone) {
      if (!/^\d{9,11}$/.test(normPhone)) {
        showToast(`Số điện thoại của ${item.name} (${item.code}) phải gồm 9–11 chữ số!`, 'danger');
        return;
      }
      if (seenPhones.has(normPhone)) {
        const prevItem = seenPhones.get(normPhone);
        showToast(`Số điện thoại ${normPhone} bị trùng giữa ${prevItem.code} (${prevItem.name}) và ${item.code} (${item.name})!`, 'danger');
        return;
      }
      seenPhones.set(normPhone, item);

      const dupOther = otherList.find(m =>
        normalizePhoneNumber(m.phone) === normPhone &&
        !(item.personKey && m.personKey === item.personKey) &&
        m.cccd !== item.cccd
      );
      if (dupOther) {
        const otherLabel = isDoan ? 'Hội viên' : 'Đoàn viên';
        showToast(`Số điện thoại ${normPhone} của ${item.code} đã trùng với ${otherLabel} ${dupOther.code} (${dupOther.name})!`, 'danger');
        return;
      }
    }

    if (isDoan) {
      const today = new Date();
      let curAge = today.getFullYear() - dobParsed.year;
      if (today.getMonth() + 1 < dobParsed.month || (today.getMonth() + 1 === dobParsed.month && today.getDate() < dobParsed.day)) {
        curAge -= 1;
      }
      if (curAge < 15) {
        showToast(`${item.name} (${item.code}) hiện ${curAge} tuổi (chưa đủ 15 tuổi theo Điều lệ Đoàn)!`, 'danger');
        return;
      }
      if (item.role && item.role !== 'Đoàn viên' && curAge > 35) {
        showToast(`Cán bộ Chi đoàn ${item.name} (${item.code}) hiện ${curAge} tuổi, vượt quá giới hạn 35 tuổi!`, 'danger');
        return;
      }
      let joinDateStr = (item.doanJoinDate || '').trim();
      if (!joinDateStr) {
        joinDateStr = `26/03/${dobParsed.year + 15}`;
        item.doanJoinDate = joinDateStr;
      } else {
        const joinParsed = parseStrictVnDate(joinDateStr);
        if (!joinParsed) {
          showToast(`Ngày vào Đoàn của ${item.name} (${item.code}) không hợp lệ (DD/MM/YYYY)!`, 'danger');
          return;
        }
        if (joinParsed.dateObj.getTime() <= dobParsed.dateObj.getTime()) {
          showToast(`Ngày vào Đoàn (${joinDateStr}) của ${item.name} (${item.code}) phải lớn hơn ngày sinh (${item.dob})!`, 'danger');
          return;
        }
        let jAge = joinParsed.year - dobParsed.year;
        if (joinParsed.month < dobParsed.month || (joinParsed.month === dobParsed.month && joinParsed.day < dobParsed.day)) {
          jAge -= 1;
        }
        if (jAge < 15 || jAge > 30) {
          showToast(`Tuổi kết nạp Đoàn (${jAge} tuổi) của ${item.name} (${item.code}) phải từ 15 đến 30 tuổi!`, 'danger');
          return;
        }
      }
    } else {
      const linkedDoan = doanMembers.find(dv => (item.personKey && dv.personKey === item.personKey) || dv.cccd === item.cccd);
      if (linkedDoan && linkedDoan.doanJoinDate) {
        const joinParsed = parseStrictVnDate(linkedDoan.doanJoinDate);
        if (joinParsed && dobParsed.dateObj.getTime() >= joinParsed.dateObj.getTime()) {
          showToast(`Ngày sinh (${item.dob}) của ${item.name} (${item.code}) không thể lớn hơn hoặc bằng ngày vào Đoàn (${linkedDoan.doanJoinDate})!`, 'danger');
          return;
        }
      }
    }
  }

  syncAllDoanIntoHoi();
  batchEditState[type] = false;
  saveDataToStorage();

  if (type === 'doan') {
    document.getElementById('batch-banner-doan').classList.remove('active');
    document.getElementById('btn-batch-doan').classList.remove('active');
  } else {
    document.getElementById('batch-banner-hoi').classList.remove('active');
    document.getElementById('btn-batch-hoi').classList.remove('active');
  }
  renderAllViews();
  showToast('Đã lưu và đồng bộ danh sách Đoàn - Hội Khu phố 9!', 'success');
}

function cancelBatchEdit(type) {
  batchEditState[type] = false;
  if (batchEditState.doanBackup) doanMembers = JSON.parse(JSON.stringify(batchEditState.doanBackup));
  if (batchEditState.hoiBackup) hoiMembers = JSON.parse(JSON.stringify(batchEditState.hoiBackup));

  document.getElementById('batch-banner-doan')?.classList.remove('active');
  document.getElementById('btn-batch-doan')?.classList.remove('active');
  document.getElementById('batch-banner-hoi')?.classList.remove('active');
  document.getElementById('btn-batch-hoi')?.classList.remove('active');
  renderAllViews();
}

// ==========================================================================
// XÓA HỒ SƠ & TỰ ĐỘNG ĐÔN MÃ
// ==========================================================================
function toggleSelectRow(type, id, checked) {
  const set = type === 'doan' ? selectedDoanIds : selectedHoiIds;
  if (checked) set.add(id);
  else set.delete(id);
}

function toggleSelectAll(type, checked) {
  const list = type === 'doan' ? doanMembers : hoiMembers;
  const set = type === 'doan' ? selectedDoanIds : selectedHoiIds;
  set.clear();
  if (checked) list.forEach(m => set.add(m.id));
  if (type === 'doan') renderDoanTable();
  else renderHoiTable();
}

function deleteSingleMember(type, id) {
  if (batchEditState[type]) {
    collectInlineInputsToMemory(type);
  }

  const list = type === 'doan' ? doanMembers : hoiMembers;
  const target = list.find(m => m.id === id);
  if (!target) return;

  const oldCode = target.code;
  const oldName = target.name;

  if (!confirm(`Xóa ${oldCode} - ${oldName}? Các mã phía sau sẽ tự động đôn lên 1 đơn vị.`)) {
    return;
  }

  if (type === 'doan') {
    doanMembers = doanMembers.filter(m => m.id !== id);
    selectedDoanIds.delete(id);
    hoiMembers = hoiMembers.filter(
      hv => !(target.personKey && hv.personKey === target.personKey) && !(target.cccd && hv.cccd === target.cccd)
    );
    autoSyncMemberCodes('doan');
    autoSyncMemberCodes('hoi');
    if (!batchEditState.doan) {
      saveDataToStorage();
      cleanupUnusedAvatarsInDb();
    }
    renderAllViews();
  } else {
    hoiMembers = hoiMembers.filter(m => m.id !== id);
    selectedHoiIds.delete(id);
    doanMembers = doanMembers.filter(
      dv => !(target.personKey && dv.personKey === target.personKey) && !(target.cccd && dv.cccd === target.cccd)
    );
    autoSyncMemberCodes('doan');
    autoSyncMemberCodes('hoi');
    if (!batchEditState.hoi) {
      saveDataToStorage();
      cleanupUnusedAvatarsInDb();
    }
    renderAllViews();
  }

  showToast(`Đã xóa ${oldCode} (${oldName}) và tự động đôn mã danh sách!`, 'warning');
}

function deleteSelectedMembers(type) {
  if (batchEditState[type]) {
    collectInlineInputsToMemory(type);
  }

  const set = type === 'doan' ? selectedDoanIds : selectedHoiIds;
  if (set.size === 0) {
    showToast('Chưa chọn dòng nào để xóa!', 'warning');
    return;
  }

  if (!confirm(`Xóa ${set.size} hồ sơ đã chọn và tự động cập nhật lại thứ tự mã?`)) {
    return;
  }

  if (type === 'doan') {
    const removedItems = doanMembers.filter(m => selectedDoanIds.has(m.id));
    const removedKeys = new Set(removedItems.map(m => m.personKey).filter(Boolean));
    const removedCccds = new Set(removedItems.map(m => m.cccd).filter(Boolean));

    doanMembers = doanMembers.filter(m => !selectedDoanIds.has(m.id));
    hoiMembers = hoiMembers.filter(hv => !removedKeys.has(hv.personKey) && !removedCccds.has(hv.cccd));
    selectedDoanIds.clear();
    document.getElementById('check-all-doan').checked = false;
  } else {
    const removedItems = hoiMembers.filter(m => selectedHoiIds.has(m.id));
    const removedKeys = new Set(removedItems.map(m => m.personKey).filter(Boolean));
    const removedCccds = new Set(removedItems.map(m => m.cccd).filter(Boolean));

    hoiMembers = hoiMembers.filter(m => !selectedHoiIds.has(m.id));
    doanMembers = doanMembers.filter(dv => !removedKeys.has(dv.personKey) && !removedCccds.has(dv.cccd));
    selectedHoiIds.clear();
    document.getElementById('check-all-hoi').checked = false;
  }

  autoSyncMemberCodes('doan');
  autoSyncMemberCodes('hoi');
  if (!batchEditState[type]) {
    saveDataToStorage();
    cleanupUnusedAvatarsInDb();
  }
  renderAllViews();
  showToast('Đã xóa và tự động đôn mã danh sách!', 'success');
}

// ==========================================================================
// HỘP THOẠI ĐƠN VỊ HOẠT ĐỘNG (ĐƠN VỊ 1 & ĐƠN VỊ 2 TỐI ĐA 4 NẤC)
// ==========================================================================
function openUnitModalFromForm() {
  const type = document.getElementById('form-member-type').value || 'doan';
  currentUnitModalContext.mode = 'FORM';
  currentUnitModalContext.memberType = type;
  currentUnitModalContext.memberId = null;

  currentUnitModalContext.tempConfig = type === 'hoi'
    ? normalizeHoiUnitConfig(currentUnitModalContext.tempConfig)
    : normalizeUnitConfig(currentUnitModalContext.tempConfig);

  const memberName = document.getElementById('form-name').value.trim() || 'Hồ sơ mới';
  const memberCode = document.getElementById('form-code').value.trim();
  document.getElementById('unit-modal-subtitle').textContent = `${memberCode} - ${memberName}`;
  populateUnitModalUI();
  document.getElementById('unit-modal').classList.add('open');
}

function openUnitModalForMember(memberId, type = 'doan') {
  const list = type === 'doan' ? doanMembers : hoiMembers;
  const member = list.find(m => m.id === memberId);
  if (!member) return;

  currentUnitModalContext.mode = 'DIRECT_ROW';
  currentUnitModalContext.memberType = type;
  currentUnitModalContext.memberId = memberId;

  currentUnitModalContext.tempConfig = type === 'hoi'
    ? normalizeHoiUnitConfig(JSON.parse(JSON.stringify(member.unitConfig)))
    : normalizeUnitConfig(JSON.parse(JSON.stringify(member.unitConfig)));

  document.getElementById('unit-modal-subtitle').textContent = `${member.code} - ${member.name}`;
  populateUnitModalUI();
  document.getElementById('unit-modal').classList.add('open');
}

function closeUnitModal() {
  document.getElementById('unit-modal')?.classList.remove('open');
}

function populateUnitModalUI() {
  const isHoi = currentUnitModalContext.memberType === 'hoi';
  const cfg = isHoi
    ? normalizeHoiUnitConfig(currentUnitModalContext.tempConfig)
    : normalizeUnitConfig(currentUnitModalContext.tempConfig);
  currentUnitModalContext.tempConfig = cfg;

  const unitModal = document.getElementById('unit-modal');
  const modalHeader = document.getElementById('unit-modal-header');
  const modalLogo = document.getElementById('unit-modal-logo');
  const modalTitle = document.getElementById('unit-modal-title');
  const u1PanelTitle = document.getElementById('u1-panel-title');
  const u1WardLabel = document.getElementById('u1-ward-label');
  const u1ChidoanLabel = document.getElementById('u1-chidoan-label');

  unitModal.classList.toggle('hoi-unit-mode', isHoi);
  if (modalHeader) modalHeader.classList.toggle('hoi-header', isHoi);
  if (modalLogo) modalLogo.src = isHoi ? 'assets/images/HoiLHTN.png' : 'assets/images/Huy_Hiệu_Đoàn.png';
  if (modalTitle) {
    modalTitle.textContent = isHoi
      ? '🕊️ Cơ cấu Đơn vị hoạt động Hội LHTN Việt Nam'
      : '🏛️ Sơ đồ phân tầng Đơn vị hoạt động Đoàn viên';
  }
  if (u1PanelTitle) {
    u1PanelTitle.textContent = isHoi
      ? 'Ủy ban Hội LHTN Phường / Xã / Đặc khu'
      : 'Đơn vị 1: Đoàn Phường / Xã / Đặc khu';
  }
  if (u1WardLabel) {
    u1WardLabel.textContent = isHoi
      ? 'Bước 1: Chọn Ủy ban Hội LHTN trong 168 Phường / Xã / Đặc khu TP.HCM'
      : 'Bước 1: Dò & Click chuột chọn trong 168 Phường / Xã / Đặc khu';
  }
  if (u1ChidoanLabel) {
    u1ChidoanLabel.textContent = isHoi
      ? 'Bước 2: Tên Chi hội trực thuộc (Khu phố / Ấp / Tổ dân phố)'
      : 'Bước 2: Tên Chi đoàn trực thuộc (Khu phố / Ấp / Tổ dân phố)';
  }

  const u1Input = document.getElementById('u1-chidoan');
  if (u1Input) {
    u1Input.placeholder = isHoi
      ? 'VD: Chi hội Khu phố 9 / Chi hội Ấp 2 / Chi hội TDP 3...'
      : 'VD: Chi đoàn Khu phố 9 / Chi đoàn Ấp 2 / Chi đoàn TDP 3...';
    u1Input.value = cfg.unit1.chiDoan || (isHoi ? KP9_CONFIG.hoiName : KP9_CONFIG.doanName);
  }

  document.getElementById('selected-hcm-badge').textContent = isHoi
    ? `Ủy ban Hội LHTN ${cfg.unit1.wardName}`
    : `Đoàn ${cfg.unit1.wardName}`;

  updateUnit1Suggestions(cfg.unit1.wardName);
  renderHcm168List();

  if (!isHoi) {
    setActiveUnitCount(cfg.count);
    updateUnit2ModeButtons();
    renderUnit2DynamicTiers();
  } else {
    cfg.count = 1;
  }

  updateUnitHierarchyPreview();
}

function setActiveUnitCount(count) {
  const cfg = currentUnitModalContext.tempConfig;
  cfg.count = count;

  document.getElementById('btn-unit-count-1').classList.toggle('active', count === 1);
  document.getElementById('btn-unit-count-2').classList.toggle('active', count === 2);
  document.getElementById('unit-panel-2').classList.toggle('disabled-panel', count === 1);
  document.getElementById('u2-status-badge').textContent = count === 2 ? 'Đang bật (2/2)' : 'Đang tắt';

  updateUnitHierarchyPreview();
}

function setHcmFilter(filterKey, btnEl) {
  currentHcmFilter = filterKey;
  document.querySelectorAll('.hcm-region-chip').forEach(b => b.classList.remove('active'));
  if (btnEl) btnEl.classList.add('active');
  renderHcm168List();
}

function renderHcm168List() {
  const grid = document.getElementById('hcm-168-grid');
  if (!grid) return;

  const search = (document.getElementById('hcm-168-search')?.value || '').trim().toLowerCase();
  const selectedWard = currentUnitModalContext.tempConfig?.unit1?.wardName || 'Phường Phú Thọ';

  const filtered = HCM_168_UNITS.filter(item => {
    const matchSearch = !search || item.name.toLowerCase().includes(search);
    let matchFilter = true;
    if (currentHcmFilter === 'PHUONG') matchFilter = item.type === 'PHUONG';
    else if (currentHcmFilter === 'XA') matchFilter = item.type === 'XA';
    else if (currentHcmFilter === 'DACKHU') matchFilter = item.type === 'DACKHU';
    return matchSearch && matchFilter;
  });

  const isHoi = currentUnitModalContext.memberType === 'hoi';
  grid.innerHTML = filtered.map(u => {
    const isSel = u.name === selectedWard;
    const titleText = isHoi ? `Ủy ban Hội LHTN ${escapeHtml(u.name)}` : `Đoàn ${escapeHtml(u.name)}`;
    return `
      <button type="button" class="hcm-unit-item ${isSel ? 'selected' : ''}" onclick="selectHcmUnitByMouse('${escapeHtml(u.name)}')" title="${titleText}">
        ${escapeHtml(u.name)}
      </button>
    `;
  }).join('');
}

function updateUnit1Suggestions(wardName) {
  const dl = document.getElementById('u1-chidoan-list');
  if (!dl) return;
  const isHoi = currentUnitModalContext.memberType === 'hoi';
  const isXa = wardName.startsWith('Xã');
  const isDacKhu = wardName.startsWith('Đặc khu');

  const pfx = isHoi ? 'Chi hội' : 'Chi đoàn';
  let suggestions = [];
  if (wardName === 'Phường Phú Thọ') {
    suggestions.push(`${pfx} Khu phố 9`);
    for (let i = 1; i <= 18; i++) {
      if (i !== 9) suggestions.push(`${pfx} Khu phố ${i}`);
    }
  } else if (isXa) {
    suggestions = [
      `${pfx} Ấp 1`, `${pfx} Ấp 2`, `${pfx} Ấp 3`, `${pfx} Ấp 4`, `${pfx} Ấp 5`,
      `${pfx} Tổ dân phố 1`, `${pfx} Tổ dân phố 2`, `${pfx} Tổ dân phố 3`
    ];
  } else if (isDacKhu) {
    suggestions = [
      `${pfx} Khu dân cư số 1`, `${pfx} Khu dân cư số 2`, `${pfx} Khu dân cư số 3`,
      `${pfx} Tổ dân phố 1`, `${pfx} Tổ dân phố 2`, `${pfx} Ấp 1`
    ];
  } else {
    suggestions = [
      `${pfx} Khu phố 9`, `${pfx} Khu phố 1`, `${pfx} Khu phố 2`, `${pfx} Khu phố 3`, `${pfx} Khu phố 4`, `${pfx} Khu phố 5`,
      `${pfx} Tổ dân phố 1`, `${pfx} Tổ dân phố 2`, `${pfx} Tổ dân phố 3`
    ];
  }

  dl.innerHTML = suggestions.map(s => `<option value="${s}"></option>`).join('');
}

function selectHcmUnitByMouse(unitName) {
  const cfg = currentUnitModalContext.tempConfig;
  const isHoi = currentUnitModalContext.memberType === 'hoi';
  cfg.unit1.wardName = unitName;
  document.getElementById('selected-hcm-badge').textContent = isHoi
    ? `Ủy ban Hội LHTN ${unitName}`
    : `Đoàn ${unitName}`;
  updateUnit1Suggestions(unitName);
  renderHcm168List();
  updateUnitHierarchyPreview();
}

function setUnit2Mode(mode) {
  const cfg = currentUnitModalContext.tempConfig;
  syncUnit2InputsToTemp();
  cfg.unit2.mode = mode;

  if (mode === 'WARD_SUB') {
    const first = cfg.unit2.tiers[0] || '';
    const matchesWard = HCM_168_UNITS.some(u => `Đoàn ${u.name}` === first);
    if (!matchesWard) {
      cfg.unit2.tiers[0] = `Đoàn ${cfg.unit1.wardName || 'Phường Phú Thọ'}`;
    }
  }

  updateUnit2ModeButtons();
  renderUnit2DynamicTiers();
  updateUnitHierarchyPreview();
}

function updateUnit2ModeButtons() {
  const mode = currentUnitModalContext.tempConfig?.unit2?.mode || 'ORG';
  document.getElementById('u2-mode-org')?.classList.toggle('active', mode === 'ORG');
  document.getElementById('u2-mode-ward')?.classList.toggle('active', mode === 'WARD_SUB');
}

function syncUnit2InputsToTemp() {
  const cfg = currentUnitModalContext.tempConfig;
  if (!cfg || !cfg.unit2) return;
  const inputs = document.querySelectorAll('#u2-dynamic-tiers .u2-tier-input');
  if (inputs.length > 0) {
    cfg.unit2.tiers = Array.from(inputs).map(el => el.value);
  }
}

function addUnit2Tier() {
  syncUnit2InputsToTemp();
  const tiers = currentUnitModalContext.tempConfig.unit2.tiers;
  if (tiers.length >= MAX_UNIT2_TIERS) {
    showToast('Tối đa 4 tầng nấc từ cao nhất xuống Chi đoàn!', 'warning');
    return;
  }
  tiers.splice(tiers.length - 1, 0, '');
  renderUnit2DynamicTiers();
  updateUnitHierarchyPreview();
}

function removeUnit2Tier(index) {
  syncUnit2InputsToTemp();
  const tiers = currentUnitModalContext.tempConfig.unit2.tiers;
  if (tiers.length <= 2) return;
  tiers.splice(index, 1);
  renderUnit2DynamicTiers();
  updateUnitHierarchyPreview();
}

function onUnit2TierInput(index, value) {
  currentUnitModalContext.tempConfig.unit2.tiers[index] = value;
  updateUnitHierarchyPreview();
}

function renderUnit2DynamicTiers() {
  const container = document.getElementById('u2-dynamic-tiers');
  if (!container) return;

  const { mode, tiers } = currentUnitModalContext.tempConfig.unit2;
  const total = tiers.length;

  document.getElementById('u2-tiers-count-label').textContent = `Các tầng nấc từ cao xuống thấp (${total}/${MAX_UNIT2_TIERS} nấc)`;
  document.getElementById('btn-add-u2-tier').disabled = total >= MAX_UNIT2_TIERS;

  container.innerHTML = tiers.map((val, idx) => {
    const isFirst = idx === 0;
    const isLast = idx === total - 1;
    const canRemove = !isFirst && !isLast && total > 2;

    let badgeLabel = `Nấc ${idx + 1}`;
    if (isFirst) badgeLabel = 'Nấc 1 (Cao nhất)';
    else if (isLast) badgeLabel = `Nấc ${idx + 1} (Chi đoàn)`;

    let inputHtml = '';
    if (isFirst && mode === 'WARD_SUB') {
      const optionsHtml = HCM_168_UNITS.map(u => {
        const fullLabel = `Đoàn ${u.name}`;
        return `<option value="${escapeHtml(fullLabel)}" ${val === fullLabel ? 'selected' : ''}>${escapeHtml(fullLabel)}</option>`;
      }).join('');
      inputHtml = `
        <select class="form-control u2-tier-input" onchange="onUnit2TierInput(${idx}, this.value)" style="padding: 7px 10px; font-size: 13px;">
          ${optionsHtml}
        </select>
      `;
    } else if (isFirst && mode === 'ORG') {
      inputHtml = `
        <input type="text" class="form-control u2-tier-input" list="org-top-suggestions"
          value="${escapeHtml(val)}"
          placeholder="Đoàn Trường ĐH/CĐ/HV, Cơ quan Nhà nước, Tổng công ty, Công ty..."
          oninput="onUnit2TierInput(${idx}, this.value)"
          style="padding: 7px 10px; font-size: 13px;" />
      `;
    } else if (isLast) {
      const lastPlaceholder = mode === 'WARD_SUB'
        ? 'Chi đoàn nhỏ nhất (VD: Chi đoàn Lớp 12A1 / Chi đoàn Trường / Chi đoàn Công ty...)'
        : 'Chi đoàn nhỏ nhất (VD: Chi đoàn Lớp MT23 / Chi đoàn Phòng Kỹ thuật...)';
      inputHtml = `
        <input type="text" class="form-control u2-tier-input"
          value="${escapeHtml(val)}"
          placeholder="${lastPlaceholder}"
          oninput="onUnit2TierInput(${idx}, this.value)"
          style="padding: 7px 10px; font-size: 13px;" />
      `;
    } else {
      const midPlaceholder = mode === 'WARD_SUB'
        ? 'Cơ sở Đoàn trực thuộc (VD: Đoàn Trường THPT... / Đoàn cơ sở Công ty...)'
        : 'Cơ sở Đoàn trung gian (VD: Đoàn Khoa / Liên Chi đoàn / Đoàn Xí nghiệp...)';
      inputHtml = `
        <input type="text" class="form-control u2-tier-input"
          value="${escapeHtml(val)}"
          placeholder="${midPlaceholder}"
          oninput="onUnit2TierInput(${idx}, this.value)"
          style="padding: 7px 10px; font-size: 13px;" />
      `;
    }

    return `
      <div class="tier-row-item">
        <span class="tier-badge-num ${isLast ? 'last-tier' : ''}">${badgeLabel}</span>
        <div style="flex: 1;">${inputHtml}</div>
        ${canRemove ? `<button type="button" class="tier-remove-btn" title="Xóa tầng nấc này" onclick="removeUnit2Tier(${idx})">✕</button>` : ''}
      </div>
    `;
  }).join('');
}

function updateUnitHierarchyPreview() {
  const isHoi = currentUnitModalContext.memberType === 'hoi';
  const cfg = isHoi
    ? normalizeHoiUnitConfig(currentUnitModalContext.tempConfig)
    : normalizeUnitConfig(currentUnitModalContext.tempConfig);
  if (!cfg) return;

  const defaultUnitName = isHoi ? 'Chưa nhập Chi hội' : 'Chưa nhập Chi đoàn';
  const u1ChiDoan = document.getElementById('u1-chidoan')?.value.trim() || defaultUnitName;
  cfg.unit1.chiDoan = u1ChiDoan;

  const u1Preview = document.getElementById('u1-tree-preview');
  if (u1Preview) {
    u1Preview.innerHTML = isHoi
      ? `<strong>Sơ đồ Chi hội:</strong> Ủy ban Hội LHTN ${escapeHtml(cfg.unit1.wardName)} &rarr; <strong>${escapeHtml(u1ChiDoan)}</strong>`
      : `<strong>Sơ đồ Đơn vị 1:</strong> Đoàn ${escapeHtml(cfg.unit1.wardName)} &rarr; <strong>${escapeHtml(u1ChiDoan)}</strong>`;
  }

  const u2Preview = document.getElementById('u2-tree-preview');
  if (u2Preview && !isHoi) {
    const cleanTiers = cfg.unit2.tiers.map(t => t.trim() || '...').map(escapeHtml);
    if (cleanTiers.length > 0) {
      cleanTiers[cleanTiers.length - 1] = `<strong>${cleanTiers[cleanTiers.length - 1]}</strong>`;
    }
    u2Preview.innerHTML = `<strong>Sơ đồ Đơn vị 2 (${cleanTiers.length} nấc):</strong> ${cleanTiers.join(' &rarr; ')}`;
  }
}

function saveUnitModalChanges() {
  const isHoi = currentUnitModalContext.memberType === 'hoi';
  if (!isHoi) {
    syncUnit2InputsToTemp();
  }
  const cfg = isHoi
    ? normalizeHoiUnitConfig(currentUnitModalContext.tempConfig)
    : normalizeUnitConfig(currentUnitModalContext.tempConfig);

  cfg.unit1.chiDoan = document.getElementById('u1-chidoan').value.trim();

  if (!cfg.unit1.chiDoan) {
    showToast(
      isHoi
        ? 'Vui lòng nhập Chi hội Khu phố / Ấp / Tổ dân phố!'
        : 'Vui lòng nhập Chi đoàn Khu phố / Ấp / Tổ dân phố ở Đơn vị 1!',
      'danger'
    );
    return;
  }

  if (!isHoi && cfg.count === 2) {
    const filled = cfg.unit2.tiers.map(t => t.trim());
    if (filled.some(t => !t)) {
      showToast('Vui lòng nhập đầy đủ tên các tầng nấc ở Đơn vị 2 (hoặc xóa nấc trống)!', 'danger');
      return;
    }
    cfg.unit2.tiers = filled;
  }

  if (currentUnitModalContext.mode === 'DIRECT_ROW' && currentUnitModalContext.memberId) {
    if (isHoi) {
      const member = hoiMembers.find(m => m.id === currentUnitModalContext.memberId);
      if (member) {
        member.unitConfig = normalizeHoiUnitConfig(JSON.parse(JSON.stringify(cfg)));
        syncEditedHoiBackToDoan(member, member.cccd);
        saveDataToStorage();
        renderHoiTable();
        showToast(`Đã lưu đơn vị hoạt động Chi hội cho ${member.code}!`, 'success');
      }
    } else {
      const member = doanMembers.find(m => m.id === currentUnitModalContext.memberId);
      if (member) {
        member.unitConfig = normalizeUnitConfig(JSON.parse(JSON.stringify(cfg)));
        syncAllDoanIntoHoi();
        saveDataToStorage();
        renderDoanTable();
        showToast(`Đã lưu đơn vị hoạt động cho ${member.code}!`, 'success');
      }
    }
  } else {
    currentUnitModalContext.tempConfig = cfg;
    updateFormUnitPreviewText();
    showToast(isHoi ? 'Đã áp dụng cấu hình Chi hội!' : 'Đã áp dụng cấu hình đơn vị!', 'success');
  }

  closeUnitModal();
}

// ==========================================================================
// QUẢN LÝ KHO BÀI HÁT ĐOÀN THANH NIÊN & HỘI LIÊN HIỆP THANH NIÊN
// ==========================================================================
const builtInMelodyCache = {};
function getBuiltInSongAudioDataUri(type) {
  if (builtInMelodyCache[type]) return builtInMelodyCache[type];

  const sampleRate = 22050;
  const notes = type === 'doan'
    ? [
        { f: 392.0, d: 0.32 }, { f: 440.0, d: 0.32 }, { f: 523.25, d: 0.45 },
        { f: 523.25, d: 0.32 }, { f: 587.33, d: 0.32 }, { f: 659.25, d: 0.65 },
        { f: 587.33, d: 0.32 }, { f: 523.25, d: 0.32 }, { f: 440.0, d: 0.45 },
        { f: 392.0, d: 0.32 }, { f: 523.25, d: 0.85 }
      ]
    : [
        { f: 392.0, d: 0.42 }, { f: 523.25, d: 0.42 }, { f: 587.33, d: 0.42 }, { f: 659.25, d: 0.65 },
        { f: 587.33, d: 0.32 }, { f: 523.25, d: 0.32 }, { f: 587.33, d: 0.65 },
        { f: 659.25, d: 0.35 }, { f: 523.25, d: 0.35 }, { f: 392.0, d: 0.35 }, { f: 523.25, d: 0.85 }
      ];

  const totalDuration = notes.reduce((acc, n) => acc + n.d, 0);
  const numSamples = Math.floor(sampleRate * totalDuration);
  const buffer = new ArrayBuffer(44 + numSamples * 2);
  const view = new DataView(buffer);

  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + numSamples * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, numSamples * 2, true);

  let sampleIdx = 0;
  for (const n of notes) {
    const count = Math.floor(n.d * sampleRate);
    for (let i = 0; i < count && sampleIdx < numSamples; i++, sampleIdx++) {
      const t = i / sampleRate;
      const env = Math.min(1, i / 400) * Math.exp(-t * 2.2);
      const val =
        (Math.sin(2 * Math.PI * n.f * t) * 0.65 +
          Math.sin(4 * Math.PI * n.f * t) * 0.25 +
          Math.sin(6 * Math.PI * n.f * t) * 0.1) *
        env;
      view.setInt16(44 + sampleIdx * 2, Math.max(-1, Math.min(1, val)) * 22000, true);
    }
  }

  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  const dataUri = 'data:audio/wav;base64,' + btoa(binary);
  builtInMelodyCache[type] = dataUri;
  return dataUri;
}

function resolveDefaultSongAudioSrc(song, category) {
  if (song.mp3Url) return song.mp3Url;
  if (song.builtInAudioPath) return song.builtInAudioPath;
  if (song.id === 'song-doan-1') return 'assets/audio/doan-ca.mp3';
  if (song.id === 'song-hoi-1') return 'assets/audio/len-dang.mp3';
  return getBuiltInSongAudioDataUri(category);
}

const SONG_LOOP_STORAGE_KEY = 'QLDV_SONG_LOOP_V1';
let songLoopMap = {};
let currentPlayingSongId = '';

function loadSongLoopMap() {
  const raw = readJsonLocalStorageSafe(SONG_LOOP_STORAGE_KEY, {});
  songLoopMap = (raw && typeof raw === 'object' && !Array.isArray(raw)) ? raw : {};
}

function isSongLoopEnabled(songId) {
  return Boolean(songId && songLoopMap && songLoopMap[songId]);
}

function getSongAudioElementById(songId) {
  if (!songId) return null;
  const players = document.querySelectorAll('audio.song-audio-player');
  for (const el of players) {
    if (el.dataset.songId === songId) return el;
  }
  return null;
}

function syncSongLoopUi(songId) {
  const enabled = isSongLoopEnabled(songId);
  const audioEl = getSongAudioElementById(songId);
  if (audioEl) {
    audioEl.loop = enabled;
  }

  document.querySelectorAll('.btn-song-loop').forEach((btn) => {
    if (btn.dataset.songId !== songId) return;
    btn.classList.toggle('active', enabled);
    btn.setAttribute('aria-pressed', enabled ? 'true' : 'false');
    btn.innerHTML = enabled ? '🔁 Lặp lại: Bật' : '🔁 Lặp lại: Tắt';
    btn.title = enabled
      ? 'Đang bật vòng lặp nghe lại bài hát này (Nhấn để tắt)'
      : 'Bật vòng lặp nghe lại bài hát này';
  });

  if (currentPlayingSongId === songId) {
    updateSongNowPlayingBar();
  }
}

function toggleSongLoop(songId) {
  if (!songId) return;
  const nextState = !isSongLoopEnabled(songId);
  songLoopMap[songId] = nextState;
  try {
    localStorage.setItem(SONG_LOOP_STORAGE_KEY, JSON.stringify(songLoopMap));
  } catch (e) {}
  syncSongLoopUi(songId);
}

function syncPlayingSongCardClasses() {
  document.querySelectorAll('.song-item-card').forEach((card) => {
    const audioEl = card.querySelector('audio.song-audio-player');
    const isPlaying = Boolean(audioEl && !audioEl.paused && !audioEl.ended);
    card.classList.toggle('is-playing', isPlaying);
  });
}

function updateSongNowPlayingBar() {
  const bar = document.getElementById('song-now-playing-bar');
  if (!bar) return;

  const activeAudio = getSongAudioElementById(currentPlayingSongId);
  const song = songsList.find(s => s.id === currentPlayingSongId);
  if (!activeAudio || !song) {
    bar.style.display = 'none';
    bar.innerHTML = '';
    return;
  }

  const isPaused = activeAudio.paused || activeAudio.ended;
  const loopEnabled = isSongLoopEnabled(song.id);
  const catLabel = song.category === 'doan' ? 'Mục 1: Đoàn TN' : 'Mục 2: Hội LHTN';

  bar.style.display = 'flex';
  bar.innerHTML = `
    <div class="song-now-playing-info">
      <span class="song-now-playing-badge ${isPaused ? 'paused' : ''}">
        ${isPaused ? '⏸ Đang tạm dừng' : '🔊 Đang phát'}
      </span>
      <strong>${escapeHtml(song.title)}</strong>
      <span style="font-size: 12px; color: var(--text-secondary);">(${catLabel})</span>
    </div>
    <div class="song-now-playing-actions">
      <button type="button" class="btn-now-playing-ctrl" onclick="toggleCurrentSongPlayback()">
        ${isPaused ? '▶ Tiếp tục' : '⏸ Tạm dừng'}
      </button>
      <button type="button" class="btn-song-loop ${loopEnabled ? 'active' : ''}" data-song-id="${escapeHtml(song.id)}" aria-pressed="${loopEnabled ? 'true' : 'false'}" onclick="toggleSongLoop('${escapeHtml(song.id)}')">
        ${loopEnabled ? '🔁 Lặp lại: Bật' : '🔁 Lặp lại: Tắt'}
      </button>
      <button type="button" class="btn-now-playing-ctrl stop" onclick="stopCurrentSongPlayback()">
        ⏹ Dừng
      </button>
    </div>
  `;
}

function handleSongAudioPlay(audioEl) {
  if (!audioEl) return;
  const songId = audioEl.dataset.songId || '';

  // Chuyển sang bài hát vừa mở: dừng và đưa các bài hát khác về đầu
  document.querySelectorAll('audio.song-audio-player').forEach((other) => {
    if (other === audioEl) return;
    if (!other.paused) {
      other.pause();
    }
    if (other.currentTime > 0) {
      try { other.currentTime = 0; } catch (e) {}
    }
  });

  currentPlayingSongId = songId;
  audioEl.loop = isSongLoopEnabled(songId);
  syncPlayingSongCardClasses();
  updateSongNowPlayingBar();
}

function handleSongAudioPause(audioEl) {
  if (!audioEl) return;
  syncPlayingSongCardClasses();
  if (currentPlayingSongId === (audioEl.dataset.songId || '')) {
    updateSongNowPlayingBar();
  }
}

function handleSongAudioEnded(audioEl) {
  if (!audioEl) return;
  if (audioEl.loop) return;
  syncPlayingSongCardClasses();
  if (currentPlayingSongId === (audioEl.dataset.songId || '')) {
    currentPlayingSongId = '';
    updateSongNowPlayingBar();
  }
}

function toggleCurrentSongPlayback() {
  const audioEl = getSongAudioElementById(currentPlayingSongId);
  if (!audioEl) return;
  if (audioEl.paused || audioEl.ended) {
    audioEl.play().catch(() => {});
  } else {
    audioEl.pause();
  }
}

function stopCurrentSongPlayback() {
  const audioEl = getSongAudioElementById(currentPlayingSongId);
  if (audioEl) {
    audioEl.pause();
    try { audioEl.currentTime = 0; } catch (e) {}
  }
  currentPlayingSongId = '';
  syncPlayingSongCardClasses();
  updateSongNowPlayingBar();
}

function handleSongAudioError(audioEl, category) {
  if (!audioEl || audioEl.dataset.fallbackApplied === '1') return;
  audioEl.dataset.fallbackApplied = '1';
  const fallbackSrc = getBuiltInSongAudioDataUri(category);
  audioEl.src = fallbackSrc;
  audioEl.dataset.audioSrc = fallbackSrc;
}

function updateSongFolderLabels() {
  const doanCount = songsList.filter(s => s.category === 'doan').length;
  const hoiCount = songsList.filter(s => s.category === 'hoi').length;

  const navCountEl = document.getElementById('nav-count-songs');
  if (navCountEl) navCountEl.textContent = songsList.length;

  const lblDoan = document.getElementById('folder-btn-label-doan');
  const lblHoi = document.getElementById('folder-btn-label-hoi');
  if (lblDoan) {
    lblDoan.textContent = activeSongCategory === 'doan'
      ? `📂 Đang mở (${doanCount} bài)`
      : `📁 Mở mục Đoàn (${doanCount} bài)`;
  }
  if (lblHoi) {
    lblHoi.textContent = activeSongCategory === 'hoi'
      ? `📂 Đang mở (${hoiCount} bài)`
      : `📁 Mở mục Hội (${hoiCount} bài)`;
  }
}

function openSongCategory(category) {
  activeSongCategory = category;
  document.getElementById('folder-card-doan')?.classList.toggle('active', category === 'doan');
  document.getElementById('folder-card-hoi')?.classList.toggle('active', category === 'hoi');
  document.getElementById('song-panel-doan')?.classList.toggle('open', category === 'doan');
  document.getElementById('song-panel-hoi')?.classList.toggle('open', category === 'hoi');
  updateSongFolderLabels();

  const targetContainer = document.getElementById(category === 'doan' ? 'songs-list-doan' : 'songs-list-hoi');
  if (targetContainer && targetContainer.childElementCount === 0) {
    renderSongCategoryList(category);
  }
}

function renderSongsView() {
  updateSongFolderLabels();
  renderSongCategoryList('doan');
  renderSongCategoryList('hoi');
  updateSongNowPlayingBar();
}

function renderSongCategoryList(category, listOverride = null) {
  const container = document.getElementById(category === 'doan' ? 'songs-list-doan' : 'songs-list-hoi');
  if (!container) return;

  const list = Array.isArray(listOverride)
    ? listOverride
    : songsList.filter(s => s.category === category);

  const searchInput = document.getElementById(category === 'doan' ? 'search-song-doan' : 'search-song-hoi');
  const q = (searchInput?.value || '').trim().toLowerCase();

  // Bảo toàn trình phát <audio> đang phát/tạm dừng giữa chừng khi danh sách render lại
  const parkEl = document.getElementById('song-audio-park');
  const preservedAudios = new Map();
  const collectPreserved = (rootEl) => {
    if (!rootEl) return;
    rootEl.querySelectorAll('audio.song-audio-player').forEach((el) => {
      const sid = el.dataset.songId;
      if (!sid) return;
      const belongsToCat = songsList.some(s => s.id === sid && s.category === category);
      if (!belongsToCat && rootEl === parkEl) return;
      if (!el.paused || el.currentTime > 0 || sid === currentPlayingSongId) {
        preservedAudios.set(sid, { el, src: el.dataset.audioSrc || '' });
      }
    });
  };
  collectPreserved(container);
  collectPreserved(parkEl);

  const filtered = list.filter(s =>
    !q ||
    s.title.toLowerCase().includes(q) ||
    s.author.toLowerCase().includes(q) ||
    (s.lyrics || '').toLowerCase().includes(q)
  );

  if (filtered.length === 0) {
    container.innerHTML = `
      <div style="grid-column: 1 / -1; text-align: center; padding: 32px; color: var(--text-muted);">
        Chưa có bài hát nào phù hợp. Nhấn <strong>"+ Thêm bài hát"</strong> để cập nhật bài hát mới!
      </div>
    `;
  } else {
    container.innerHTML = filtered.map(song => {
      const audioSrc = resolveDefaultSongAudioSrc(song, category);
      const mp3Label = song.mp3FileName || (song.mp3Url ? 'File MP3 trực tuyến' : 'Giai điệu MP3 tích hợp sẵn');
      const isCustom = Boolean(song.hasCustomAudio || (song.mp3Url && song.mp3Url.startsWith('blob:')));
      const loopEnabled = isSongLoopEnabled(song.id);

      return `
        <div class="song-item-card ${song.isOfficial ? 'official-song' : ''}" data-song-id="${escapeHtml(song.id)}">
          <div class="song-card-top">
            <div class="song-title-group">
              <h5>
                <span>🎵 ${escapeHtml(song.title)}</span>
                ${song.isOfficial ? `<span class="official-pill">${category === 'doan' ? 'Đoàn ca chính thức' : 'Hội ca chính thức'}</span>` : ''}
                ${isCustom ? `<span class="custom-audio-pill" title="File MP3 được lưu trữ bền vững trong trình duyệt">✓ Đã lưu MP3 riêng</span>` : ''}
              </h5>
              <div class="song-author">${escapeHtml(song.author)}</div>
            </div>
            ${!isUserPortalMode() ? `
            <div class="row-actions">
              <button type="button" class="icon-btn edit" title="Sửa / Cập nhật MP3 & Link MV" onclick="openSongModal('${category}', '${song.id}')">✎</button>
              ${!song.isOfficial ? `<button type="button" class="icon-btn delete" title="Xóa bài hát" onclick="deleteSong('${song.id}')">🗑</button>` : ''}
            </div>
            ` : ''}
          </div>

          <div class="song-audio-box">
            <div class="song-audio-label">
              <span>🎧 Trình phát MP3: <strong>${escapeHtml(mp3Label)}</strong></span>
              ${!isUserPortalMode() ? `
              <div style="display: flex; gap: 10px; align-items: center;">
                <label style="cursor: pointer; color: var(--doan-primary); font-weight: 600; text-decoration: underline;">
                  Đổi file .mp3
                  <input type="file" accept=".mp3,audio/*" style="display: none;" onchange="quickUploadSongMp3('${song.id}', this)" />
                </label>
                ${(song.isOfficial && isCustom) ? `
                  <button type="button" class="btn-restore-audio" onclick="resetToDefaultSongAudio('${song.id}')" title="Khôi phục bản MP3 chuẩn tích hợp sẵn">↩ Về mặc định</button>
                ` : ''}
              </div>
              ` : ''}
            </div>
            <audio controls preload="metadata" class="song-audio-player"
              data-song-id="${escapeHtml(song.id)}"
              data-audio-src="${escapeHtml(audioSrc)}"
              src="${escapeHtml(audioSrc)}"
              ${loopEnabled ? 'loop' : ''}
              onplay="handleSongAudioPlay(this)"
              onpause="handleSongAudioPause(this)"
              onended="handleSongAudioEnded(this)"
              onerror="handleSongAudioError(this, '${category}')"></audio>
          </div>

          <div class="song-links-row">
            <a href="${escapeHtml(song.mvUrl)}" target="_blank" rel="noopener noreferrer" class="btn-mv-link">
              🎬 Mở Clip MV / Clip Lyrics &nearr;
            </a>
            ${song.lyrics ? `<button type="button" class="btn btn-outline" style="padding: 6px 11px; font-size: 12px;" onclick="toggleSongLyrics('${song.id}')">📜 Xem lời bài hát</button>` : ''}
          </div>

          ${song.lyrics ? `<div id="lyrics-${song.id}" class="song-lyrics-box">${escapeHtml(song.lyrics)}</div>` : ''}
        </div>
      `;
    }).join('');
  }

  // Khôi phục lại thẻ <audio> đang phát vào đúng card (hoặc giữ tạm ở #song-audio-park khi đang lọc tìm kiếm)
  preservedAudios.forEach(({ el, src }, sid) => {
    const newAudio = Array.from(container.querySelectorAll('audio.song-audio-player'))
      .find(a => a.dataset.songId === sid);
    const matchedSong = songsList.find(s => s.id === sid && s.category === category);
    if (newAudio && newAudio.dataset.audioSrc === src) {
      el.loop = isSongLoopEnabled(sid);
      newAudio.replaceWith(el);
    } else if (matchedSong && parkEl && !el.paused && resolveDefaultSongAudioSrc(matchedSong, category) === src) {
      el.loop = isSongLoopEnabled(sid);
      parkEl.appendChild(el);
    } else {
      el.pause();
      if (currentPlayingSongId === sid) currentPlayingSongId = '';
    }
  });

  syncPlayingSongCardClasses();
  updateSongNowPlayingBar();
}

function toggleSongLyrics(songId) {
  document.getElementById(`lyrics-${songId}`)?.classList.toggle('show');
}

function openSongModal(category = 'doan', songId = '') {
  if (isUserPortalMode()) return;
  const modal = document.getElementById('song-modal');
  const titleEl = document.getElementById('song-modal-title');
  const statusEl = document.getElementById('song-mp3-upload-status');
  const fileInput = document.getElementById('song-form-mp3-file');

  if (fileInput) fileInput.value = '';
  pendingMp3File = null;
  pendingMp3FileName = '';
  if (statusEl) statusEl.textContent = '';

  document.getElementById('song-form-id').value = songId;
  document.getElementById('song-form-category').value = category;
  onSongCategorySelectChange();

  const existing = songId ? songsList.find(s => s.id === songId) : null;
  if (existing) {
    titleEl.textContent = `Cập nhật Bài hát: ${existing.title}`;
    document.getElementById('song-form-category').value = existing.category;
    onSongCategorySelectChange();
    document.getElementById('song-form-title').value = existing.title;
    document.getElementById('song-form-author').value = existing.author;
    document.getElementById('song-form-mp3-url').value = existing.mp3Url && !existing.mp3Url.startsWith('data:') && !existing.mp3Url.startsWith('blob:') ? existing.mp3Url : '';
    document.getElementById('song-form-mv-url').value = existing.mvUrl || '';
    document.getElementById('song-form-lyrics').value = existing.lyrics || '';
    if (existing.mp3FileName && statusEl) {
      statusEl.textContent = `Đang dùng: ${existing.mp3FileName}`;
    }
  } else {
    titleEl.textContent = category === 'doan' ? 'Thêm Bài hát Đoàn Thanh niên' : 'Thêm Bài hát Hội LHTN Việt Nam';
    document.getElementById('song-form-title').value = '';
    document.getElementById('song-form-author').value = '';
    document.getElementById('song-form-mp3-url').value = '';
    document.getElementById('song-form-mv-url').value = '';
    document.getElementById('song-form-lyrics').value = '';
  }

  modal.classList.add('open');
}

function closeSongModal() {
  document.getElementById('song-modal')?.classList.remove('open');
}

function onSongCategorySelectChange() {
  const cat = document.getElementById('song-form-category').value;
  const header = document.getElementById('song-modal-header');
  const logo = document.getElementById('song-modal-logo');
  header.classList.toggle('hoi-header', cat === 'hoi');
  logo.src = cat === 'doan' ? 'assets/images/Huy_Hiệu_Đoàn.png' : 'assets/images/HoiLHTN.png';
}

function handleMp3FileSelect(inputEl) {
  const file = inputEl.files && inputEl.files[0];
  const statusEl = document.getElementById('song-mp3-upload-status');
  if (!file) return;

  pendingMp3File = file;
  pendingMp3FileName = file.name;
  if (statusEl) {
    statusEl.textContent = `✓ Đã chọn file MP3: ${file.name} (${(file.size / 1048576).toFixed(2)} MB)`;
  }
}

async function quickUploadSongMp3(songId, inputEl) {
  if (isUserPortalMode()) return;
  const file = inputEl.files && inputEl.files[0];
  if (!file) return;
  const song = songsList.find(s => s.id === songId);
  if (!song) return;

  if (song.mp3Url && song.mp3Url.startsWith('blob:')) {
    try { URL.revokeObjectURL(song.mp3Url); } catch (e) {}
  }

  const nowTs = Date.now();
  song.mp3Url = URL.createObjectURL(file);
  song.mp3FileName = file.name;
  song.hasCustomAudio = true;
  song.updatedAt = nowTs;

  const saved = await saveAudioBlobToDb(songId, file, file.name, nowTs);
  saveSongsToStorage();
  renderSongsView();

  if (saved) {
    showToast(`✓ Đã lưu bản MP3 "${file.name}" cho bài "${song.title}"!`, 'success');
  } else {
    showToast(`Đã nạp file "${file.name}" để phát trong phiên hiện tại.`, 'warning');
  }

  inputEl.value = '';
}

async function handleSongFormSubmit(e) {
  e.preventDefault();
  const songId = document.getElementById('song-form-id').value;
  const category = document.getElementById('song-form-category').value;
  const title = document.getElementById('song-form-title').value.trim();
  const author = document.getElementById('song-form-author').value.trim();
  const rawTypedMp3Url = document.getElementById('song-form-mp3-url').value.trim();
  const rawMvUrl = document.getElementById('song-form-mv-url').value.trim();
  const typedMp3Url = rawTypedMp3Url ? sanitizeExternalUrl(rawTypedMp3Url) : '';
  const mvUrl = rawMvUrl ? sanitizeExternalUrl(rawMvUrl) : '';
  if (rawTypedMp3Url && !typedMp3Url) {
    showToast('Link MP3 chỉ chấp nhận giao thức http:// hoặc https://!', 'danger');
    return;
  }
  if (rawMvUrl && !mvUrl) {
    showToast('Link MV / YouTube chỉ chấp nhận giao thức http:// hoặc https://!', 'danger');
    return;
  }
  const lyrics = document.getElementById('song-form-lyrics').value.trim();
  const nowTs = Date.now();

  if (songId) {
    const idx = songsList.findIndex(s => s.id === songId);
    if (idx !== -1) {
      const current = songsList[idx];
      let finalMp3Url = current.mp3Url;
      let finalMp3Name = current.mp3FileName;
      let hasCustom = current.hasCustomAudio || false;

      if (pendingMp3File) {
        if (current.mp3Url && current.mp3Url.startsWith('blob:')) {
          try { URL.revokeObjectURL(current.mp3Url); } catch (e) {}
        }
        finalMp3Url = URL.createObjectURL(pendingMp3File);
        finalMp3Name = pendingMp3File.name;
        hasCustom = true;
        await saveAudioBlobToDb(songId, pendingMp3File, pendingMp3File.name, nowTs);
      } else if (typedMp3Url) {
        finalMp3Url = typedMp3Url;
        finalMp3Name = 'Link MP3 trực tuyến';
      }

      songsList[idx] = {
        ...current,
        category,
        title,
        author,
        mp3Url: finalMp3Url,
        mp3FileName: finalMp3Name,
        hasCustomAudio: hasCustom,
        mvUrl,
        lyrics,
        updatedAt: nowTs
      };
      showToast(`Đã cập nhật bài hát "${title}"!`, 'success');
    }
  } else {
    const newSongId = `song-${nowTs}`;
    let finalMp3Url = typedMp3Url || '';
    let finalMp3Name = typedMp3Url ? 'Link MP3 trực tuyến' : (pendingMp3File ? pendingMp3File.name : 'Giai điệu MP3 mặc định');
    let hasCustom = false;

    if (pendingMp3File) {
      finalMp3Url = URL.createObjectURL(pendingMp3File);
      hasCustom = true;
      await saveAudioBlobToDb(newSongId, pendingMp3File, pendingMp3File.name, nowTs);
    }

    songsList.push({
      id: newSongId,
      category,
      isOfficial: false,
      title,
      author,
      mp3Url: finalMp3Url,
      mp3FileName: finalMp3Name,
      hasCustomAudio: hasCustom,
      mvUrl,
      lyrics,
      updatedAt: nowTs
    });
    showToast(`Đã thêm bài hát "${title}" vào mục ${category === 'doan' ? 'Đoàn Thanh niên' : 'Hội LHTN'}!`, 'success');
  }

  saveSongsToStorage();
  closeSongModal();
  renderSongsView();
  openSongCategory(category);
}

async function resetToDefaultSongAudio(songId) {
  if (isUserPortalMode()) return;
  const song = songsList.find(s => s.id === songId);
  if (!song) return;

  if (!confirm(`Khôi phục bản MP3 mặc định tích hợp sẵn cho bài "${song.title}"?`)) {
    return;
  }

  if (song.mp3Url && song.mp3Url.startsWith('blob:')) {
    try { URL.revokeObjectURL(song.mp3Url); } catch (e) {}
  }

  await deleteAudioBlobFromDb(songId);

  song.mp3Url = '';
  song.hasCustomAudio = false;
  song.updatedAt = Date.now();
  song.mp3FileName = song.id === 'song-doan-1'
    ? 'doan-ca.mp3 (Tích hợp sẵn)'
    : (song.id === 'song-hoi-1' ? 'len-dang.mp3 (Tích hợp sẵn)' : 'Giai điệu MP3 mặc định');

  saveSongsToStorage();
  renderSongsView();
  showToast(`Đã khôi phục bản MP3 mặc định cho "${song.title}"!`, 'success');
}

async function deleteSong(songId) {
  if (isUserPortalMode()) return;
  const song = songsList.find(s => s.id === songId);
  if (!song) return;

  if (song.isOfficial) {
    showToast('Đây là bài hát chính thức, không thể xóa!', 'warning');
    return;
  }

  if (!confirm(`Bạn có chắc chắn muốn xóa bài hát "${song.title}" khỏi danh sách?`)) {
    return;
  }

  if (song.mp3Url && song.mp3Url.startsWith('blob:')) {
    try { URL.revokeObjectURL(song.mp3Url); } catch (e) {}
  }
  await deleteAudioBlobFromDb(songId);

  if (currentPlayingSongId === songId) {
    stopCurrentSongPlayback();
  }
  songsList = songsList.filter(s => s.id !== songId);
  saveSongsToStorage();
  renderSongsView();
  showToast(`Đã xóa bài hát "${song.title}"!`, 'warning');
}

// ==========================================================================
// TỜ LỊCH VIỆT NAM CHỌN NGÀY THÁNG NĂM
// ==========================================================================
function initCalendarSelects() {
  const monthSelect = document.getElementById('cal-month-select');
  const yearSelect = document.getElementById('cal-year-select');
  if (!monthSelect || !yearSelect) return;

  monthSelect.innerHTML = Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}">Tháng ${i + 1}</option>`).join('');
  const currentYear = new Date().getFullYear();
  let yearsHtml = '';
  for (let y = currentYear + 5; y >= 1975; y--) {
    yearsHtml += `<option value="${y}">Năm ${y}</option>`;
  }
  yearSelect.innerHTML = yearsHtml;
}

function openVnCalendar(inputEl) {
  if (!inputEl) return;
  calendarState.targetInput = inputEl;

  const val = (inputEl.value || '').trim();
  const match = val.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (match) {
    calendarState.day = parseInt(match[1], 10);
    calendarState.month = parseInt(match[2], 10);
    calendarState.year = parseInt(match[3], 10);
  } else {
    const now = new Date();
    calendarState.day = now.getDate();
    calendarState.month = now.getMonth() + 1;
    calendarState.year = (inputEl.id === 'doc-form-date' || inputEl.id === 'ev-form-date') ? now.getFullYear() : 2005;
  }

  const popup = document.getElementById('vn-calendar-popup');
  if (!popup) return;
  const rect = inputEl.getBoundingClientRect();

  let top = rect.bottom + 6;
  let left = rect.left;
  if (top + 330 > window.innerHeight) top = Math.max(10, rect.top - 325);
  if (left + 310 > window.innerWidth) left = Math.max(10, window.innerWidth - 315);

  popup.style.top = `${top}px`;
  popup.style.left = `${left}px`;
  popup.classList.add('open');

  renderCalendarSheet();
}

function closeVnCalendar() {
  document.getElementById('vn-calendar-popup')?.classList.remove('open');
}

function changeCalendarMonth(delta) {
  calendarState.month += delta;
  if (calendarState.month < 1) {
    calendarState.month = 12;
    calendarState.year -= 1;
  } else if (calendarState.month > 12) {
    calendarState.month = 1;
    calendarState.year += 1;
  }
  renderCalendarSheet();
}

function onCalMonthYearChange() {
  calendarState.month = parseInt(document.getElementById('cal-month-select').value, 10);
  calendarState.year = parseInt(document.getElementById('cal-year-select').value, 10);
  renderCalendarSheet();
}

function selectDefaultYouthYear() {
  calendarState.year = 2005;
  calendarState.month = 3;
  applyCalendarDate(26);
}

function renderCalendarSheet() {
  const { day, month, year } = calendarState;
  document.getElementById('cal-month-select').value = month;
  document.getElementById('cal-year-select').value = year;
  document.getElementById('cal-preview-text').textContent = `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}/${year}`;

  const firstDay = new Date(year, month - 1, 1).getDay();
  const offset = firstDay === 0 ? 6 : firstDay - 1;
  const daysInMonth = new Date(year, month, 0).getDate();

  let html = '';
  for (let i = 0; i < offset; i++) {
    html += `<button type="button" class="cal-day-btn muted" disabled></button>`;
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const isSunday = (offset + d - 1) % 7 === 6;
    const isSelected = d === day;
    html += `<button type="button" class="cal-day-btn ${isSunday ? 'sunday' : ''} ${isSelected ? 'selected' : ''}" onclick="applyCalendarDate(${d})">${d}</button>`;
  }
  document.getElementById('cal-days-grid').innerHTML = html;
}

function applyCalendarDate(selectedDay) {
  calendarState.day = selectedDay;
  const { day, month, year, targetInput } = calendarState;
  const formatted = `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}/${year}`;
  if (targetInput) {
    targetInput.value = formatted;
    if (targetInput.id === 'form-dob' || targetInput.id === 'form-doan-join-date') {
      validateMemberModalDatesLive();
    } else if (targetInput.id === 'ev-form-date') {
      updateActivityEventConflictPreview();
    }
  }
  renderCalendarSheet();
  setTimeout(() => closeVnCalendar(), 100);
}

// ==========================================================================
// XUẤT DANH SÁCH ĐOÀN VIÊN & HỘI VIÊN KHU PHỐ 9
// ==========================================================================
function toggleExportMenu(type, event) {
  event.stopPropagation();
  const menuId = type === 'doan' ? 'export-menu-doan' : 'export-menu-hoi';
  const otherId = type === 'doan' ? 'export-menu-hoi' : 'export-menu-doan';
  document.getElementById(otherId)?.classList.remove('open');
  document.getElementById(menuId)?.classList.toggle('open');
}

function getExportHeaderStorageKey(type) {
  return type === 'doan' ? 'QLDV_EXPORT_HEADER_DOAN' : 'QLDV_EXPORT_HEADER_HOI';
}

function extractLocalityFromUnitText(text) {
  const cleaned = String(text || '')
    .replace(/^(Ủy\s*ban\s*Hội\s*LHTN|Hội\s*LHTN|Đoàn)\s+/i, '')
    .replace(/^(Phường|Xã|Đặc\s*khu|Thị\s*trấn|TP\.?|Quận|Huyện)\s+/i, '')
    .trim();
  return cleaned || 'Phú Thọ';
}

function formatVietnameseHeaderDate(dateObj = new Date()) {
  const day = String(dateObj.getDate()).padStart(2, '0');
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const year = dateObj.getFullYear();
  return `ngày ${day} tháng ${month} năm ${year}`;
}

function getMembersForExport(type) {
  return getFilteredMembers(type);
}

function resolveExportHeaderInfo(type, list) {
  const isDoan = type === 'doan';
  const nationalOrg = isDoan ? 'ĐOÀN TNCS HỒ CHÍ MINH' : 'HỘI LIÊN HIỆP THANH NIÊN VIỆT NAM';

  let customCfg = null;
  try {
    const raw = localStorage.getItem(getExportHeaderStorageKey(type));
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && (parsed.parentUnit || parsed.subUnit)) {
        customCfg = parsed;
      }
    }
  } catch (e) {}

  let parentUnit = isDoan ? 'ĐOÀN PHƯỜNG PHÚ THỌ' : 'HỘI LHTN PHƯỜNG PHÚ THỌ';
  let subUnit = isDoan ? 'CHI ĐOÀN KHU PHỐ 9' : 'CHI HỘI KHU PHỐ 9';
  let locality = 'Phú Thọ';

  if (customCfg) {
    parentUnit = (customCfg.parentUnit || parentUnit).trim();
    subUnit = (customCfg.subUnit || subUnit).trim();
    locality = (customCfg.locality || extractLocalityFromUnitText(parentUnit)).trim();
  } else if (Array.isArray(list) && list.length > 0) {
    const unit1Counts = new Map();
    list.forEach(m => {
      if (isDoan) {
        const uCfg = normalizeUnitConfig(m.unitConfig);
        const wardName = (uCfg.unit1?.wardName || 'Phường Phú Thọ').trim();
        const chiDoan = (uCfg.unit1?.chiDoan || KP9_CONFIG.doanName).trim();
        const key = `${wardName}|||${chiDoan}`;
        unit1Counts.set(key, (unit1Counts.get(key) || 0) + 1);
      } else {
        const uCfg = normalizeHoiUnitConfig(m.unitConfig);
        const wardName = (uCfg.unit1?.wardName || 'Phường Phú Thọ').trim();
        const chiHoi = (uCfg.unit1?.chiDoan || KP9_CONFIG.hoiName).trim();
        const key = `${wardName}|||${chiHoi}`;
        unit1Counts.set(key, (unit1Counts.get(key) || 0) + 1);
      }
    });

    let bestKey = '';
    let bestCount = -1;
    unit1Counts.forEach((cnt, key) => {
      if (cnt > bestCount) {
        bestCount = cnt;
        bestKey = key;
      }
    });
    if (bestKey) {
      const [wardName, subName] = bestKey.split('|||');
      parentUnit = isDoan
        ? (/^đoàn\s+/i.test(wardName) ? wardName : `Đoàn ${wardName}`)
        : (/^(ủy\s*ban\s*hội|hội\s*lhtn)/i.test(wardName) ? wardName : `Hội LHTN ${wardName}`);
      subUnit = subName;
      locality = extractLocalityFromUnitText(wardName);
    }
  }

  return {
    parentUnit: parentUnit.toUpperCase(),
    subUnit: subUnit.toUpperCase(),
    nationalOrg: nationalOrg.toUpperCase(),
    locality,
    dateLineText: `${locality}, ${formatVietnameseHeaderDate(new Date())}`
  };
}

function configureExportHeader(type) {
  document.querySelectorAll('.export-menu').forEach(el => el.classList.remove('open'));
  const isDoan = type === 'doan';
  const currentList = getMembersForExport(type);
  const current = resolveExportHeaderInfo(type, currentList.length ? currentList : (isDoan ? doanMembers : hoiMembers));

  const parentPrompt = window.prompt(
    isDoan
      ? 'Nhập đơn vị cấp trên (VD: Đoàn Phường Phú Thọ).\n(Xóa trống và bấm OK để khôi phục mặc định):'
      : 'Nhập đơn vị Hội cấp trên (VD: Hội LHTN Phường Phú Thọ).\n(Xóa trống và bấm OK để khôi phục mặc định):',
    current.parentUnit
  );
  if (parentPrompt === null) return;

  if (!parentPrompt.trim()) {
    try { localStorage.removeItem(getExportHeaderStorageKey(type)); } catch (e) {}
    if (typeof window !== 'undefined' && window.KP9_SERVER_MODE && !isUserPortalMode()) {
      scheduleServerCollectionSync(isDoan ? 'export_header_doan' : 'export_header_hoi', null);
    }
    showToast('Đã khôi phục tiêu đề xuất mặc định của Khu phố 9!', 'warning');
    return;
  }

  const subPrompt = window.prompt(
    isDoan ? 'Nhập tên Chi đoàn (VD: Chi đoàn Khu phố 9):' : 'Nhập tên Chi hội (VD: Chi hội Khu phố 9):',
    current.subUnit
  );
  if (subPrompt === null) return;

  const suggestedLocality = extractLocalityFromUnitText(parentPrompt);
  const localityPrompt = window.prompt('Nhập địa danh hiển thị trước ngày tháng (VD: Phú Thọ):', suggestedLocality);
  if (localityPrompt === null) return;

  const headerCfg = {
    parentUnit: parentPrompt.trim(),
    subUnit: subPrompt.trim() || current.subUnit,
    locality: localityPrompt.trim() || suggestedLocality
  };
  try {
    localStorage.setItem(getExportHeaderStorageKey(type), JSON.stringify(headerCfg));
  } catch (e) {}
  if (typeof window !== 'undefined' && window.KP9_SERVER_MODE && !isUserPortalMode()) {
    scheduleServerCollectionSync(isDoan ? 'export_header_doan' : 'export_header_hoi', headerCfg);
  }
  showToast('Đã lưu tiêu đề đơn vị khi xuất file!', 'success');
}

function exportMemberList(type, format) {
  document.querySelectorAll('.export-menu').forEach(el => el.classList.remove('open'));
  const isDoan = type === 'doan';
  const list = getMembersForExport(type);
  const titleText = isDoan
    ? 'DANH SÁCH ĐOÀN VIÊN CHI ĐOÀN KHU PHỐ 9'
    : 'DANH SÁCH HỘI VIÊN CHI HỘI LHTN KHU PHỐ 9';
  const filePrefix = isDoan ? 'Danh_Sach_Doan_Vien_KP9' : 'Danh_Sach_Hoi_Vien_KP9';
  const dateStamp = new Date().toISOString().slice(0, 10);

  if (list.length === 0) {
    showToast('Danh sách trống hoặc không có kết quả phù hợp!', 'warning');
    return;
  }

  const headerInfo = resolveExportHeaderInfo(type, list);

  if (format === 'csv') {
    const headers = isDoan
      ? ['STT', 'Mã Đoàn viên', 'Họ và tên', 'Ngày sinh', 'Số điện thoại', 'Ngày vào Đoàn', 'Số CCCD', 'Nơi sinh', 'Quê quán', 'Trình độ học vấn', 'Trình độ LLCT', 'Nghề nghiệp', 'Chức vụ', 'Số đơn vị', 'Đơn vị 1 (Địa bàn dân cư)', 'Đơn vị 2 (Cơ sở Đoàn / Trường học / Công ty)']
      : ['STT', 'Mã Hội viên', 'Họ và tên', 'Ngày sinh', 'Số điện thoại', 'Số CCCD', 'Nơi sinh', 'Quê quán', 'Trình độ học vấn', 'Trình độ LLCT', 'Nghề nghiệp', 'Chức vụ', 'Đơn vị hoạt động (Chi hội)'];

    const rows = list.map((m, idx) => {
      const birthPlaceText = m.birthPlace || m.hometown || '';
      const educationText = m.education || '';
      const llctText = normalizePoliticalTheory(m.politicalTheory) || 'Chưa cập nhật';
      const occupationText = m.occupation || '';
      if (isDoan) {
        const uCfg = normalizeUnitConfig(m.unitConfig);
        const u1Str = `Đoàn ${uCfg.unit1.wardName} -> ${uCfg.unit1.chiDoan}`;
        const u2Str = uCfg.count === 2 ? uCfg.unit2.tiers.join(' -> ') : 'Không';
        return [idx + 1, m.code, m.name, m.dob, `'${m.phone || ''}`, m.doanJoinDate || '', `'${m.cccd}`, birthPlaceText, m.hometown, educationText, llctText, occupationText, m.role, uCfg.count, u1Str, u2Str];
      }
      const uCfg = normalizeHoiUnitConfig(m.unitConfig);
      const u1Str = `Ủy ban Hội LHTN ${uCfg.unit1.wardName} -> ${uCfg.unit1.chiDoan}`;
      return [idx + 1, m.code, m.name, m.dob, `'${m.phone || ''}`, `'${m.cccd}`, birthPlaceText, m.hometown, educationText, llctText, occupationText, m.role, u1Str];
    });

    const csvHeaderBlock = [
      [headerInfo.parentUnit, '', '', '', '', headerInfo.nationalOrg],
      [headerInfo.subUnit, '', '', '', '', headerInfo.dateLineText],
      [],
      [titleText],
      []
    ];

    const csvContent = '\uFEFF' + [...csvHeaderBlock, headers, ...rows]
      .map(r => r.map(cell => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\r\n');

    downloadBlob(csvContent, `${filePrefix}_${dateStamp}.csv`, 'text/csv;charset=utf-8;');
    appendSecurityAuditLog('EXPORT_MEMBERS', `Xuất CSV ${isDoan ? 'Đoàn viên' : 'Hội viên'} (${list.length} hồ sơ)`);
    showToast(`Đã xuất ${filePrefix}_${dateStamp}.csv!`, 'success');
    return;
  }

  if (format === 'json') {
    downloadBlob(JSON.stringify(list, null, 2), `${filePrefix}_${dateStamp}.json`, 'application/json;charset=utf-8;');
    appendSecurityAuditLog('EXPORT_MEMBERS', `Xuất JSON ${isDoan ? 'Đoàn viên' : 'Hội viên'} (${list.length} hồ sơ)`);
    showToast('Đã xuất file JSON!', 'success');
    return;
  }

  const orgHeaderLeft = `${escapeHtml(headerInfo.parentUnit)}<br/><strong>${escapeHtml(headerInfo.subUnit)}</strong>`;
  const orgHeaderRight = `<strong style="text-decoration: underline;">${escapeHtml(headerInfo.nationalOrg)}</strong><div style="margin-top: 12px; font-style: italic; font-weight: normal;">${escapeHtml(headerInfo.dateLineText)}</div>`;

  const tableRowsHtml = list.map((m, idx) => {
    const birthPlaceText = m.birthPlace || m.hometown || '';
    const educationText = m.education || '---';
    const llctText = normalizePoliticalTheory(m.politicalTheory) || 'Chưa cập nhật';
    const occupationText = m.occupation || '---';
    if (isDoan) {
      const uCfg = normalizeUnitConfig(m.unitConfig);
      const u1Str = `<strong>[1]</strong> Đoàn ${escapeHtml(uCfg.unit1.wardName)} &rarr; ${escapeHtml(uCfg.unit1.chiDoan)}`;
      const u2Str = uCfg.count === 2
        ? `<br/><strong>[2]</strong> ${uCfg.unit2.tiers.map(escapeHtml).join(' &rarr; ')}`
        : '';
      return `
        <tr>
          <td style="text-align:center;">${idx + 1}</td>
          <td style="text-align:center; font-weight:bold;">${escapeHtml(m.code)}</td>
          <td>${escapeHtml(m.name)}</td>
          <td style="text-align:center;">${escapeHtml(m.dob)}</td>
          <td style="text-align:center; mso-number-format:'\\@';">${escapeHtml(m.phone || '---')}</td>
          <td style="text-align:center;">${escapeHtml(m.doanJoinDate || '---')}</td>
          <td style="text-align:center; mso-number-format:'\\@';">${escapeHtml(m.cccd)}</td>
          <td>${escapeHtml(birthPlaceText)}</td>
          <td>${escapeHtml(m.hometown)}</td>
          <td>${escapeHtml(educationText)}</td>
          <td style="text-align:center;">${escapeHtml(llctText)}</td>
          <td>${escapeHtml(occupationText)}</td>
          <td style="text-align:center;">${escapeHtml(m.role)}</td>
          <td style="text-align:center;">${uCfg.count}</td>
          <td>${u1Str}${u2Str}</td>
        </tr>
      `;
    }
    const uCfg = normalizeHoiUnitConfig(m.unitConfig);
    const u1Str = `<strong>Ủy ban Hội LHTN ${escapeHtml(uCfg.unit1.wardName)}:</strong> ${escapeHtml(uCfg.unit1.chiDoan)}`;
    return `
      <tr>
        <td style="text-align:center;">${idx + 1}</td>
        <td style="text-align:center; font-weight:bold;">${escapeHtml(m.code)}</td>
        <td>${escapeHtml(m.name)}</td>
        <td style="text-align:center;">${escapeHtml(m.dob)}</td>
        <td style="text-align:center; mso-number-format:'\\@';">${escapeHtml(m.phone || '---')}</td>
        <td style="text-align:center; mso-number-format:'\\@';">${escapeHtml(m.cccd)}</td>
        <td>${escapeHtml(birthPlaceText)}</td>
        <td>${escapeHtml(m.hometown)}</td>
        <td>${escapeHtml(educationText)}</td>
        <td style="text-align:center;">${escapeHtml(llctText)}</td>
        <td>${escapeHtml(occupationText)}</td>
        <td style="text-align:center;">${escapeHtml(m.role)}</td>
        <td>${u1Str}</td>
      </tr>
    `;
  }).join('');

  const tableColumnHeadersHtml = `
    <tr>
      <th>STT</th>
      <th>${isDoan ? 'Mã ĐV' : 'Mã HV'}</th>
      <th>Họ và tên</th>
      <th>Ngày sinh</th>
      <th>Số ĐT</th>
      ${isDoan ? '<th>Ngày vào Đoàn</th>' : ''}
      <th>Số CCCD</th>
      <th>Nơi sinh</th>
      <th>Quê quán</th>
      <th>Trình độ học vấn</th>
      <th>Trình độ LLCT</th>
      <th>Nghề nghiệp</th>
      <th>Chức vụ</th>
      ${isDoan ? '<th>Số ĐV</th><th>Đơn vị hoạt động</th>' : '<th>Đơn vị hoạt động (Chi hội)</th>'}
    </tr>
  `;

  if (format === 'excel') {
    const totalCols = isDoan ? 15 : 13;
    const leftCols = 4;
    const rightCols = totalCols - leftCols;
    const excelReportHtml = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="UTF-8" />
        <title>${escapeHtml(titleText)}</title>
        <style>
          body { font-family: 'Times New Roman', serif; font-size: 13pt; color: #000; }
          table.data-grid { width: 100%; border-collapse: collapse; font-family: 'Times New Roman', serif; }
          table.data-grid th, table.data-grid td { border: 1px solid #000; padding: 6px 9px; font-size: 12pt; }
          table.data-grid th { background-color: #e0f2fe; font-weight: bold; text-align: center; }
          table.data-grid td.doc-hdr { border: none; text-align: center; vertical-align: middle; font-size: 13pt; padding: 2px 6px; }
        </style>
      </head>
      <body>
        <table class="data-grid">
          <thead>
            <tr>
              <td class="doc-hdr" colspan="${leftCols}" style="font-weight: normal;">${escapeHtml(headerInfo.parentUnit)}</td>
              <td class="doc-hdr" colspan="${rightCols}" style="font-weight: bold; text-decoration: underline;">${escapeHtml(headerInfo.nationalOrg)}</td>
            </tr>
            <tr>
              <td class="doc-hdr" colspan="${leftCols}" style="font-weight: bold;">${escapeHtml(headerInfo.subUnit)}</td>
              <td class="doc-hdr" colspan="${rightCols}"></td>
            </tr>
            <tr>
              <td class="doc-hdr" colspan="${leftCols}"></td>
              <td class="doc-hdr" colspan="${rightCols}" style="font-style: italic; font-weight: normal;">${escapeHtml(headerInfo.dateLineText)}</td>
            </tr>
            <tr><td colspan="${totalCols}" style="border: none; height: 10px;"></td></tr>
            <tr>
              <td colspan="${totalCols}" style="border: none; text-align: center; font-weight: bold; font-size: 16pt; padding: 8px 0;">${escapeHtml(titleText)}</td>
            </tr>
            <tr><td colspan="${totalCols}" style="border: none; height: 8px;"></td></tr>
            ${tableColumnHeadersHtml}
          </thead>
          <tbody>${tableRowsHtml}</tbody>
        </table>
      </body>
      </html>
    `;
    downloadBlob('\uFEFF' + excelReportHtml, `${filePrefix}_${dateStamp}.xls`, 'application/vnd.ms-excel;charset=utf-8;');
    appendSecurityAuditLog('EXPORT_MEMBERS', `Xuất Excel (.xls) ${isDoan ? 'Đoàn viên' : 'Hội viên'} (${list.length} hồ sơ)`);
    showToast(`Đã xuất ${filePrefix}_${dateStamp}.xls!`, 'success');
    return;
  }

  if (format === 'print') {
    const fullReportHtml = `
      <html lang="vi">
      <head>
        <meta charset="UTF-8" />
        <title>${escapeHtml(titleText)}</title>
        <style>
          body { font-family: 'Times New Roman', serif; font-size: 13pt; color: #000; padding: 20px; }
          table.header-table { width: 100%; border: none; margin-bottom: 22px; border-collapse: collapse; }
          table.header-table td { border: none; text-align: center; vertical-align: top; line-height: 1.4; }
          h2 { text-align: center; margin: 14px 0 16px; font-size: 16pt; }
          table.data-grid { width: 100%; border-collapse: collapse; }
          table.data-grid th, table.data-grid td { border: 1px solid #000; padding: 6px 9px; font-size: 12pt; }
          table.data-grid th { background-color: #e0f2fe; font-weight: bold; text-align: center; }
        </style>
      </head>
      <body>
        <table class="header-table">
          <tr>
            <td style="width: 46%;">${orgHeaderLeft}</td>
            <td style="width: 54%;">${orgHeaderRight}</td>
          </tr>
        </table>
        <h2>${escapeHtml(titleText)}</h2>
        <table class="data-grid">
          <thead>${tableColumnHeadersHtml}</thead>
          <tbody>${tableRowsHtml}</tbody>
        </table>
      </body>
      </html>
    `;
    const printWin = window.open('', '_blank', 'width=1050,height=760');
    if (printWin) {
      printWin.document.open();
      printWin.document.write(fullReportHtml);
      printWin.document.close();
      printWin.focus();
      setTimeout(() => printWin.print(), 300);
    }
    appendSecurityAuditLog('EXPORT_MEMBERS', `In / Lưu PDF ${isDoan ? 'Đoàn viên' : 'Hội viên'} (${list.length} hồ sơ)`);
  }
}

// ==========================================================================
// TIỆN ÍCH DÙNG CHUNG (DOWNLOAD BLOB, ESCAPE HTML, TOAST)
// ==========================================================================
function downloadBlob(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function showToast(message, type = 'success') {
  const container = document.getElementById('toast-container');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast-item ${type}`;
  toast.textContent = message;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transition = 'opacity 0.2s ease';
    setTimeout(() => toast.remove(), 200);
  }, 2800);
}

// ==========================================================================
// QUẢN LÝ CÔNG VĂN & VĂN BẢN ĐOÀN - HỘI KHU PHỐ 9 (UPLOAD, SỬA, XÓA, XEM, TẢI)
// ==========================================================================
const WARD_DOCS_STORAGE_KEY = 'CAP_PHUONGXA_WARD_DOCS_V1';
const WARD_DOCS_DB_NAME = 'CAP_PHUONGXA_WARD_DOCS_FILES_V1';
const WARD_DOCS_STORE_NAME = 'doc_files';

let kpDocsIssuerFilter = 'ALL';
let pendingDocFile = null;
let removeExistingDocAttachment = false;

function openWardDocsFileDb() {
  return new Promise((resolve) => {
    if (!window.indexedDB) {
      resolve(null);
      return;
    }
    try {
      const req = indexedDB.open(WARD_DOCS_DB_NAME, 1);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(WARD_DOCS_STORE_NAME)) {
          db.createObjectStore(WARD_DOCS_STORE_NAME);
        }
      };
      req.onsuccess = (e) => resolve(e.target.result);
      req.onerror = () => resolve(null);
    } catch (e) {
      resolve(null);
    }
  });
}

async function saveWardDocFileRecord(docId, fileObj) {
  if (!fileObj) return false;
  try {
    if (typeof window !== 'undefined' && window.KP9_SERVER_MODE && !isUserPortalMode() && window.KP9_API?.uploadAdminMedia) {
      const upRes = await window.KP9_API.uploadAdminMedia('ward_docs', docId, fileObj, fileObj.name || 'attachment');
      if (!upRes || !upRes.ok) {
        handleServerWriteResult(upRes, 'tệp công văn đính kèm');
        return false;
      }
    }
    const db = await openWardDocsFileDb();
    if (!db) return Boolean(window.KP9_SERVER_MODE);
    const buffer = await fileObj.arrayBuffer();
    const record = {
      name: fileObj.name,
      type: fileObj.type || 'application/octet-stream',
      size: fileObj.size || buffer.byteLength,
      buffer
    };
    return new Promise((resolve) => {
      const tx = db.transaction(WARD_DOCS_STORE_NAME, 'readwrite');
      tx.objectStore(WARD_DOCS_STORE_NAME).put(record, docId);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(Boolean(window.KP9_SERVER_MODE));
    });
  } catch (e) {
    return false;
  }
}

async function getWardDocFileRecord(docId) {
  try {
    const db = await openWardDocsFileDb();
    if (db) {
      const localRec = await new Promise((resolve) => {
        const tx = db.transaction(WARD_DOCS_STORE_NAME, 'readonly');
        const req = tx.objectStore(WARD_DOCS_STORE_NAME).get(docId);
        req.onsuccess = (e) => resolve(e.target.result || null);
        req.onerror = () => resolve(null);
      });
      if (localRec) return localRec;
    }
    if (typeof window !== 'undefined' && window.KP9_SERVER_MODE && window.KP9_API?.fetchServerMediaBlob) {
      const remote = await window.KP9_API.fetchServerMediaBlob('ward_docs', docId);
      if (remote && remote.blob) {
        const buffer = await remote.blob.arrayBuffer();
        const rec = {
          name: remote.fileName || 'attachment',
          type: remote.mimeType || 'application/octet-stream',
          size: remote.size || buffer.byteLength,
          buffer
        };
        if (db) {
          const tx = db.transaction(WARD_DOCS_STORE_NAME, 'readwrite');
          tx.objectStore(WARD_DOCS_STORE_NAME).put(rec, docId);
        }
        return rec;
      }
    }
    return null;
  } catch (e) {
    return null;
  }
}

async function deleteWardDocFileRecord(docId) {
  try {
    if (typeof window !== 'undefined' && window.KP9_SERVER_MODE && !isUserPortalMode() && window.KP9_API?.deleteAdminMedia) {
      await window.KP9_API.deleteAdminMedia('ward_docs', docId).catch(() => {});
    }
    const db = await openWardDocsFileDb();
    if (!db) return Boolean(window.KP9_SERVER_MODE);
    return new Promise((resolve) => {
      const tx = db.transaction(WARD_DOCS_STORE_NAME, 'readwrite');
      tx.objectStore(WARD_DOCS_STORE_NAME).delete(docId);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    });
  } catch (e) {
    return false;
  }
}

function buildSeedWardDocsList() {
  const doanHtml = `<!DOCTYPE html><html lang="vi"><head><meta charset="UTF-8"><title>Công văn 15-CV/ĐTN - Đoàn Phường Phú Thọ</title><style>body{font-family:'Times New Roman',serif;max-width:780px;margin:32px auto;padding:24px;line-height:1.6;color:#111;}table{width:100%;border-collapse:collapse;margin-bottom:20px;}td{text-align:center;vertical-align:top;width:50%;}</style></head><body><table><tr><td>ĐOÀN TNCS HỒ CHÍ MINH PHƯỜNG PHÚ THỌ<br><strong>BCH ĐOÀN PHƯỜNG PHÚ THỌ</strong><br>Số: 15-CV/ĐTN</td><td><strong>ĐOÀN TNCS HỒ CHÍ MINH</strong><br><em>Phú Thọ, ngày 10 tháng 11 năm 2026</em></td></tr></table><h3 style="text-align:center;">CÔNG VĂN<br><small>V/v triển khai đợt sinh hoạt chính trị và ra quân Ngày Chủ nhật xanh tại Chi đoàn Khu phố 9</small></h3><p><strong>Kính gửi:</strong> Ban Chấp hành Chi đoàn Khu phố 9 — Đoàn TNCS Hồ Chí Minh Phường Phú Thọ.</p><p>Thực hiện chương trình công tác Đoàn và phong trào thanh thiếu nhi năm 2026, Ban Thường vụ Đoàn Phường Phú Thọ đề nghị Chi đoàn Khu phố 9 triển khai đợt sinh hoạt chính trị theo chủ điểm tháng và đồng loạt ra quân Ngày Chủ nhật xanh trên địa bàn Khu phố 9 vào sáng Chủ nhật tuần này.</p><p>Đơn vị tổng hợp số lượng đoàn viên tham gia và hình ảnh hoạt động gửi báo cáo về Văn phòng Đoàn Phường sau khi kết thúc.</p><p style="text-align:right;margin-top:28px;"><strong>TM. BAN THƯỜNG VỤ ĐOÀN PHƯỜNG</strong><br><em>(Đã ký)</em></p></body></html>`;
  const hoiHtml = `<!DOCTYPE html><html lang="vi"><head><meta charset="UTF-8"><title>Kế hoạch 09-KH/UBH - Ủy ban Hội LHTN Phường Phú Thọ</title><style>body{font-family:'Times New Roman',serif;max-width:780px;margin:32px auto;padding:24px;line-height:1.6;color:#111;}table{width:100%;border-collapse:collapse;margin-bottom:20px;}td{text-align:center;vertical-align:top;width:50%;}</style></head><body><table><tr><td>ỦY BAN HỘI LHTN VIỆT NAM PHƯỜNG PHÚ THỌ<br><strong>BAN THƯ KÝ ỦY BAN HỘI</strong><br>Số: 09-KH/UBH</td><td><strong>HỘI LIÊN HIỆP THANH NIÊN VIỆT NAM</strong><br><em>Phú Thọ, ngày 12 tháng 11 năm 2026</em></td></tr></table><h3 style="text-align:center;">KẾ HOẠCH<br><small>Tổ chức Ngày hội Thanh niên khỏe và giao lưu kỹ năng công tác Hội tại Chi hội LHTN Khu phố 9</small></h3><p><strong>Kính gửi:</strong> Ban Điều hành Chi hội LHTN Việt Nam Khu phố 9 — Phường Phú Thọ.</p><p>Ủy ban Hội LHTN Việt Nam Phường Phú Thọ ban hành kế hoạch tổ chức Ngày hội Thanh niên khỏe và giao lưu kỹ năng công tác Hội chào mừng các ngày lễ lớn tại Trung tâm Văn hóa Phường.</p><p>Đề nghị Chi hội LHTN Khu phố 9 lập danh sách hội viên tham gia và gửi về Ủy ban Hội LHTN Việt Nam Phường Phú Thọ trước ngày 20/11/2026.</p><p style="text-align:right;margin-top:28px;"><strong>TM. ỦY BAN HỘI LHTN PHƯỜNG</strong><br><em>(Đã ký)</em></p></body></html>`;

  return [
    {
      id: 'doc-seed-hoi-01',
      issuer: 'hoi',
      targetMode: 'ALL',
      targetScopes: ['kp-9'],
      docNumber: '09-KH/UBH',
      docType: 'Kế hoạch',
      title: 'Kế hoạch tổ chức Ngày hội Thanh niên khỏe và giao lưu kỹ năng công tác Hội',
      issueDate: '12/11/2026',
      summary: 'Ủy ban Hội LHTN Việt Nam Phường Phú Thọ triển khai đến Chi hội Khu phố 9 về việc đăng ký lực lượng hội viên tham gia Ngày hội giao lưu kỹ năng - ngoại ngữ.',
      hasFile: true,
      fileName: 'Ke_hoach_09_UBH_Phuong_Phu_Tho.html',
      fileSize: hoiHtml.length,
      seedHtmlContent: hoiHtml,
      createdAt: '2026-11-12T08:30:00.000Z'
    },
    {
      id: 'doc-seed-doan-01',
      issuer: 'doan',
      targetMode: 'ALL',
      targetScopes: ['kp-9'],
      docNumber: '15-CV/ĐTN',
      docType: 'Công văn',
      title: 'V/v triển khai đợt sinh hoạt chính trị và ra quân Ngày Chủ nhật xanh',
      issueDate: '10/11/2026',
      summary: 'Ban Thường vụ Đoàn Phường Phú Thọ đề nghị Chi đoàn Khu phố 9 tổ chức sinh hoạt chủ điểm tháng và ra quân Ngày Chủ nhật xanh trên địa bàn khu phố.',
      hasFile: true,
      fileName: 'Cong_van_15_DTN_Phuong_Phu_Tho.html',
      fileSize: doanHtml.length,
      seedHtmlContent: doanHtml,
      createdAt: '2026-11-10T08:00:00.000Z'
    }
  ];
}

function ensureDefaultWardDocsSeeded() {
  try {
    if (localStorage.getItem(WARD_DOCS_STORAGE_KEY) === null) {
      localStorage.setItem(WARD_DOCS_STORAGE_KEY, JSON.stringify(buildSeedWardDocsList()));
    }
  } catch (e) {}
}

function readWardDocsMetaList() {
  ensureDefaultWardDocsSeeded();
  const list = readJsonLocalStorageSafe(WARD_DOCS_STORAGE_KEY, []);
  return Array.isArray(list) ? list : [];
}

function saveWardDocsMetaList(list) {
  try {
    const clean = Array.isArray(list) ? list : [];
    localStorage.setItem(WARD_DOCS_STORAGE_KEY, JSON.stringify(clean));
    markLocalPublicDataUpdated();
    if (typeof window !== 'undefined' && window.KP9_SERVER_MODE && !isUserPortalMode() && typeof scheduleServerCollectionSync === 'function') {
      scheduleServerCollectionSync('ward_docs', clean);
    }
  } catch (e) {
    console.warn('Không thể lưu danh sách công văn:', e);
  }
}

function formatDocDisplayDate(rawDate) {
  const s = String(rawDate || '').trim();
  if (!s) return '---';
  const isoMatch = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoMatch) return `${isoMatch[3]}/${isoMatch[2]}/${isoMatch[1]}`;
  return s;
}

function formatDocFileSize(bytes) {
  const b = Number(bytes) || 0;
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / (1024 * 1024)).toFixed(2)} MB`;
}

function getKp9DocsList() {
  const all = readWardDocsMetaList();
  return all.filter(doc => {
    if (doc.targetMode !== 'CUSTOM') return true;
    const targets = Array.isArray(doc.targetScopes) ? doc.targetScopes : [];
    return targets.length === 0 || targets.includes(KP9_CONFIG.scopeId);
  });
}

async function downloadWardDocAttachment(docId) {
  const docs = readWardDocsMetaList();
  const docMeta = docs.find(d => d.id === docId);
  const record = await getWardDocFileRecord(docId);
  if (record && record.buffer) {
    const blob = new Blob([record.buffer], { type: record.type || 'application/octet-stream' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = record.name || docMeta?.fileName || 'cong-van-kp9';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    showToast(`Đang tải xuống: ${a.download}`, 'success');
    return;
  }
  if (docMeta && docMeta.seedHtmlContent) {
    const fileName = docMeta.fileName || `${docMeta.id}.html`;
    downloadBlob(docMeta.seedHtmlContent, fileName, 'text/html;charset=utf-8');
    showToast(`Đang tải xuống: ${fileName}`, 'success');
    return;
  }
  showToast('Văn bản này không có tệp đính kèm.', 'warning');
}

function openDocSandboxPreviewModal(title, htmlString) {
  const modal = document.getElementById('doc-sandbox-preview-modal');
  const titleEl = document.getElementById('doc-sandbox-preview-title');
  const iframe = document.getElementById('doc-sandbox-iframe');
  if (!modal || !iframe) return;
  if (titleEl) titleEl.textContent = `📄 ${title || 'Xem trước văn bản an toàn'}`;
  iframe.setAttribute('sandbox', '');
  iframe.srcdoc = String(htmlString || '');
  modal.classList.add('open');
}

function closeDocSandboxPreviewModal() {
  const modal = document.getElementById('doc-sandbox-preview-modal');
  const iframe = document.getElementById('doc-sandbox-iframe');
  if (modal) modal.classList.remove('open');
  if (iframe) iframe.srcdoc = '';
}

async function previewWardDocAttachment(docId) {
  const docs = readWardDocsMetaList();
  const docMeta = docs.find(d => d.id === docId);
  const record = await getWardDocFileRecord(docId);
  if (record && record.buffer) {
    const type = (record.type || '').toLowerCase();
    const name = (record.name || '').toLowerCase();
    if (type.includes('svg') || name.endsWith('.svg')) {
      showToast('Tệp SVG được chuyển sang tải xuống để đảm bảo an toàn.', 'info');
      downloadWardDocAttachment(docId);
      return;
    }
    if (type.includes('html') || name.endsWith('.html') || name.endsWith('.htm')) {
      const htmlText = new TextDecoder('utf-8').decode(record.buffer);
      openDocSandboxPreviewModal(record.name || docMeta?.title || 'Văn bản HTML', htmlText);
      return;
    }
    const isPreviewable = type.includes('pdf') || (type.startsWith('image/') && !type.includes('svg')) || (type.startsWith('text/') && !type.includes('html')) || name.endsWith('.pdf') || name.endsWith('.png') || name.endsWith('.jpg') || name.endsWith('.jpeg') || name.endsWith('.txt');
    if (!isPreviewable) {
      downloadWardDocAttachment(docId);
      return;
    }
    const blob = new Blob([record.buffer], { type: record.type || 'application/pdf' });
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank', 'noopener,noreferrer');
    return;
  }
  if (docMeta && docMeta.seedHtmlContent) {
    openDocSandboxPreviewModal(docMeta.title || docMeta.fileName || 'Văn bản mẫu', docMeta.seedHtmlContent);
    return;
  }
  showToast('Không tìm thấy tệp đính kèm để xem trước!', 'warning');
}

function setKpDocsIssuerFilter(filter, btnEl) {
  kpDocsIssuerFilter = filter;
  document.querySelectorAll('#view-docs .kp-doc-filter-btn').forEach(b => b.classList.remove('active'));
  if (btnEl) btnEl.classList.add('active');
  renderKpDocsView();
}

const DOC_LEVEL_LABELS = {
  CENTRAL: 'Cấp Trung ương',
  CITY: 'Cấp Thành phố',
  WARD: 'Cấp Phường',
  KP9: 'Cấp Khu phố (Chi Đoàn)'
};

function buildKpDocsCardsHtml(docs) {
  if (!Array.isArray(docs) || docs.length === 0) {
    return `
      <div style="text-align:center; padding:36px 16px; color:var(--text-muted); border:1.5px dashed var(--border-strong); border-radius:12px; background:#ffffff;">
        Chưa có công văn, văn bản nào khớp bộ lọc. Nhấn <strong>"+ Upload / Thêm Công Văn"</strong> để tải văn bản mới lên!
      </div>
    `;
  }

  return docs.map(d => {
    const isHoi = d.issuer === 'hoi';
    const docLevel = DOC_LEVEL_LABELS[d.docLevel] ? d.docLevel : 'WARD';
    const levelLabel = docLevel === 'KP9'
      ? (isHoi ? 'Cấp Khu phố (Chi Hội)' : 'Cấp Khu phố (Chi Đoàn)')
      : DOC_LEVEL_LABELS[docLevel];
    const issuerText = isHoi
      ? `Hội LHTN Việt Nam — ${levelLabel}`
      : `Đoàn TNCS Hồ Chí Minh — ${levelLabel}`;
    const issuerLogo = isHoi ? 'assets/images/HoiLHTN.png' : 'assets/images/Huy_Hiệu_Đoàn.png';
    const fallbackLogo = isHoi ? 'assets/images/HoiLHTN.png' : 'assets/images/Huy_Hieu_Doan.png';
    const targetBadge = `${isHoi ? '🌿 Hội LHTN' : '📘 Đoàn TN'} • ${levelLabel}`;

    return `
      <div class="doc-item-card ${isHoi ? 'doc-hoi' : 'doc-doan'}">
        <div class="doc-item-head">
          <div class="doc-item-issuer">
            <img src="${issuerLogo}" onerror="this.src='${fallbackLogo}'" alt="${escapeHtml(issuerText)}" />
            <div>
              <span class="doc-issuer-tag ${isHoi ? 'hoi' : 'doan'}">${escapeHtml(issuerText)}</span>
              <div class="doc-item-meta">${escapeHtml(d.docType || 'Công văn')}${d.docNumber ? ` • Số: <strong>${escapeHtml(d.docNumber)}</strong>` : ''} • Ngày ban hành: <strong>${escapeHtml(formatDocDisplayDate(d.issueDate))}</strong></div>
            </div>
          </div>
          <div style="display:flex; align-items:center; gap:6px; flex-wrap:wrap;">
            <span class="doc-target-unit-badge ${isHoi ? 'hoi' : 'doan'}">${targetBadge}</span>
            ${!isUserPortalMode() ? `
            <div class="row-actions">
              <button type="button" class="icon-btn edit" title="Sửa công văn / văn bản" onclick="openDocModal('${d.id}')">✎</button>
              <button type="button" class="icon-btn delete" title="Xóa công văn / văn bản" onclick="deleteKpDoc('${d.id}')">🗑</button>
            </div>
            ` : ''}
          </div>
        </div>
        <div class="doc-item-title">${escapeHtml(d.title)}</div>
        ${d.summary ? `<div class="doc-item-summary">${escapeHtml(d.summary)}</div>` : ''}
        <div class="doc-item-footer">
          <span class="doc-file-chip">${d.hasFile ? `📎 ${escapeHtml(d.fileName)} (${formatDocFileSize(d.fileSize)})` : '📄 Văn bản lưu nội dung (không kèm tệp)'}</span>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            ${d.hasFile ? `
              <button type="button" class="btn btn-outline btn-xs" onclick="previewWardDocAttachment('${d.id}')">👁️ Xem văn bản</button>
              <button type="button" class="btn ${isHoi ? 'btn-hoi' : 'btn-primary'} btn-xs" onclick="downloadWardDocAttachment('${d.id}')">⬇️ Tải xuống</button>
            ` : ''}
          </div>
        </div>
      </div>
    `;
  }).join('');
}

function renderKpDocsView() {
  const docs = getKp9DocsList();
  const doanDocs = docs.filter(d => d.issuer !== 'hoi');
  const hoiDocs = docs.filter(d => d.issuer === 'hoi');

  const navBadge = document.getElementById('nav-count-docs');
  if (navBadge) navBadge.textContent = docs.length;

  const statsEl = document.getElementById('stats-kp-docs');
  if (statsEl) {
    statsEl.innerHTML = `
      <div class="stat-chip">Tổng văn bản KP 9: <strong>${docs.length}</strong></div>
      <div class="stat-chip">Chi đoàn KP 9: <strong>${doanDocs.length}</strong></div>
      <div class="stat-chip">Chi hội LHTN KP 9: <strong>${hoiDocs.length}</strong></div>
    `;
  }

  const cntAll = document.getElementById('kp-doc-count-all');
  const cntDoan = document.getElementById('kp-doc-count-doan');
  const cntHoi = document.getElementById('kp-doc-count-hoi');
  if (cntAll) cntAll.textContent = docs.length;
  if (cntDoan) cntDoan.textContent = doanDocs.length;
  if (cntHoi) cntHoi.textContent = hoiDocs.length;

  const container = document.getElementById('kp-docs-list-container');
  if (!container) return;

  const q = (document.getElementById('search-kp-docs')?.value || '').trim().toLowerCase();
  const docType = document.getElementById('filter-type-kp-docs')?.value || 'ALL';
  const docLevel = document.getElementById('filter-level-kp-docs')?.value || 'ALL';

  const filtered = docs.filter(d => {
    const issuer = d.issuer === 'hoi' ? 'hoi' : 'doan';
    const level = DOC_LEVEL_LABELS[d.docLevel] ? d.docLevel : 'WARD';
    if (kpDocsIssuerFilter !== 'ALL' && issuer !== kpDocsIssuerFilter) return false;
    if (docType !== 'ALL' && (d.docType || 'Công văn') !== docType) return false;
    if (docLevel !== 'ALL' && level !== docLevel) return false;
    if (!q) return true;
    return (
      (d.docNumber || '').toLowerCase().includes(q) ||
      (d.title || '').toLowerCase().includes(q) ||
      (d.summary || '').toLowerCase().includes(q) ||
      (d.docType || '').toLowerCase().includes(q)
    );
  });

  container.innerHTML = buildKpDocsCardsHtml(filtered);
}

function onDocModalIssuerChange(issuer) {
  const header = document.getElementById('doc-modal-header');
  const logo = document.getElementById('doc-modal-logo');
  const optDoan = document.getElementById('doc-issuer-opt-doan');
  const optHoi = document.getElementById('doc-issuer-opt-hoi');

  const isHoi = issuer === 'hoi';
  if (header) header.classList.toggle('hoi-header', isHoi);
  if (logo) logo.src = isHoi ? 'assets/images/HoiLHTN.png' : 'assets/images/Huy_Hiệu_Đoàn.png';
  if (optDoan) optDoan.classList.toggle('active-doan', !isHoi);
  if (optHoi) optHoi.classList.toggle('active-hoi', isHoi);
}

function handleDocFileSelect(inputEl) {
  const file = inputEl.files && inputEl.files[0];
  const statusEl = document.getElementById('doc-form-file-status');
  const clearBtn = document.getElementById('btn-clear-doc-file');
  if (!file) return;

  pendingDocFile = file;
  removeExistingDocAttachment = false;
  if (statusEl) {
    statusEl.textContent = `✓ Đã chọn tệp đính kèm: ${file.name} (${formatDocFileSize(file.size)})`;
    statusEl.style.color = 'var(--doan-primary)';
  }
  if (clearBtn) clearBtn.style.display = 'inline-flex';
}

function clearSelectedDocAttachment() {
  pendingDocFile = null;
  removeExistingDocAttachment = true;
  const fileInput = document.getElementById('doc-form-file');
  if (fileInput) fileInput.value = '';
  const statusEl = document.getElementById('doc-form-file-status');
  if (statusEl) {
    statusEl.textContent = 'Không đính kèm tệp (chỉ lưu thông tin trích yếu văn bản).';
    statusEl.style.color = 'var(--text-secondary)';
  }
  const clearBtn = document.getElementById('btn-clear-doc-file');
  if (clearBtn) clearBtn.style.display = 'none';
}

function openDocModal(docId = '') {
  if (isUserPortalMode()) return;
  const modal = document.getElementById('doc-modal');
  if (!modal) return;

  pendingDocFile = null;
  removeExistingDocAttachment = false;
  const fileInput = document.getElementById('doc-form-file');
  if (fileInput) fileInput.value = '';

  const titleEl = document.getElementById('doc-modal-title');
  const statusEl = document.getElementById('doc-form-file-status');
  const clearBtn = document.getElementById('btn-clear-doc-file');
  document.getElementById('doc-form-id').value = docId;

  const docs = readWardDocsMetaList();
  const existing = docId ? docs.find(d => d.id === docId) : null;

  if (existing) {
    const issuer = existing.issuer === 'hoi' ? 'hoi' : 'doan';
    titleEl.textContent = `Cập nhật Công văn / Văn bản`;
    const radio = document.querySelector(`input[name="doc-form-issuer"][value="${issuer}"]`);
    if (radio) radio.checked = true;
    onDocModalIssuerChange(issuer);

    document.getElementById('doc-form-level').value = DOC_LEVEL_LABELS[existing.docLevel] ? existing.docLevel : 'WARD';
    document.getElementById('doc-form-number').value = existing.docNumber || '';
    document.getElementById('doc-form-type').value = existing.docType || 'Công văn';
    document.getElementById('doc-form-date').value = formatDocDisplayDate(existing.issueDate) !== '---'
      ? formatDocDisplayDate(existing.issueDate)
      : '';
    document.getElementById('doc-form-title').value = existing.title || '';
    document.getElementById('doc-form-summary').value = existing.summary || '';

    if (existing.hasFile && existing.fileName) {
      statusEl.textContent = `📎 Đang đính kèm: ${existing.fileName} (${formatDocFileSize(existing.fileSize)})`;
      statusEl.style.color = 'var(--doan-primary)';
      if (clearBtn) clearBtn.style.display = 'inline-flex';
    } else {
      statusEl.textContent = 'Chưa có tệp đính kèm (tùy chọn tải lên PDF, Word, Excel, Ảnh, HTML...).';
      statusEl.style.color = 'var(--text-secondary)';
      if (clearBtn) clearBtn.style.display = 'none';
    }
  } else {
    const defaultIssuer = kpDocsIssuerFilter === 'hoi' ? 'hoi' : 'doan';
    titleEl.textContent = 'Upload / Thêm Công Văn & Văn Bản Mới';
    const radio = document.querySelector(`input[name="doc-form-issuer"][value="${defaultIssuer}"]`);
    if (radio) radio.checked = true;
    onDocModalIssuerChange(defaultIssuer);

    const today = new Date();
    const todayStr = `${String(today.getDate()).padStart(2, '0')}/${String(today.getMonth() + 1).padStart(2, '0')}/${today.getFullYear()}`;

    document.getElementById('doc-form-level').value = 'WARD';
    document.getElementById('doc-form-number').value = '';
    document.getElementById('doc-form-type').value = 'Công văn';
    document.getElementById('doc-form-date').value = todayStr;
    document.getElementById('doc-form-title').value = '';
    document.getElementById('doc-form-summary').value = '';
    statusEl.textContent = 'Chưa chọn tệp (hỗ trợ PDF, Word, Excel, PowerPoint, Ảnh, HTML, TXT...).';
    statusEl.style.color = 'var(--text-secondary)';
    if (clearBtn) clearBtn.style.display = 'none';
  }

  modal.classList.add('open');
}

function closeDocModal() {
  document.getElementById('doc-modal')?.classList.remove('open');
}

async function handleDocFormSubmit(e) {
  e.preventDefault();
  const docId = document.getElementById('doc-form-id').value.trim();
  const issuer = document.querySelector('input[name="doc-form-issuer"]:checked')?.value || 'doan';
  const docLevel = document.getElementById('doc-form-level')?.value || 'WARD';
  const docNumber = document.getElementById('doc-form-number').value.trim();
  const docType = document.getElementById('doc-form-type').value || 'Công văn';
  const issueDate = document.getElementById('doc-form-date').value.trim();
  const title = document.getElementById('doc-form-title').value.trim();
  const summary = document.getElementById('doc-form-summary').value.trim();

  if (!title) {
    showToast('Vui lòng nhập tiêu đề / trích yếu văn bản!', 'danger');
    return;
  }

  const allDocs = readWardDocsMetaList();

  if (docId) {
    const idx = allDocs.findIndex(d => d.id === docId);
    if (idx !== -1) {
      const current = allDocs[idx];
      let hasFile = Boolean(current.hasFile);
      let fileName = current.fileName || '';
      let fileSize = current.fileSize || 0;
      let seedHtmlContent = current.seedHtmlContent;

      if (pendingDocFile) {
        await saveWardDocFileRecord(docId, pendingDocFile);
        hasFile = true;
        fileName = pendingDocFile.name;
        fileSize = pendingDocFile.size;
        seedHtmlContent = undefined;
      } else if (removeExistingDocAttachment) {
        await deleteWardDocFileRecord(docId);
        hasFile = false;
        fileName = '';
        fileSize = 0;
        seedHtmlContent = undefined;
      }

      allDocs[idx] = {
        ...current,
        issuer,
        docLevel,
        docNumber,
        docType,
        issueDate,
        title,
        summary,
        hasFile,
        fileName,
        fileSize,
        ...(seedHtmlContent ? { seedHtmlContent } : {})
      };
      if (!seedHtmlContent) delete allDocs[idx].seedHtmlContent;

      saveWardDocsMetaList(allDocs);
      closeDocModal();
      renderKpDocsView();
      showToast(`Đã cập nhật văn bản "${title}"!`, 'success');
      return;
    }
  }

  const newId = `doc-kp9-${Date.now()}`;
  let hasFile = false;
  let fileName = '';
  let fileSize = 0;

  if (pendingDocFile) {
    const saved = await saveWardDocFileRecord(newId, pendingDocFile);
    if (saved) {
      hasFile = true;
      fileName = pendingDocFile.name;
      fileSize = pendingDocFile.size;
    }
  }

  allDocs.unshift({
    id: newId,
    issuer,
    docLevel,
    targetMode: 'ALL',
    targetScopes: [KP9_CONFIG.scopeId],
    docNumber,
    docType,
    title,
    issueDate,
    summary,
    hasFile,
    fileName,
    fileSize,
    createdAt: new Date().toISOString()
  });

  saveWardDocsMetaList(allDocs);
  closeDocModal();
  renderKpDocsView();
  showToast(`Đã tải lên & lưu văn bản "${title}"!`, 'success');
}

async function deleteKpDoc(docId) {
  if (isUserPortalMode()) return;
  const allDocs = readWardDocsMetaList();
  const target = allDocs.find(d => d.id === docId);
  if (!target) return;

  if (!confirm(`Bạn có chắc chắn muốn xóa văn bản "${target.title}"?`)) {
    return;
  }

  await deleteWardDocFileRecord(docId);
  const remaining = allDocs.filter(d => d.id !== docId);
  saveWardDocsMetaList(remaining);
  renderKpDocsView();
  showToast(`Đã xóa văn bản "${target.title}"!`, 'warning');
}

window.addEventListener('storage', (e) => {
  if (!e.key || e.key === WARD_DOCS_STORAGE_KEY) {
    renderKpDocsView();
  }
  if (!e.key || e.key === CALENDAR_EVENTS_STORAGE_KEY) {
    renderMonthlyActivityCalendar();
  }
});

// ==========================================================================
// LỊCH SỰ KIỆN HÀNG THÁNG ĐOÀN - HỘI (CHUẨN QUỐC TẾ, THOÁNG GỌN, ẢNH & TRAILER)
// ==========================================================================
const CALENDAR_EVENTS_STORAGE_KEY = 'QLDV_CALENDAR_EVENTS_V1';
const CALENDAR_EVENTS_SEEDED_KEY = 'QLDV_CALENDAR_EVENTS_SEEDED_V1';
const CALENDAR_IMAGES_DB_NAME = 'QLDV_CALENDAR_IMAGES_DB_V1';
const CALENDAR_IMAGES_STORE_NAME = 'event_images';
const CALENDAR_TRAILERS_STORE_NAME = 'event_trailers';

const CALENDAR_LEVEL_META = {
  KP9: { label: 'Cấp khu phố', shortLabel: 'Cấp khu phố' },
  WARD: { label: 'Cấp phường', shortLabel: 'Cấp phường' },
  CITY: { label: 'Cấp thành phố', shortLabel: 'Cấp thành phố' },
  CENTRAL: { label: 'Cấp Trung ương', shortLabel: 'Cấp Trung ương' }
};

const CALENDAR_ORG_META = {
  DOAN: 'Đoàn Thanh niên',
  HOI: 'Hội LHTN Việt Nam',
  BOTH: 'Cả hai'
};

const VN_WEEKDAYS_FULL = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

let calendarBoardState = {
  viewMode: 'month',
  month: new Date().getMonth() + 1,
  year: new Date().getFullYear(),
  weekAnchorStr: '',
  selectedDateStr: '',
  levelFilter: 'ALL'
};

let pendingActivityImageFile = null;
let pendingActivityImageDataUrl = '';
let removeExistingActivityImage = false;

let pendingActivityTrailerFile = null;
let removeExistingActivityTrailer = false;
let activeFormObjectUrls = [];
let activeDetailObjectUrls = [];

function normalizeCalendarLevel(lv) {
  if (lv === 'CENTRAL' || lv === 'CITY' || lv === 'WARD' || lv === 'KP9') return lv;
  if (lv === 'LINKED') return 'WARD';
  return 'KP9';
}

function normalizeCalendarOrg(org) {
  if (org === 'DOAN' || org === 'HOI' || org === 'BOTH') return org;
  if (org === 'JOINT_UNITS') return 'DOAN';
  return 'DOAN';
}

function revokeUrlList(urlArr) {
  while (urlArr.length > 0) {
    const u = urlArr.pop();
    try { URL.revokeObjectURL(u); } catch (e) {}
  }
}

function formatDateDMY(day, month, year) {
  return `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}/${year}`;
}

function getTodayFormattedDate() {
  const now = new Date();
  return formatDateDMY(now.getDate(), now.getMonth() + 1, now.getFullYear());
}

function parseVnDateParts(dateStr) {
  const match = String(dateStr || '').trim().match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (!match) return null;
  const day = parseInt(match[1], 10);
  const month = parseInt(match[2], 10);
  const year = parseInt(match[3], 10);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  return { day, month, year };
}

function openCalendarMediaDb() {
  return new Promise((resolve, reject) => {
    if (!window.indexedDB) {
      reject(new Error('Trình duyệt không hỗ trợ IndexedDB'));
      return;
    }
    const req = indexedDB.open(CALENDAR_IMAGES_DB_NAME, 2);
    req.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(CALENDAR_IMAGES_STORE_NAME)) {
        db.createObjectStore(CALENDAR_IMAGES_STORE_NAME, { keyPath: 'eventId' });
      }
      if (!db.objectStoreNames.contains(CALENDAR_TRAILERS_STORE_NAME)) {
        db.createObjectStore(CALENDAR_TRAILERS_STORE_NAME, { keyPath: 'eventId' });
      }
    };
    req.onsuccess = (e) => resolve(e.target.result);
    req.onerror = (e) => reject(e.target.error);
  });
}

function getServerCalendarMediaCategory(storeName) {
  return storeName === CALENDAR_TRAILERS_STORE_NAME ? 'calendar_trailers' : 'calendar_images';
}

async function saveCalendarMediaRecord(storeName, eventId, fileObj) {
  try {
    if (typeof window !== 'undefined' && window.KP9_SERVER_MODE && !isUserPortalMode() && window.KP9_API?.uploadAdminMedia) {
      const category = getServerCalendarMediaCategory(storeName);
      const upRes = await window.KP9_API.uploadAdminMedia(category, eventId, fileObj, fileObj.name || 'media');
      if (!upRes || !upRes.ok) {
        handleServerWriteResult(upRes, 'tệp media lịch hoạt động');
        return false;
      }
    }
    const db = await openCalendarMediaDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).put({
        eventId,
        fileName: fileObj.name || 'media',
        fileType: fileObj.type || '',
        fileSize: fileObj.size || 0,
        blob: fileObj,
        updatedAt: Date.now()
      });
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(Boolean(window.KP9_SERVER_MODE));
    });
  } catch (err) {
    console.warn('Lỗi lưu media sự kiện vào IndexedDB:', err);
    return Boolean(window.KP9_SERVER_MODE);
  }
}

async function getCalendarMediaRecord(storeName, eventId) {
  try {
    const db = await openCalendarMediaDb();
    const localRec = await new Promise((resolve) => {
      const tx = db.transaction(storeName, 'readonly');
      const req = tx.objectStore(storeName).get(eventId);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
    if (localRec) return localRec;

    if (typeof window !== 'undefined' && window.KP9_SERVER_MODE && window.KP9_API?.fetchServerMediaBlob) {
      const category = getServerCalendarMediaCategory(storeName);
      const remote = await window.KP9_API.fetchServerMediaBlob(category, eventId);
      if (remote && remote.blob) {
        const rec = {
          eventId,
          fileName: remote.fileName || 'media',
          fileType: remote.mimeType || remote.blob.type || '',
          fileSize: remote.size || remote.blob.size,
          blob: remote.blob,
          updatedAt: Date.now()
        };
        const tx = db.transaction(storeName, 'readwrite');
        tx.objectStore(storeName).put(rec);
        return rec;
      }
    }
    return null;
  } catch (err) {
    return null;
  }
}

async function deleteCalendarMediaRecord(storeName, eventId) {
  try {
    if (typeof window !== 'undefined' && window.KP9_SERVER_MODE && !isUserPortalMode() && window.KP9_API?.deleteAdminMedia) {
      const category = getServerCalendarMediaCategory(storeName);
      await window.KP9_API.deleteAdminMedia(category, eventId).catch(() => {});
    }
    const db = await openCalendarMediaDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).delete(eventId);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    });
  } catch (err) {
    return false;
  }
}

function saveActivityEventImageRecord(eventId, fileObj) {
  return saveCalendarMediaRecord(CALENDAR_IMAGES_STORE_NAME, eventId, fileObj);
}
function getActivityEventImageRecord(eventId) {
  return getCalendarMediaRecord(CALENDAR_IMAGES_STORE_NAME, eventId);
}
function deleteActivityEventImageRecord(eventId) {
  return deleteCalendarMediaRecord(CALENDAR_IMAGES_STORE_NAME, eventId);
}

function saveActivityEventTrailerRecord(eventId, fileObj) {
  return saveCalendarMediaRecord(CALENDAR_TRAILERS_STORE_NAME, eventId, fileObj);
}
function getActivityEventTrailerRecord(eventId) {
  return getCalendarMediaRecord(CALENDAR_TRAILERS_STORE_NAME, eventId);
}
function deleteActivityEventTrailerRecord(eventId) {
  return deleteCalendarMediaRecord(CALENDAR_TRAILERS_STORE_NAME, eventId);
}

function readCalendarEventsList() {
  const list = readJsonLocalStorageSafe(CALENDAR_EVENTS_STORAGE_KEY, []);
  if (!Array.isArray(list)) return [];
  return list.map(ev => ({
    ...ev,
    level: normalizeCalendarLevel(ev.level),
    org: normalizeCalendarOrg(ev.org)
  }));
}

function saveCalendarEventsList(list) {
  try {
    const clean = Array.isArray(list) ? list : [];
    localStorage.setItem(CALENDAR_EVENTS_STORAGE_KEY, JSON.stringify(clean));
    markLocalPublicDataUpdated();
    if (typeof window !== 'undefined' && window.KP9_SERVER_MODE && !isUserPortalMode() && typeof scheduleServerCollectionSync === 'function') {
      scheduleServerCollectionSync('calendar_events', clean);
    }
  } catch (err) {
    console.warn('Không thể lưu lịch sự kiện:', err);
  }
}

function ensureDefaultCalendarEventsSeeded() {
  try {
    if (localStorage.getItem(CALENDAR_EVENTS_SEEDED_KEY)) return;
  } catch (e) {}

  const existing = readCalendarEventsList();
  if (existing.length > 0) {
    try { localStorage.setItem(CALENDAR_EVENTS_SEEDED_KEY, '1'); } catch (e) {}
    return;
  }

  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth() + 1;
  const todayDay = now.getDate();
  const daysInMonth = new Date(y, m, 0).getDate();
  const safeDay = (d) => Math.min(Math.max(1, d), daysInMonth);

  const seedEvents = [
    {
      id: 'ev-seed-1',
      title: 'Sinh hoạt Chi đoàn & Chi hội Khu phố 9 định kỳ',
      date: formatDateDMY(todayDay, m, y),
      startTime: '19:00',
      endTime: '20:30',
      level: 'KP9',
      org: 'BOTH',
      personnel: 'BCH Chi đoàn KP9, Chi hội KP9 và toàn thể ĐV-HV',
      location: 'Điểm sinh hoạt Khu phố 9 — Phường Phú Thọ',
      content: 'Triển khai công tác tháng, rà soát danh sách đoàn viên – hội viên và phân công lực lượng tham gia các hoạt động.',
      hasImage: false,
      imageName: '',
      hasTrailerFile: false,
      trailerFileName: '',
      trailerUrl: '',
      createdAt: new Date().toISOString()
    },
    {
      id: 'ev-seed-2',
      title: 'Ra quân Chủ nhật xanh',
      date: formatDateDMY(safeDay(todayDay <= 20 ? todayDay + 3 : 7), m, y),
      startTime: '07:00',
      endTime: '10:30',
      level: 'WARD',
      org: 'DOAN',
      personnel: 'Chi đoàn KP9 + Chi đoàn KP8 + Chi đoàn Trường THCS Phú Thọ (20 ĐV)',
      location: 'Tuyến hẻm 347–349 Lê Đại Hành & Công viên Phường Phú Thọ',
      content: 'Phối hợp liên kết giữa các đơn vị trực thuộc Đoàn Phường Phú Thọ tổng vệ sinh môi trường, bóc xóa quảng cáo sai quy định và trồng cây xanh.',
      hasImage: false,
      imageName: '',
      hasTrailerFile: false,
      trailerFileName: '',
      trailerUrl: '',
      createdAt: new Date().toISOString()
    },
    {
      id: 'ev-seed-3',
      title: 'Giao ban công tác Đoàn – Hội Phường Phú Thọ',
      date: formatDateDMY(safeDay(10), m, y),
      startTime: '14:00',
      endTime: '16:30',
      level: 'WARD',
      org: 'BOTH',
      personnel: 'Bí thư, Chi hội trưởng 18 Khu phố',
      location: 'Hội trường UBND Phường Phú Thọ',
      content: 'Báo cáo tiến độ thực hiện công tác Đoàn – Hội trong tháng, thống nhất lịch phối hợp sự kiện và nhân sự giữa các đơn vị.',
      hasImage: false,
      imageName: '',
      hasTrailerFile: false,
      trailerFileName: '',
      trailerUrl: '',
      createdAt: new Date().toISOString()
    },
    {
      id: 'ev-seed-4',
      title: 'Ngày hội Thanh niên hành động vì cộng đồng',
      date: formatDateDMY(safeDay(20), m, y),
      startTime: '07:30',
      endTime: '11:30',
      level: 'CITY',
      org: 'HOI',
      personnel: 'Đoàn đại biểu thanh niên Phường Phú Thọ & Chi hội KP9 (05 HV)',
      location: 'Nhà Văn hóa Thanh niên TP. Hồ Chí Minh',
      content: 'Tham gia chuỗi hoạt động cấp thành phố; phân công nhân sự tham dự đúng giờ và mặc đồng phục Hội LHTN Việt Nam.',
      hasImage: false,
      imageName: '',
      hasTrailerFile: false,
      trailerFileName: '',
      trailerUrl: '',
      createdAt: new Date().toISOString()
    }
  ];

  saveCalendarEventsList(seedEvents);
  try { localStorage.setItem(CALENDAR_EVENTS_SEEDED_KEY, '1'); } catch (e) {}
}

function initActivityCalendarControls() {
  const now = new Date();
  calendarBoardState.viewMode = 'month';
  calendarBoardState.month = now.getMonth() + 1;
  calendarBoardState.year = now.getFullYear();
  calendarBoardState.weekAnchorStr = getTodayFormattedDate();
  calendarBoardState.selectedDateStr = '';

  const monthSel = document.getElementById('act-cal-month-select');
  const yearSel = document.getElementById('act-cal-year-select');
  if (monthSel) {
    monthSel.innerHTML = Array.from({ length: 12 }, (_, i) => `<option value="${i + 1}">Tháng ${i + 1}</option>`).join('');
  }
  if (yearSel) {
    const startY = now.getFullYear() - 3;
    const endY = now.getFullYear() + 5;
    let html = '';
    for (let y = startY; y <= endY; y++) {
      html += `<option value="${y}">${y}</option>`;
    }
    yearSel.innerHTML = html;
  }

  const detailModal = document.getElementById('calendar-detail-modal');
  if (detailModal) {
    detailModal.addEventListener('click', (e) => {
      if (e.target === detailModal) closeActivityDetailModal();
    });
  }
  const evModal = document.getElementById('calendar-event-modal');
  if (evModal) {
    evModal.addEventListener('click', (e) => {
      if (e.target === evModal) closeActivityEventModal();
    });
  }
}

function setActivityCalendarViewMode(mode) {
  if (mode !== 'week' && mode !== 'month' && mode !== 'year') return;
  calendarBoardState.viewMode = mode;

  if (mode === 'week') {
    const now = new Date();
    const isCurMonth = calendarBoardState.month === (now.getMonth() + 1) && calendarBoardState.year === now.getFullYear();
    if (calendarBoardState.selectedDateStr) {
      const p = parseVnDateParts(calendarBoardState.selectedDateStr);
      if (p && p.month === calendarBoardState.month && p.year === calendarBoardState.year) {
        calendarBoardState.weekAnchorStr = calendarBoardState.selectedDateStr;
      } else {
        calendarBoardState.weekAnchorStr = isCurMonth ? getTodayFormattedDate() : formatDateDMY(1, calendarBoardState.month, calendarBoardState.year);
      }
    } else {
      calendarBoardState.weekAnchorStr = isCurMonth ? getTodayFormattedDate() : formatDateDMY(1, calendarBoardState.month, calendarBoardState.year);
    }
  }

  document.getElementById('cal-view-btn-week')?.classList.toggle('active', mode === 'week');
  document.getElementById('cal-view-btn-month')?.classList.toggle('active', mode === 'month');
  document.getElementById('cal-view-btn-year')?.classList.toggle('active', mode === 'year');

  renderMonthlyActivityCalendar();
}

function getMondayOfWeekDate(dateObj) {
  const d = new Date(dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate());
  const day = d.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d;
}

function shiftActivityCalendarPeriod(delta) {
  const mode = calendarBoardState.viewMode || 'month';
  if (mode === 'week') {
    const p = parseVnDateParts(calendarBoardState.weekAnchorStr || getTodayFormattedDate());
    const base = p ? new Date(p.year, p.month - 1, p.day) : new Date();
    base.setDate(base.getDate() + delta * 7);
    calendarBoardState.weekAnchorStr = formatDateDMY(base.getDate(), base.getMonth() + 1, base.getFullYear());
    calendarBoardState.month = base.getMonth() + 1;
    calendarBoardState.year = base.getFullYear();
  } else if (mode === 'year') {
    calendarBoardState.year += delta;
  } else {
    calendarBoardState.month += delta;
    if (calendarBoardState.month < 1) {
      calendarBoardState.month = 12;
      calendarBoardState.year -= 1;
    } else if (calendarBoardState.month > 12) {
      calendarBoardState.month = 1;
      calendarBoardState.year += 1;
    }
  }
  renderMonthlyActivityCalendar();
}

function shiftActivityCalendarMonth(delta) {
  shiftActivityCalendarPeriod(delta);
}

function onActivityCalSelectChange() {
  const m = parseInt(document.getElementById('act-cal-month-select')?.value || '', 10);
  const y = parseInt(document.getElementById('act-cal-year-select')?.value || '', 10);
  if (m >= 1 && m <= 12) calendarBoardState.month = m;
  if (y >= 1970) calendarBoardState.year = y;
  renderMonthlyActivityCalendar();
}

function jumpToCurrentActivityMonth() {
  const now = new Date();
  calendarBoardState.month = now.getMonth() + 1;
  calendarBoardState.year = now.getFullYear();
  calendarBoardState.weekAnchorStr = getTodayFormattedDate();
  calendarBoardState.selectedDateStr = '';
  renderMonthlyActivityCalendar();
}

function selectActivityCalendarDay(dateStr) {
  calendarBoardState.selectedDateStr = dateStr;
  const p = parseVnDateParts(dateStr);
  if (p) {
    calendarBoardState.weekAnchorStr = dateStr;
  }
  renderMonthlyActivityCalendar();
}

function resetActivitySelectedDayToToday() {
  calendarBoardState.selectedDateStr = '';
  renderMonthlyActivityCalendar();
}

function openMonthFromYearView(monthNum) {
  calendarBoardState.month = monthNum;
  setActivityCalendarViewMode('month');
}

function setCalendarLevelFilter(level, btnEl) {
  calendarBoardState.levelFilter = level || 'ALL';
  document.querySelectorAll('#cal-level-filter-chips .act-level-chip').forEach(b => b.classList.remove('active'));
  if (btnEl) btnEl.classList.add('active');
  renderMonthlyActivityCalendar();
}

function getFilteredCalendarEvents() {
  const all = readCalendarEventsList();
  const levelFilter = calendarBoardState.levelFilter || 'ALL';
  const orgFilter = document.getElementById('cal-org-filter')?.value || 'ALL';

  return all
    .filter(ev => {
      const matchLevel = levelFilter === 'ALL' || ev.level === levelFilter;
      const matchOrg = orgFilter === 'ALL' || ev.org === orgFilter;
      return matchLevel && matchOrg;
    })
    .sort((a, b) => (a.startTime || '00:00').localeCompare(b.startTime || '00:00'));
}

function buildCalendarDayEventsHtml(dayEvents) {
  return dayEvents.map(ev => {
    const timeRange = ev.endTime ? `${ev.startTime} - ${ev.endTime}` : (ev.startTime || '');
    const hasImg = Boolean(ev.hasImage);
    const hasVid = Boolean(ev.hasTrailerFile || ev.trailerUrl);
    const mediaIcons = `${hasImg ? '<span title="Có ảnh minh họa">🖼️</span>' : ''}${hasVid ? '<span title="Có clip trailer">🎬</span>' : ''}`;
    return `
      <div class="act-ev-pill level-${escapeHtml(ev.level || 'KP9')}"
           title="${escapeHtml(ev.title)} (${escapeHtml(timeRange)}) — Chuột trái xem chi tiết • Chuột phải Sửa/Xóa"
           onclick="openActivityDetailModal('${escapeHtml(ev.id)}'); event.stopPropagation();"
           oncontextmenu="openCalendarEventContextMenu(event, '${escapeHtml(ev.id)}')">
        <div class="act-ev-pill-head">
          <span class="act-ev-pill-time">${escapeHtml(ev.startTime || '')}</span>
          ${mediaIcons ? `<span class="act-ev-pill-media">${mediaIcons}</span>` : ''}
        </div>
        <span class="act-ev-pill-title">${escapeHtml(ev.title)}</span>
      </div>
    `;
  }).join('');
}

function renderMonthlyActivityCalendar() {
  const grid = document.getElementById('act-cal-grid');
  if (!grid) return;

  const mode = calendarBoardState.viewMode || 'month';
  const { month, year, selectedDateStr } = calendarBoardState;
  const todayStr = getTodayFormattedDate();

  document.getElementById('cal-view-btn-week')?.classList.toggle('active', mode === 'week');
  document.getElementById('cal-view-btn-month')?.classList.toggle('active', mode === 'month');
  document.getElementById('cal-view-btn-year')?.classList.toggle('active', mode === 'year');

  const monthSel = document.getElementById('act-cal-month-select');
  const yearSel = document.getElementById('act-cal-year-select');
  const weekdaysEl = document.getElementById('act-cal-weekdays');

  if (monthSel) {
    monthSel.style.display = mode === 'month' ? 'inline-block' : 'none';
    monthSel.value = String(month);
  }
  if (yearSel) {
    yearSel.style.display = mode === 'week' ? 'none' : 'inline-block';
    if (![...yearSel.options].some(opt => Number(opt.value) === year)) {
      const opt = document.createElement('option');
      opt.value = String(year);
      opt.textContent = String(year);
      yearSel.appendChild(opt);
    }
    yearSel.value = String(year);
  }
  if (weekdaysEl) {
    weekdaysEl.style.display = mode === 'year' ? 'none' : 'grid';
  }

  const allEvents = readCalendarEventsList();
  const navCountEl = document.getElementById('nav-count-calendar');
  if (navCountEl) navCountEl.textContent = allEvents.length;

  const filteredEvents = getFilteredCalendarEvents();
  const eventsByDateStr = new Map();
  filteredEvents.forEach(ev => {
    if (!ev.date) return;
    if (!eventsByDateStr.has(ev.date)) eventsByDateStr.set(ev.date, []);
    eventsByDateStr.get(ev.date).push(ev);
  });

  grid.classList.remove('view-week', 'view-month', 'view-year');
  grid.classList.add(`view-${mode}`);

  const headingEl = document.getElementById('act-cal-heading-month-year');

  if (mode === 'week') {
    const p = parseVnDateParts(calendarBoardState.weekAnchorStr || todayStr);
    const anchorDate = p ? new Date(p.year, p.month - 1, p.day) : new Date();
    const monday = getMondayOfWeekDate(anchorDate);
    const sunday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6);

    if (headingEl) {
      const sLabel = `${String(monday.getDate()).padStart(2, '0')}/${String(monday.getMonth() + 1).padStart(2, '0')}`;
      const eLabel = `${String(sunday.getDate()).padStart(2, '0')}/${String(sunday.getMonth() + 1).padStart(2, '0')}/${sunday.getFullYear()}`;
      headingEl.textContent = `Tuần ${sLabel} – ${eLabel}`;
    }

    let weekHtml = '';
    for (let i = 0; i < 7; i++) {
      const cur = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
      const dateStr = formatDateDMY(cur.getDate(), cur.getMonth() + 1, cur.getFullYear());
      const isSunday = cur.getDay() === 0;
      const isToday = dateStr === todayStr;
      const isSelected = selectedDateStr === dateStr;
      const dayEvents = eventsByDateStr.get(dateStr) || [];

      weekHtml += `
        <div class="act-cal-cell ${isSunday ? 'is-sunday' : ''} ${isToday ? 'is-today' : ''} ${isSelected ? 'is-selected' : ''}"
             onclick="selectActivityCalendarDay('${dateStr}')"
             ${!isUserPortalMode() ? `ondblclick="openActivityEventModal('', '${dateStr}')"` : ''}>
          <div class="act-cal-cell-top">
            <div style="display:flex; align-items:center; gap:5px;">
              <span class="act-cell-day-num">${cur.getDate()}</span>
              <span class="act-week-day-sub">/${String(cur.getMonth() + 1).padStart(2, '0')}</span>
            </div>
            ${!isUserPortalMode() ? `<button type="button" class="act-cell-quick-add" title="Thêm sự kiện ngày ${dateStr}" onclick="openActivityEventModal('', '${dateStr}'); event.stopPropagation();">+</button>` : ''}
          </div>
          <div class="act-cell-events">${buildCalendarDayEventsHtml(dayEvents)}</div>
        </div>
      `;
    }
    grid.innerHTML = weekHtml;
  } else if (mode === 'year') {
    if (headingEl) headingEl.textContent = `Năm ${year}`;
    const now = new Date();
    let yearHtml = '';

    for (let mIdx = 1; mIdx <= 12; mIdx++) {
      const firstWd = new Date(year, mIdx - 1, 1).getDay();
      const offset = firstWd === 0 ? 6 : firstWd - 1;
      const daysInM = new Date(year, mIdx, 0).getDate();
      const isCurM = year === now.getFullYear() && mIdx === (now.getMonth() + 1);

      let monthEventCount = 0;
      let daysHtml = '';
      for (let i = 0; i < offset; i++) {
        daysHtml += `<span></span>`;
      }
      for (let d = 1; d <= daysInM; d++) {
        const dateStr = formatDateDMY(d, mIdx, year);
        const wd = new Date(year, mIdx - 1, d).getDay();
        const isSun = wd === 0;
        const isToday = dateStr === todayStr;
        const isSelected = selectedDateStr === dateStr;
        const evList = eventsByDateStr.get(dateStr) || [];
        monthEventCount += evList.length;

        daysHtml += `
          <button type="button"
                  class="act-year-day-btn ${isSun ? 'is-sunday' : ''} ${isToday ? 'is-today' : ''} ${isSelected ? 'is-selected' : ''}"
                  onclick="selectActivityCalendarDay('${dateStr}')"
                  ${!isUserPortalMode() ? `ondblclick="openActivityEventModal('', '${dateStr}')"` : ''}
                  title="Ngày ${dateStr}${evList.length ? ` (${evList.length} hoạt động)` : ''}">
            <span>${d}</span>
            ${evList.length > 0 ? '<span class="act-year-day-dot"></span>' : ''}
          </button>
        `;
      }

      yearHtml += `
        <div class="act-year-month-card ${isCurM ? 'is-current-month' : ''}">
          <div class="act-year-month-head">
            <button type="button" class="act-year-month-title" onclick="openMonthFromYearView(${mIdx})" title="Mở lịch Tháng ${mIdx}/${year}">Tháng ${mIdx}</button>
            ${monthEventCount > 0 ? `<span class="act-year-month-cnt">${monthEventCount}</span>` : ''}
          </div>
          <div class="act-year-weekdays">
            <span>T2</span><span>T3</span><span>T4</span><span>T5</span><span>T6</span><span>T7</span><span class="sun">CN</span>
          </div>
          <div class="act-year-days-grid">${daysHtml}</div>
        </div>
      `;
    }
    grid.innerHTML = yearHtml;
  } else {
    // Chế độ xem Tháng (chuẩn quốc tế Gregorian, Thứ 2 -> Chủ nhật)
    if (headingEl) headingEl.textContent = `Tháng ${month}, ${year}`;

    const firstWeekday = new Date(year, month - 1, 1).getDay();
    const offset = firstWeekday === 0 ? 6 : firstWeekday - 1;
    const daysInMonth = new Date(year, month, 0).getDate();
    const totalCells = Math.ceil((offset + daysInMonth) / 7) * 7;

    let gridHtml = '';
    for (let i = 0; i < offset; i++) {
      gridHtml += `<div class="act-cal-cell is-muted" aria-hidden="true"></div>`;
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const dateStr = formatDateDMY(d, month, year);
      const wdIndex = new Date(year, month - 1, d).getDay();
      const isSunday = wdIndex === 0;
      const isToday = dateStr === todayStr;
      const isSelected = selectedDateStr === dateStr;
      const dayEvents = eventsByDateStr.get(dateStr) || [];

      gridHtml += `
        <div class="act-cal-cell ${isSunday ? 'is-sunday' : ''} ${isToday ? 'is-today' : ''} ${isSelected ? 'is-selected' : ''}"
             onclick="selectActivityCalendarDay('${dateStr}')"
             ${!isUserPortalMode() ? `ondblclick="openActivityEventModal('', '${dateStr}')"` : ''}>
          <div class="act-cal-cell-top">
            <span class="act-cell-day-num">${d}</span>
            ${!isUserPortalMode() ? `<button type="button" class="act-cell-quick-add" title="Thêm sự kiện ngày ${dateStr}" onclick="openActivityEventModal('', '${dateStr}'); event.stopPropagation();">+</button>` : ''}
          </div>
          <div class="act-cell-events">${buildCalendarDayEventsHtml(dayEvents)}</div>
        </div>
      `;
    }

    const trailing = totalCells - (offset + daysInMonth);
    for (let i = 0; i < trailing; i++) {
      gridHtml += `<div class="act-cal-cell is-muted" aria-hidden="true"></div>`;
    }

    grid.innerHTML = gridHtml;
  }

  renderTodaySpotlightPanel(filteredEvents, todayStr);
}

function renderTodaySpotlightPanel(filteredEvents, todayStr) {
  const selectedStr = calendarBoardState.selectedDateStr || '';
  const hasUserSelected = Boolean(selectedStr);
  const targetDateStr = hasUserSelected ? selectedStr : todayStr;
  const parsed = parseVnDateParts(targetDateStr);
  const dateObj = parsed ? new Date(parsed.year, parsed.month - 1, parsed.day) : new Date();

  const badgeEl = document.getElementById('act-right-badge');
  const resetBtn = document.getElementById('act-reset-today-btn');
  const wdEl = document.getElementById('act-today-weekday');
  const dayEl = document.getElementById('act-today-daynum');
  const myEl = document.getElementById('act-today-monthyear');
  const headingEl = document.getElementById('act-right-events-heading');
  const todayCntEl = document.getElementById('act-today-ev-count');
  const todayListEl = document.getElementById('act-today-events-list');

  if (badgeEl) {
    badgeEl.textContent = hasUserSelected && targetDateStr !== todayStr ? 'NGÀY ĐANG CHỌN' : 'NGÀY HIỆN TẠI';
  }
  if (resetBtn) {
    resetBtn.style.display = hasUserSelected && targetDateStr !== todayStr ? 'inline-block' : 'none';
  }

  if (wdEl) wdEl.textContent = VN_WEEKDAYS_FULL[dateObj.getDay()];
  if (dayEl) dayEl.textContent = String(dateObj.getDate()).padStart(2, '0');
  if (myEl) myEl.textContent = `Tháng ${dateObj.getMonth() + 1} năm ${dateObj.getFullYear()}`;
  if (headingEl) {
    headingEl.textContent = (!hasUserSelected || targetDateStr === todayStr)
      ? 'Sự kiện hôm nay'
      : `Hoạt động ngày ${String(dateObj.getDate()).padStart(2, '0')}/${String(dateObj.getMonth() + 1).padStart(2, '0')}`;
  }

  const dayEvents = filteredEvents
    .filter(ev => ev.date === targetDateStr)
    .sort((a, b) => (a.startTime || '00:00').localeCompare(b.startTime || '00:00'));

  if (todayCntEl) todayCntEl.textContent = dayEvents.length;
  if (!todayListEl) return;

  if (dayEvents.length === 0) {
    todayListEl.innerHTML = `<div style="font-size:12.5px; opacity:0.88; padding:8px 0;">${!hasUserSelected || targetDateStr === todayStr ? 'Hôm nay không có sự kiện nào.' : `Ngày ${escapeHtml(targetDateStr)} không có hoạt động nào.`}</div>`;
    return;
  }

  todayListEl.innerHTML = dayEvents.map(ev => {
    const lvlMeta = CALENDAR_LEVEL_META[ev.level] || CALENDAR_LEVEL_META.KP9;
    const orgLabel = CALENDAR_ORG_META[ev.org] || CALENDAR_ORG_META.DOAN;
    const timeRange = ev.endTime ? `${ev.startTime} - ${ev.endTime}` : (ev.startTime || '');
    return `
      <div class="act-side-ev-card level-${escapeHtml(ev.level || 'KP9')}"
           onclick="openActivityDetailModal('${escapeHtml(ev.id)}')"
           oncontextmenu="openCalendarEventContextMenu(event, '${escapeHtml(ev.id)}')"
           title="Chuột trái xem chi tiết • Chuột phải Sửa/Xóa">
        <div class="act-side-ev-meta">
          <span>${escapeHtml(timeRange)}</span>
          <span class="act-level-badge ${escapeHtml(ev.level || 'KP9')}">${escapeHtml(lvlMeta.shortLabel)}</span>
        </div>
        <div class="act-side-ev-title">${escapeHtml(ev.title)}</div>
        <div class="act-side-ev-sub">${escapeHtml(orgLabel)}</div>
      </div>
    `;
  }).join('');
}

// ==========================================================================
// HỘP THOẠI THÊM / SỬA / XEM CHI TIẾT (ẢNH + TRAILER) & MENU CHUỘT PHẢI
// ==========================================================================
async function openActivityEventModal(evId = '', defaultDateStr = '') {
  if (isUserPortalMode()) return;
  closeCalendarEventContextMenu();
  revokeUrlList(activeFormObjectUrls);

  const modal = document.getElementById('calendar-event-modal');
  const titleEl = document.getElementById('cal-ev-modal-title');
  const submitBtn = document.getElementById('cal-ev-submit-btn');
  const idInput = document.getElementById('ev-form-id');
  const imgInput = document.getElementById('ev-form-image-file');
  const trailerFileInput = document.getElementById('ev-form-trailer-file');
  const trailerUrlInput = document.getElementById('ev-form-trailer-url');

  if (imgInput) imgInput.value = '';
  if (trailerFileInput) trailerFileInput.value = '';
  if (trailerUrlInput) trailerUrlInput.value = '';

  pendingActivityImageFile = null;
  pendingActivityImageDataUrl = '';
  removeExistingActivityImage = false;

  pendingActivityTrailerFile = null;
  removeExistingActivityTrailer = false;

  const existing = evId ? readCalendarEventsList().find(e => e.id === evId) : null;

  if (existing) {
    idInput.value = existing.id;
    if (titleEl) titleEl.textContent = 'Cập Nhật Sự Kiện / Hoạt Động';
    if (submitBtn) submitBtn.textContent = '💾 Cập nhật sự kiện';
    document.getElementById('ev-form-title').value = existing.title || '';
    document.getElementById('ev-form-date').value = existing.date || getTodayFormattedDate();
    document.getElementById('ev-form-time-start').value = existing.startTime || '07:30';
    document.getElementById('ev-form-time-end').value = existing.endTime || '11:00';
    document.getElementById('ev-form-level').value = normalizeCalendarLevel(existing.level);
    document.getElementById('ev-form-org').value = normalizeCalendarOrg(existing.org);
    document.getElementById('ev-form-personnel').value = existing.personnel || '';
    document.getElementById('ev-form-location').value = existing.location || '';
    document.getElementById('ev-form-content').value = existing.content || existing.notes || '';
    if (trailerUrlInput) trailerUrlInput.value = existing.trailerUrl || '';

    // Chỉ hiện tên file ảnh minh họa nếu có (không bung khung preview gây đẩy bố cục)
    if (existing.hasImage) {
      const rec = await getActivityEventImageRecord(existing.id);
      const clearBtn = document.getElementById('btn-clear-ev-image');
      const statusEl = document.getElementById('ev-form-image-status');
      const fname = existing.imageName || rec?.fileName || 'anh-minh-hoa';
      if (clearBtn) clearBtn.style.display = 'inline-flex';
      if (statusEl) statusEl.textContent = `🖼️ ${fname}`;
    } else {
      clearSelectedActivityEventImageUI();
    }

    // Chỉ hiện tên file hoặc link clip trailer nếu có
    if (existing.hasTrailerFile) {
      const tRec = await getActivityEventTrailerRecord(existing.id);
      const clearBtn = document.getElementById('btn-clear-ev-trailer');
      const statusEl = document.getElementById('ev-form-trailer-status');
      const vname = existing.trailerFileName || tRec?.fileName || 'trailer.mp4';
      if (clearBtn) clearBtn.style.display = 'inline-flex';
      if (statusEl) statusEl.textContent = `🎬 ${vname}`;
    } else if (existing.trailerUrl) {
      clearSelectedActivityEventTrailerUI();
      const clearBtn = document.getElementById('btn-clear-ev-trailer');
      const statusEl = document.getElementById('ev-form-trailer-status');
      if (clearBtn) clearBtn.style.display = 'inline-flex';
      if (statusEl) statusEl.textContent = `🔗 ${existing.trailerUrl}`;
    } else {
      clearSelectedActivityEventTrailerUI();
    }
  } else {
    idInput.value = '';
    if (titleEl) titleEl.textContent = 'Thêm Sự Kiện / Hoạt Động Mới';
    if (submitBtn) submitBtn.textContent = '💾 Lưu sự kiện';
    document.getElementById('ev-form-title').value = '';
    document.getElementById('ev-form-date').value = defaultDateStr || calendarBoardState.selectedDateStr || getTodayFormattedDate();
    document.getElementById('ev-form-time-start').value = '07:30';
    document.getElementById('ev-form-time-end').value = '11:00';
    document.getElementById('ev-form-level').value = 'KP9';
    document.getElementById('ev-form-org').value = 'DOAN';
    document.getElementById('ev-form-personnel').value = '';
    document.getElementById('ev-form-location').value = '';
    document.getElementById('ev-form-content').value = '';
    clearSelectedActivityEventImageUI();
    clearSelectedActivityEventTrailerUI();
  }

  updateActivityEventConflictPreview();
  modal?.classList.add('open');
}

function closeActivityEventModal() {
  const vEl = document.getElementById('ev-form-trailer-preview');
  if (vEl) {
    try { vEl.pause(); vEl.removeAttribute('src'); vEl.load(); } catch (e) {}
  }
  revokeUrlList(activeFormObjectUrls);
  document.getElementById('calendar-event-modal')?.classList.remove('open');
}

function clearSelectedActivityEventImageUI() {
  const statusEl = document.getElementById('ev-form-image-status');
  const clearBtn = document.getElementById('btn-clear-ev-image');
  const previewWrap = document.getElementById('ev-form-image-preview-wrap');
  const previewImg = document.getElementById('ev-form-image-preview');
  if (previewImg) previewImg.src = '';
  if (previewWrap) previewWrap.style.display = 'none';
  if (clearBtn) clearBtn.style.display = 'none';
  if (statusEl) statusEl.textContent = 'Chưa chọn ảnh.';
}

function clearSelectedActivityEventImage() {
  pendingActivityImageFile = null;
  pendingActivityImageDataUrl = '';
  removeExistingActivityImage = true;
  const fileInput = document.getElementById('ev-form-image-file');
  if (fileInput) fileInput.value = '';
  clearSelectedActivityEventImageUI();
}

function handleActivityEventImageSelect(inputEl) {
  if (!inputEl.files || !inputEl.files[0]) return;
  const file = inputEl.files[0];
  if (!file.type.startsWith('image/')) {
    showToast('Vui lòng chọn tệp hình ảnh hợp lệ!', 'warning');
    inputEl.value = '';
    return;
  }

  pendingActivityImageFile = file;
  removeExistingActivityImage = false;
  pendingActivityImageDataUrl = '';

  const clearBtn = document.getElementById('btn-clear-ev-image');
  const statusEl = document.getElementById('ev-form-image-status');
  if (clearBtn) clearBtn.style.display = 'inline-flex';
  if (statusEl) statusEl.textContent = `🖼️ ${file.name} (${formatDocFileSize(file.size)})`;
}

function clearSelectedActivityEventTrailerUI() {
  const statusEl = document.getElementById('ev-form-trailer-status');
  const clearBtn = document.getElementById('btn-clear-ev-trailer');
  const previewWrap = document.getElementById('ev-form-trailer-preview-wrap');
  const previewVid = document.getElementById('ev-form-trailer-preview');
  if (previewVid) {
    try { previewVid.pause(); previewVid.removeAttribute('src'); previewVid.load(); } catch (e) {}
  }
  if (previewWrap) previewWrap.style.display = 'none';
  if (clearBtn) clearBtn.style.display = 'none';
  if (statusEl) statusEl.textContent = 'Chưa gắn trailer.';
}

function clearSelectedActivityEventTrailer() {
  pendingActivityTrailerFile = null;
  removeExistingActivityTrailer = true;
  const fileInput = document.getElementById('ev-form-trailer-file');
  const urlInput = document.getElementById('ev-form-trailer-url');
  if (fileInput) fileInput.value = '';
  if (urlInput) urlInput.value = '';
  clearSelectedActivityEventTrailerUI();
}

function handleActivityTrailerUrlInput(val) {
  const trimmed = (val || '').trim();
  if (pendingActivityTrailerFile) return;
  const statusEl = document.getElementById('ev-form-trailer-status');
  const clearBtn = document.getElementById('btn-clear-ev-trailer');
  if (trimmed) {
    removeExistingActivityTrailer = false;
    if (statusEl) statusEl.textContent = 'Đã gắn link video trailer.';
    if (clearBtn) clearBtn.style.display = 'inline-flex';
  } else {
    if (statusEl) statusEl.textContent = 'Chưa gắn trailer.';
    if (clearBtn) clearBtn.style.display = 'none';
  }
}

function handleActivityEventTrailerSelect(inputEl) {
  if (!inputEl.files || !inputEl.files[0]) return;
  const file = inputEl.files[0];
  const isMp4OrVid = file.type.startsWith('video/') || /\.mp4$/i.test(file.name);
  if (!isMp4OrVid) {
    showToast('Vui lòng chọn file video (.mp4)!', 'warning');
    inputEl.value = '';
    return;
  }

  pendingActivityTrailerFile = file;
  removeExistingActivityTrailer = false;

  const clearBtn = document.getElementById('btn-clear-ev-trailer');
  const statusEl = document.getElementById('ev-form-trailer-status');
  if (clearBtn) clearBtn.style.display = 'inline-flex';
  if (statusEl) statusEl.textContent = `🎬 ${file.name} (${formatDocFileSize(file.size)})`;
}

async function handleActivityEventSubmit(e) {
  e.preventDefault();
  const evId = document.getElementById('ev-form-id')?.value.trim() || '';
  const title = document.getElementById('ev-form-title')?.value.trim() || '';
  const date = document.getElementById('ev-form-date')?.value.trim() || '';
  const startTime = document.getElementById('ev-form-time-start')?.value.trim() || '';
  const endTime = document.getElementById('ev-form-time-end')?.value.trim() || '';
  const level = normalizeCalendarLevel(document.getElementById('ev-form-level')?.value);
  const org = normalizeCalendarOrg(document.getElementById('ev-form-org')?.value);
  const personnel = document.getElementById('ev-form-personnel')?.value.trim() || '';
  const location = document.getElementById('ev-form-location')?.value.trim() || '';
  const content = document.getElementById('ev-form-content')?.value.trim() || '';
  const rawTrailerUrl = document.getElementById('ev-form-trailer-url')?.value.trim() || '';
  const trailerUrl = rawTrailerUrl ? sanitizeExternalUrl(rawTrailerUrl) : '';
  if (rawTrailerUrl && !trailerUrl) {
    showToast('Link video trailer chỉ chấp nhận giao thức http:// hoặc https://!', 'danger');
    return;
  }

  if (!title || !date || !startTime) {
    showToast('Vui lòng điền đầy đủ Tên sự kiện, Ngày và Thời gian!', 'danger');
    return;
  }

  const parsedDate = parseVnDateParts(date);
  if (!parsedDate) {
    showToast('Ngày diễn ra phải đúng định dạng DD/MM/YYYY!', 'danger');
    return;
  }

  const conflictCheck = findCalendarEventConflicts({ date, startTime, endTime, org, personnel }, evId);
  if (conflictCheck.timeRangeInvalid) {
    showToast('Giờ kết thúc phải lớn hơn giờ bắt đầu!', 'danger');
    updateActivityEventConflictPreview();
    return;
  }

  if (conflictCheck.conflicts.length > 0) {
    const summaryLines = conflictCheck.conflicts.slice(0, 4).map(c => {
      const sharedInfo = c.sharedPersonnel.length > 0 ? ` — Trùng: ${c.sharedPersonnel.join(', ')}` : '';
      return `• [${c.typeLabel}] "${c.event.title}" (${c.timeDisplay})${sharedInfo}`;
    }).join('\n');
    const proceed = confirm(
      `⚠️ CẢNH BÁO TRÙNG GIỜ / NHÂN SỰ (${conflictCheck.conflicts.length} sự kiện):\n\n` +
      `${summaryLines}\n\n` +
      `Bạn vẫn muốn lưu sự kiện này chứ?`
    );
    if (!proceed) {
      updateActivityEventConflictPreview();
      showToast('Đã giữ nguyên biểu mẫu để bạn điều chỉnh giờ hoặc nhân sự!', 'warning');
      return;
    }
  }

  const events = readCalendarEventsList();

  if (evId) {
    const idx = events.findIndex(item => item.id === evId);
    if (idx === -1) return;
    const prev = events[idx];
    let hasImage = Boolean(prev.hasImage);
    let imageName = prev.imageName || '';
    let hasTrailerFile = Boolean(prev.hasTrailerFile);
    let trailerFileName = prev.trailerFileName || '';

    if (pendingActivityImageFile) {
      const ok = await saveActivityEventImageRecord(evId, pendingActivityImageFile);
      if (ok) {
        hasImage = true;
        imageName = pendingActivityImageFile.name;
      }
    } else if (removeExistingActivityImage) {
      await deleteActivityEventImageRecord(evId);
      hasImage = false;
      imageName = '';
    }

    if (pendingActivityTrailerFile) {
      const okVid = await saveActivityEventTrailerRecord(evId, pendingActivityTrailerFile);
      if (okVid) {
        hasTrailerFile = true;
        trailerFileName = pendingActivityTrailerFile.name;
      }
    } else if (removeExistingActivityTrailer) {
      await deleteActivityEventTrailerRecord(evId);
      hasTrailerFile = false;
      trailerFileName = '';
    }

    events[idx] = {
      ...prev,
      title,
      date,
      startTime,
      endTime,
      level,
      org,
      personnel,
      location,
      content,
      hasImage,
      imageName,
      hasTrailerFile,
      trailerFileName,
      trailerUrl,
      updatedAt: new Date().toISOString()
    };

    saveCalendarEventsList(events);
    calendarBoardState.month = parsedDate.month;
    calendarBoardState.year = parsedDate.year;
    calendarBoardState.weekAnchorStr = date;
    calendarBoardState.selectedDateStr = date;
    closeActivityEventModal();
    renderMonthlyActivityCalendar();
    showToast(`Đã cập nhật sự kiện "${title}"!`, 'success');
    return;
  }

  const newId = `ev-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  let hasImage = false;
  let imageName = '';
  let hasTrailerFile = false;
  let trailerFileName = '';

  if (pendingActivityImageFile) {
    const ok = await saveActivityEventImageRecord(newId, pendingActivityImageFile);
    if (ok) {
      hasImage = true;
      imageName = pendingActivityImageFile.name;
    }
  }

  if (pendingActivityTrailerFile) {
    const okVid = await saveActivityEventTrailerRecord(newId, pendingActivityTrailerFile);
    if (okVid) {
      hasTrailerFile = true;
      trailerFileName = pendingActivityTrailerFile.name;
    }
  }

  events.push({
    id: newId,
    title,
    date,
    startTime,
    endTime,
    level,
    org,
    personnel,
    location,
    content,
    hasImage,
    imageName,
    hasTrailerFile,
    trailerFileName,
    trailerUrl,
    createdAt: new Date().toISOString()
  });

  saveCalendarEventsList(events);
  calendarBoardState.month = parsedDate.month;
  calendarBoardState.year = parsedDate.year;
  calendarBoardState.weekAnchorStr = date;
  calendarBoardState.selectedDateStr = date;
  closeActivityEventModal();
  renderMonthlyActivityCalendar();
  showToast(`Đã thêm sự kiện "${title}" vào ngày ${date}!`, 'success');
}

// ==========================================================================
// CẢNH BÁO TRÙNG GIỜ / NHÂN SỰ & IN / XUẤT LỊCH (.XLSX / .PDF) THEO TUẦN / THÁNG
// ==========================================================================
function parseTimeToMinutes(timeStr) {
  const match = String(timeStr || '').trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return null;
  const h = parseInt(match[1], 10);
  const m = parseInt(match[2], 10);
  if (h < 0 || h > 23 || m < 0 || m > 59) return null;
  return h * 60 + m;
}

function normalizeComparableText(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

const PERSONNEL_NOISE_TOKENS = new Set([
  'va', 'cac', 'don', 'vi', 'toan', 'the', 'dv', 'hv', 'dv-hv', 'thanh', 'vien', 'nhan', 'su', 'phoi', 'hop'
]);

function extractPersonnelTokens(personnelStr) {
  const cleaned = String(personnelStr || '').replace(/\([^)]*\)/g, ' ');
  const rawParts = cleaned
    .split(/[,;+&/|\n]+|\bvà\b/i)
    .map(p => p.trim())
    .filter(Boolean);

  const seen = new Set();
  const tokens = [];
  rawParts.forEach(raw => {
    const norm = normalizeComparableText(raw);
    if (!norm || norm.length < 2 || PERSONNEL_NOISE_TOKENS.has(norm)) return;
    if (seen.has(norm)) return;
    seen.add(norm);
    tokens.push({ raw, norm });
  });
  return tokens;
}

function findPersonnelOverlap(candPersonnel, otherPersonnel) {
  const left = extractPersonnelTokens(candPersonnel);
  const right = extractPersonnelTokens(otherPersonnel);
  if (left.length === 0 || right.length === 0) return [];

  const matched = [];
  const seen = new Set();
  left.forEach(a => {
    right.forEach(b => {
      const exact = a.norm === b.norm;
      const contains = (a.norm.length >= 4 && b.norm.length >= 4) && (a.norm.includes(b.norm) || b.norm.includes(a.norm));
      if (exact || contains) {
        const label = a.raw.length <= b.raw.length ? a.raw : b.raw;
        if (!seen.has(a.norm)) {
          seen.add(a.norm);
          matched.push(label);
        }
      }
    });
  });
  return matched;
}

function findCalendarEventConflicts(candidate, excludeEventId = '') {
  const candDate = parseVnDateParts(candidate?.date);
  const candStart = parseTimeToMinutes(candidate?.startTime);
  const candEndRaw = (candidate?.endTime || '').trim();
  const candEndParsed = candEndRaw ? parseTimeToMinutes(candEndRaw) : null;
  const timeRangeInvalid = candStart !== null && candEndParsed !== null && candEndParsed <= candStart;

  if (!candDate || candStart === null) {
    return { timeRangeInvalid, conflicts: [] };
  }

  const candEnd = (candEndParsed !== null && candEndParsed > candStart)
    ? candEndParsed
    : Math.min(1440, candStart + 60);
  const candOrg = normalizeCalendarOrg(candidate?.org);
  const candPersonnel = candidate?.personnel || '';

  const conflicts = [];
  readCalendarEventsList().forEach(ev => {
    if (excludeEventId && ev.id === excludeEventId) return;
    const evDate = parseVnDateParts(ev.date);
    if (!evDate || evDate.day !== candDate.day || evDate.month !== candDate.month || evDate.year !== candDate.year) {
      return;
    }

    const evStart = parseTimeToMinutes(ev.startTime);
    const evEndParsed = parseTimeToMinutes(ev.endTime);
    const evEnd = evStart !== null
      ? ((evEndParsed !== null && evEndParsed > evStart) ? evEndParsed : Math.min(1440, evStart + 60))
      : null;

    const timeOverlap = evStart !== null && ((candStart < evEnd && evStart < candEnd) || candStart === evStart);
    const sharedPersonnel = findPersonnelOverlap(candPersonnel, ev.personnel || '');
    const evOrg = normalizeCalendarOrg(ev.org);
    const sharedOrg = candOrg === 'BOTH' || evOrg === 'BOTH' || candOrg === evOrg;

    if (!timeOverlap && sharedPersonnel.length === 0) return;

    let typeLabel = 'Trùng khung giờ';
    let severity = 'warn';
    if (timeOverlap && sharedPersonnel.length > 0) {
      typeLabel = 'Trùng giờ & Trùng nhân sự / đơn vị';
      severity = 'high';
    } else if (timeOverlap && sharedOrg) {
      typeLabel = `Trùng giờ & Cùng chủ trì (${CALENDAR_ORG_META[evOrg] || evOrg})`;
      severity = 'high';
    } else if (!timeOverlap && sharedPersonnel.length > 0) {
      typeLabel = 'Trùng nhân sự / đơn vị cùng ngày (khác giờ)';
      severity = 'warn';
    }

    conflicts.push({
      event: ev,
      timeOverlap,
      sharedOrg,
      sharedPersonnel,
      typeLabel,
      severity,
      timeDisplay: ev.endTime ? `${ev.startTime} – ${ev.endTime}` : (ev.startTime || '--:--')
    });
  });

  return { timeRangeInvalid, conflicts };
}

function updateActivityEventConflictPreview() {
  const banner = document.getElementById('ev-form-conflict-warning');
  if (!banner) return;

  const evId = document.getElementById('ev-form-id')?.value.trim() || '';
  const date = document.getElementById('ev-form-date')?.value.trim() || '';
  const startTime = document.getElementById('ev-form-time-start')?.value.trim() || '';
  const endTime = document.getElementById('ev-form-time-end')?.value.trim() || '';
  const org = normalizeCalendarOrg(document.getElementById('ev-form-org')?.value);
  const personnel = document.getElementById('ev-form-personnel')?.value.trim() || '';

  const { timeRangeInvalid, conflicts } = findCalendarEventConflicts({ date, startTime, endTime, org, personnel }, evId);

  if (!timeRangeInvalid && conflicts.length === 0) {
    banner.style.display = 'none';
    banner.classList.remove('is-high');
    banner.innerHTML = '';
    return;
  }

  const hasHigh = timeRangeInvalid || conflicts.some(c => c.severity === 'high');
  banner.classList.toggle('is-high', hasHigh);

  const itemsHtml = [];
  if (timeRangeInvalid) {
    itemsHtml.push(`<li><strong>Khung giờ chưa hợp lệ:</strong> Giờ kết thúc (<code>${escapeHtml(endTime)}</code>) cần lớn hơn giờ bắt đầu (<code>${escapeHtml(startTime)}</code>).</li>`);
  }
  conflicts.forEach(c => {
    const personnelBadge = c.sharedPersonnel.length > 0
      ? ` — <strong>Nhân sự/Đơn vị trùng:</strong> ${escapeHtml(c.sharedPersonnel.join(', '))}`
      : '';
    itemsHtml.push(
      `<li><strong>[${escapeHtml(c.typeLabel)}]</strong> ${escapeHtml(c.event.title)} (${escapeHtml(c.timeDisplay)})${personnelBadge}</li>`
    );
  });

  banner.innerHTML = `
    <div class="cal-conflict-warning-title">⚠️ Phát hiện ${timeRangeInvalid && conflicts.length === 0 ? 'lỗi khung giờ' : `${conflicts.length} trùng lặp lịch / nhân sự`} trong ngày ${escapeHtml(date || '--/--/----')}</div>
    <ul class="cal-conflict-warning-list">${itemsHtml.join('')}</ul>
    <div class="cal-conflict-warning-hint">Bạn có thể điều chỉnh lại giờ, đơn vị/nhân sự hoặc xác nhận lưu nếu sự kiện diễn ra song song.</div>
  `;
  banner.style.display = 'block';
}

function toggleCalendarExportMenu(event) {
  if (event) event.stopPropagation();
  const menu = document.getElementById('export-menu-calendar');
  const isOpen = menu?.classList.contains('open');
  document.querySelectorAll('.export-menu').forEach(el => el.classList.remove('open'));
  if (!isOpen) menu?.classList.add('open');
}

function getCalendarExportPeriodInfo() {
  const mode = calendarBoardState.viewMode || 'month';
  const todayStr = getTodayFormattedDate();
  const filtered = getFilteredCalendarEvents();
  const levelFilter = calendarBoardState.levelFilter || 'ALL';
  const orgFilter = document.getElementById('cal-org-filter')?.value || 'ALL';
  const levelLabel = levelFilter === 'ALL' ? 'Tất cả cấp độ' : (CALENDAR_LEVEL_META[levelFilter]?.label || levelFilter);
  const orgLabel = orgFilter === 'ALL' ? 'Tất cả tổ chức chủ trì' : (CALENDAR_ORG_META[orgFilter] || orgFilter);

  const sortEventsChronologically = (list) => list.slice().sort((a, b) => {
    const pa = parseVnDateParts(a.date);
    const pb = parseVnDateParts(b.date);
    const da = pa ? (pa.year * 10000 + pa.month * 100 + pa.day) : 0;
    const db = pb ? (pb.year * 10000 + pb.month * 100 + pb.day) : 0;
    if (da !== db) return da - db;
    return (a.startTime || '00:00').localeCompare(b.startTime || '00:00');
  });

  if (mode === 'week') {
    const p = parseVnDateParts(calendarBoardState.weekAnchorStr || todayStr);
    const anchor = p ? new Date(p.year, p.month - 1, p.day) : new Date();
    const monday = getMondayOfWeekDate(anchor);
    const sunday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6);
    const monTime = monday.getTime();
    const sunTime = sunday.getTime();

    const sLabel = formatDateDMY(monday.getDate(), monday.getMonth() + 1, monday.getFullYear());
    const eLabel = formatDateDMY(sunday.getDate(), sunday.getMonth() + 1, sunday.getFullYear());
    const periodEvents = sortEventsChronologically(filtered.filter(ev => {
      const ep = parseVnDateParts(ev.date);
      if (!ep) return false;
      const t = new Date(ep.year, ep.month - 1, ep.day).getTime();
      return t >= monTime && t <= sunTime;
    }));

    return {
      mode: 'week',
      periodLabel: `Tuần (${sLabel} – ${eLabel})`,
      periodHeading: `LỊCH HOẠT ĐỘNG TUẦN (${sLabel} – ${eLabel})`,
      fileStamp: `Tuan_${sLabel.replace(/\//g, '')}_${eLabel.replace(/\//g, '')}`,
      levelLabel,
      orgLabel,
      events: periodEvents
    };
  }

  if (mode === 'year') {
    const y = calendarBoardState.year;
    const periodEvents = sortEventsChronologically(filtered.filter(ev => {
      const ep = parseVnDateParts(ev.date);
      return ep && ep.year === y;
    }));
    return {
      mode: 'year',
      periodLabel: `Năm ${y}`,
      periodHeading: `LỊCH HOẠT ĐỘNG NĂM ${y}`,
      fileStamp: `Nam_${y}`,
      levelLabel,
      orgLabel,
      events: periodEvents
    };
  }

  const m = calendarBoardState.month;
  const y = calendarBoardState.year;
  const mm = String(m).padStart(2, '0');
  const periodEvents = sortEventsChronologically(filtered.filter(ev => {
    const ep = parseVnDateParts(ev.date);
    return ep && ep.month === m && ep.year === y;
  }));

  return {
    mode: 'month',
    periodLabel: `Tháng ${mm}/${y}`,
    periodHeading: `LỊCH HOẠT ĐỘNG THÁNG ${mm}/${y}`,
    fileStamp: `Thang_${mm}_${y}`,
    levelLabel,
    orgLabel,
    events: periodEvents
  };
}

let xlsxCrcTable = null;
function crc32Bytes(bytes) {
  if (!xlsxCrcTable) {
    xlsxCrcTable = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let j = 0; j < 8; j++) {
        c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      }
      xlsxCrcTable[i] = c >>> 0;
    }
  }
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = xlsxCrcTable[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function buildMinimalZipArchive(entries) {
  const encoder = new TextEncoder();
  const localParts = [];
  const cdParts = [];
  let offset = 0;

  entries.forEach(entry => {
    const nameBytes = encoder.encode(entry.name);
    const dataBytes = typeof entry.data === 'string' ? encoder.encode(entry.data) : entry.data;
    const crc = crc32Bytes(dataBytes);

    const localHdr = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHdr.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true);
    lv.setUint16(8, 0, true);
    lv.setUint16(10, 0, true);
    lv.setUint16(12, 0, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, dataBytes.length, true);
    lv.setUint32(22, dataBytes.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    localHdr.set(nameBytes, 30);

    const cdHdr = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(cdHdr.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, dataBytes.length, true);
    cv.setUint32(24, dataBytes.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    cdHdr.set(nameBytes, 46);

    localParts.push(localHdr, dataBytes);
    cdParts.push(cdHdr);
    offset += localHdr.length + dataBytes.length;
  });

  const cdSize = cdParts.reduce((acc, p) => acc + p.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, entries.length, true);
  ev.setUint16(10, entries.length, true);
  ev.setUint32(12, cdSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  const totalSize = offset + cdSize + eocd.length;
  const archive = new Uint8Array(totalSize);
  let pos = 0;
  localParts.forEach(part => { archive.set(part, pos); pos += part.length; });
  cdParts.forEach(part => { archive.set(part, pos); pos += part.length; });
  archive.set(eocd, pos);
  return archive;
}

function escapeXmlText(val) {
  return String(val ?? '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function excelColLetter(idx1Based) {
  let n = idx1Based;
  let col = '';
  while (n > 0) {
    const rem = (n - 1) % 26;
    col = String.fromCharCode(65 + rem) + col;
    n = Math.floor((n - 1) / 26);
  }
  return col;
}

function buildCalendarXlsxUint8Array(periodInfo) {
  const headers = ['STT', 'Ngày', 'Thứ', 'Thời gian', 'Tên sự kiện / Hoạt động', 'Cấp độ', 'Tổ chức chủ trì', 'Đơn vị phối hợp & Nhân sự', 'Địa điểm', 'Ghi chú'];
  const colWidths = [6, 13, 12, 15, 32, 16, 22, 28, 26, 40];

  const rows = [
    { style: 1, values: [`${periodInfo.periodHeading}`] },
    { style: 2, values: [`Chế độ xem: ${periodInfo.periodLabel} • Cấp độ: ${periodInfo.levelLabel} • Chủ trì: ${periodInfo.orgLabel} • Tổng số: ${periodInfo.events.length} sự kiện`] },
    { style: 0, values: [] },
    { style: 3, values: headers }
  ];

  if (periodInfo.events.length === 0) {
    rows.push({
      style: 4,
      values: ['', periodInfo.periodLabel, '', '', 'Chưa có hoạt động nào trong giai đoạn đang xem.', '', '', '', '', '']
    });
  } else {
    periodInfo.events.forEach((ev, idx) => {
      const p = parseVnDateParts(ev.date);
      const wdName = p ? VN_WEEKDAYS_FULL[new Date(p.year, p.month - 1, p.day).getDay()] : '';
      const timeRange = ev.endTime ? `${ev.startTime} - ${ev.endTime}` : (ev.startTime || '');
      const lvlLabel = CALENDAR_LEVEL_META[ev.level]?.label || ev.level || '';
      const orgLabel = CALENDAR_ORG_META[ev.org] || ev.org || '';
      rows.push({
        style: 4,
        values: [
          idx + 1,
          ev.date || '',
          wdName,
          timeRange,
          ev.title || '',
          lvlLabel,
          orgLabel,
          ev.personnel || '',
          ev.location || '',
          ev.content || ''
        ]
      });
    });
  }

  const colsXml = colWidths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('');
  const sheetRowsXml = rows.map((row, rIdx) => {
    const rNum = rIdx + 1;
    if (row.values.length === 0) return `<row r="${rNum}"/>`;
    const cellsXml = row.values.map((val, cIdx) => {
      const ref = `${excelColLetter(cIdx + 1)}${rNum}`;
      const sAttr = row.style ? ` s="${row.style}"` : '';
      if (typeof val === 'number' && Number.isFinite(val)) {
        return `<c r="${ref}"${sAttr}><v>${val}</v></c>`;
      }
      return `<c r="${ref}" t="inlineStr"${sAttr}><is><t xml:space="preserve">${escapeXmlText(val)}</t></is></c>`;
    }).join('');
    return `<row r="${rNum}">${cellsXml}</row>`;
  }).join('');

  const sheetXml =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
    `<cols>${colsXml}</cols>` +
    `<sheetData>${sheetRowsXml}</sheetData>` +
    '<mergeCells count="2"><mergeCell ref="A1:J1"/><mergeCell ref="A2:J2"/></mergeCells>' +
    '</worksheet>';

  const stylesXml =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
    '<fonts count="3">' +
      '<font><sz val="11"/><name val="Arial"/></font>' +
      '<font><b/><sz val="13"/><color rgb="FF004E98"/><name val="Arial"/></font>' +
      '<font><b/><sz val="11"/><color rgb="FF0F172A"/><name val="Arial"/></font>' +
    '</fonts>' +
    '<fills count="3">' +
      '<fill><patternFill patternType="none"/></fill>' +
      '<fill><patternFill patternType="gray125"/></fill>' +
      '<fill><patternFill patternType="solid"><fgColor rgb="FFE0F2FE"/></patternFill></fill>' +
    '</fills>' +
    '<borders count="2">' +
      '<border><left/><right/><top/><bottom/><diagonal/></border>' +
      '<border><left style="thin"><color rgb="FF94A3B8"/></left><right style="thin"><color rgb="FF94A3B8"/></right><top style="thin"><color rgb="FF94A3B8"/></top><bottom style="thin"><color rgb="FF94A3B8"/></bottom><diagonal/></border>' +
    '</borders>' +
    '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
    '<cellXfs count="5">' +
      '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>' +
      '<xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>' +
      '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>' +
      '<xf numFmtId="0" fontId="2" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>' +
      '<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>' +
    '</cellXfs>' +
    '</styleSheet>';

  const workbookXml =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
    '<sheets><sheet name="Lich_Hoat_Dong_KP9" sheetId="1" r:id="rId1"/></sheets>' +
    '</workbook>';

  const workbookRelsXml =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>' +
    '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' +
    '</Relationships>';

  const rootRelsXml =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>' +
    '</Relationships>';

  const contentTypesXml =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
    '<Default Extension="xml" ContentType="application/xml"/>' +
    '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
    '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>' +
    '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
    '</Types>';

  return buildMinimalZipArchive([
    { name: '[Content_Types].xml', data: contentTypesXml },
    { name: '_rels/.rels', data: rootRelsXml },
    { name: 'xl/workbook.xml', data: workbookXml },
    { name: 'xl/_rels/workbook.xml.rels', data: workbookRelsXml },
    { name: 'xl/styles.xml', data: stylesXml },
    { name: 'xl/worksheets/sheet1.xml', data: sheetXml }
  ]);
}

function exportActivityCalendar(format) {
  document.querySelectorAll('.export-menu').forEach(el => el.classList.remove('open'));
  const periodInfo = getCalendarExportPeriodInfo();
  const fileName = `Lich_Hoat_Dong_KP9_${periodInfo.fileStamp}.xlsx`;

  if (format === 'xlsx') {
    const xlsxBytes = buildCalendarXlsxUint8Array(periodInfo);
    downloadBlob(
      xlsxBytes,
      fileName,
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    );
    appendSecurityAuditLog('EXPORT_CALENDAR', `Xuất Excel lịch hoạt động (${periodInfo.periodLabel}, ${periodInfo.events.length} sự kiện)`);
    showToast(
      `Đã xuất ${fileName} (${periodInfo.events.length} sự kiện — ${periodInfo.periodLabel})!`,
      'success'
    );
    return;
  }

  const rowsHtml = periodInfo.events.length === 0
    ? `<tr><td colspan="6" style="text-align:center; padding:18px; color:#64748b; font-style:italic;">Chưa có sự kiện nào trong ${escapeHtml(periodInfo.periodLabel)}.</td></tr>`
    : periodInfo.events.map((ev, idx) => {
        const p = parseVnDateParts(ev.date);
        const wdName = p ? VN_WEEKDAYS_FULL[new Date(p.year, p.month - 1, p.day).getDay()] : '';
        const timeRange = ev.endTime ? `${ev.startTime} – ${ev.endTime}` : (ev.startTime || '--:--');
        const noteText = ev.content || ev.notes || '---';
        return `
          <tr>
            <td style="text-align:center;">${idx + 1}</td>
            <td><strong>${escapeHtml(ev.title || '')}</strong></td>
            <td style="white-space:nowrap;"><strong>${escapeHtml(ev.date || '')}</strong><br/><span style="font-size:10.5pt;color:#475569;">${escapeHtml(wdName)}</span></td>
            <td style="white-space:nowrap;text-align:center;">${escapeHtml(timeRange)}</td>
            <td>${escapeHtml(ev.location || '---')}</td>
            <td style="white-space:pre-line;">${escapeHtml(noteText)}</td>
          </tr>
        `;
      }).join('');

  const printHtml = `
    <!DOCTYPE html>
    <html lang="vi">
    <head>
      <meta charset="UTF-8" />
      <title>${escapeHtml(periodInfo.periodHeading)} — Khu phố 9</title>
      <style>
        @page { size: A4 landscape; margin: 12mm; }
        body { font-family: 'Times New Roman', serif; font-size: 12pt; color: #0f172a; margin: 0; padding: 16px; }
        .no-print { display: flex; justify-content: flex-end; gap: 8px; margin-bottom: 12px; font-family: sans-serif; }
        .no-print button { padding: 7px 14px; border-radius: 6px; border: 1px solid #cbd5e1; cursor: pointer; font-weight: 700; font-size: 13px; }
        .no-print .btn-print { background: #00529b; color: #fff; border-color: #00529b; }
        h1 { text-align: center; font-size: 16pt; margin: 0 0 4px; color: #003e78; }
        .sub { text-align: center; font-size: 11.5pt; color: #334155; margin-bottom: 14px; }
        table.grid { width: 100%; border-collapse: collapse; }
        table.grid th, table.grid td { border: 1px solid #334155; padding: 6px 8px; font-size: 11pt; vertical-align: top; }
        table.grid th { background: #e0f2fe; font-weight: bold; text-align: center; }
        @media print { .no-print { display: none; } body { padding: 0; } }
      </style>
    </head>
    <body>
      <div class="no-print">
        <button type="button" class="btn-print" onclick="window.print()">🖨️ In / Lưu PDF</button>
        <button type="button" onclick="window.close()">Đóng</button>
      </div>
      <h1>${escapeHtml(periodInfo.periodHeading)}</h1>
      <div class="sub">Chế độ xem: <strong>${escapeHtml(periodInfo.periodLabel)}</strong> • Cấp độ: ${escapeHtml(periodInfo.levelLabel)} • Chủ trì: ${escapeHtml(periodInfo.orgLabel)} • Tổng số: ${periodInfo.events.length} sự kiện</div>
      <table class="grid">
        <thead>
          <tr>
            <th style="width:36px;">STT</th>
            <th style="min-width:140px;">Tên sự kiện / chương trình</th>
            <th style="width:96px;">Ngày diễn ra (kèm thứ)</th>
            <th style="width:96px;">Thời gian diễn ra</th>
            <th style="min-width:130px;">Địa điểm tổ chức</th>
            <th style="min-width:200px;">Ghi chú</th>
          </tr>
        </thead>
        <tbody>${rowsHtml}</tbody>
      </table>
    </body>
    </html>
  `;

  const printWin = window.open('', '_blank', 'width=1120,height=780');
  if (!printWin) {
    showToast('Trình duyệt đã chặn cửa sổ bật lên! Vui lòng cho phép popup để In / Xuất PDF.', 'warning');
    return;
  }
  printWin.document.open();
  printWin.document.write(printHtml);
  printWin.document.close();
  printWin.focus();
  setTimeout(() => {
    try { printWin.print(); } catch (e) {}
  }, 300);
  appendSecurityAuditLog('EXPORT_CALENDAR', `In / Lưu PDF lịch hoạt động (${periodInfo.periodLabel}, ${periodInfo.events.length} sự kiện)`);
  showToast(`Đã mở bản in / lưu PDF cho ${periodInfo.periodLabel}!`, 'success');
}

function parseEmbedVideoInfo(rawUrl) {
  const url = (rawUrl || '').trim();
  if (!url) return null;

  const ytMatch = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  if (ytMatch) {
    return { type: 'iframe', embedUrl: `https://www.youtube.com/embed/${ytMatch[1]}`, originalUrl: url };
  }

  const driveMatch = url.match(/drive\.google\.com\/file\/d\/([^/]+)/);
  if (driveMatch) {
    return { type: 'iframe', embedUrl: `https://drive.google.com/file/d/${driveMatch[1]}/preview`, originalUrl: url };
  }

  if (/\.(mp4|webm|ogg)(\?.*)?$/i.test(url)) {
    return { type: 'video', videoUrl: url, originalUrl: url };
  }

  return { type: 'link', originalUrl: url };
}

async function openActivityDetailModal(evId) {
  closeCalendarEventContextMenu();
  revokeUrlList(activeDetailObjectUrls);

  const ev = readCalendarEventsList().find(item => item.id === evId);
  if (!ev) return;

  const modal = document.getElementById('calendar-detail-modal');
  const headerEl = document.getElementById('cal-detail-header');
  const logosEl = document.getElementById('cal-detail-logos');
  const titleEl = document.getElementById('cal-detail-title');
  const bodyEl = document.getElementById('cal-detail-body');
  const editBtn = document.getElementById('cal-detail-edit-btn');
  const delBtn = document.getElementById('cal-detail-delete-btn');

  const lvlMeta = CALENDAR_LEVEL_META[ev.level] || CALENDAR_LEVEL_META.KP9;
  const orgCode = normalizeCalendarOrg(ev.org);
  const orgLabel = CALENDAR_ORG_META[orgCode] || CALENDAR_ORG_META.DOAN;
  const timeRange = ev.endTime ? `${ev.startTime} - ${ev.endTime}` : (ev.startTime || '');

  const doanLogoHtml = `<img src="assets/images/Huy_Hiệu_Đoàn.png" onerror="this.src='assets/images/Huy_Hieu_Doan.png'" alt="Logo Đoàn" />`;
  const hoiLogoHtml = `<img src="assets/images/HoiLHTN.png" alt="Logo Hội LHTN Việt Nam" />`;

  if (logosEl) {
    if (orgCode === 'HOI') {
      logosEl.innerHTML = hoiLogoHtml;
    } else if (orgCode === 'BOTH') {
      logosEl.innerHTML = `${doanLogoHtml}${hoiLogoHtml}`;
    } else {
      logosEl.innerHTML = doanLogoHtml;
    }
  }
  if (headerEl) {
    headerEl.classList.toggle('hoi-header', orgCode === 'HOI');
  }

  if (titleEl) titleEl.textContent = ev.title;
  if (editBtn) {
    editBtn.style.display = isUserPortalMode() ? 'none' : '';
    editBtn.onclick = () => {
      closeActivityDetailModal();
      openActivityEventModal(ev.id);
    };
  }
  if (delBtn) {
    delBtn.style.display = isUserPortalMode() ? 'none' : '';
    delBtn.onclick = () => deleteActivityEvent(ev.id);
  }

  let imgHtml = '';
  if (ev.hasImage) {
    const rec = await getActivityEventImageRecord(ev.id);
    if (rec && rec.blob) {
      const objUrl = URL.createObjectURL(rec.blob);
      activeDetailObjectUrls.push(objUrl);
      imgHtml = `
        <div class="ev-detail-img-box">
          <div style="font-size:12.5px; font-weight:700; color:var(--doan-primary); margin-bottom:8px;">🖼️ Hình ảnh minh họa</div>
          <img src="${objUrl}" alt="Hình ảnh minh họa sự kiện" />
        </div>
      `;
    }
  }

  let trailerHtml = '';
  if (ev.hasTrailerFile) {
    const tRec = await getActivityEventTrailerRecord(ev.id);
    if (tRec && tRec.blob) {
      const vidUrl = URL.createObjectURL(tRec.blob);
      activeDetailObjectUrls.push(vidUrl);
      trailerHtml = `
        <div class="ev-detail-video-box">
          <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:8px; flex-wrap:wrap;">
            <span style="font-size:12.5px; font-weight:700; color:var(--doan-primary);">🎬 Clip Trailer (${escapeHtml(ev.trailerFileName || tRec.fileName)})</span>
            ${ev.trailerUrl ? `<a href="${escapeHtml(ev.trailerUrl)}" target="_blank" rel="noopener noreferrer" style="font-size:12px; font-weight:700; color:var(--doan-secondary); text-decoration:underline;">Mở link video đính kèm &nearr;</a>` : ''}
          </div>
          <video src="${vidUrl}" controls preload="metadata"></video>
        </div>
      `;
    }
  } else if (ev.trailerUrl) {
    const parsedVid = parseEmbedVideoInfo(ev.trailerUrl);
    if (parsedVid?.type === 'iframe') {
      trailerHtml = `
        <div class="ev-detail-video-box">
          <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:8px; flex-wrap:wrap;">
            <span style="font-size:12.5px; font-weight:700; color:var(--doan-primary);">🎬 Clip Trailer</span>
            <a href="${escapeHtml(parsedVid.originalUrl)}" target="_blank" rel="noopener noreferrer" style="font-size:12px; font-weight:700; color:var(--doan-secondary); text-decoration:underline;">Mở link gốc &nearr;</a>
          </div>
          <div class="ev-detail-iframe-wrap">
            <iframe src="${escapeHtml(parsedVid.embedUrl)}" allowfullscreen allow="autoplay; encrypted-media; picture-in-picture"></iframe>
          </div>
        </div>
      `;
    } else if (parsedVid?.type === 'video') {
      trailerHtml = `
        <div class="ev-detail-video-box">
          <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin-bottom:8px; flex-wrap:wrap;">
            <span style="font-size:12.5px; font-weight:700; color:var(--doan-primary);">🎬 Clip Trailer</span>
            <a href="${escapeHtml(parsedVid.originalUrl)}" target="_blank" rel="noopener noreferrer" style="font-size:12px; font-weight:700; color:var(--doan-secondary); text-decoration:underline;">Mở link gốc &nearr;</a>
          </div>
          <video src="${escapeHtml(parsedVid.videoUrl)}" controls preload="metadata"></video>
        </div>
      `;
    } else if (parsedVid) {
      trailerHtml = `
        <div class="ev-detail-video-box" style="display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap;">
          <span style="font-size:13px; font-weight:700; color:var(--doan-primary);">🎬 Clip Trailer chương trình</span>
          <a href="${escapeHtml(parsedVid.originalUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm">▶ Mở xem Video Trailer &nearr;</a>
        </div>
      `;
    }
  }

  const mediaStackHtml = (imgHtml || trailerHtml)
    ? `<div class="ev-detail-media-stack">${imgHtml}${trailerHtml}</div>`
    : '';

  const inlineOrgLogosHtml = orgCode === 'HOI'
    ? `<img src="assets/images/HoiLHTN.png" alt="Logo Hội" style="width:20px; height:20px; object-fit:contain;" />`
    : orgCode === 'BOTH'
      ? `<img src="assets/images/Huy_Hiệu_Đoàn.png" onerror="this.src='assets/images/Huy_Hieu_Doan.png'" alt="Logo Đoàn" style="width:20px; height:20px; object-fit:contain;" /><img src="assets/images/HoiLHTN.png" alt="Logo Hội" style="width:20px; height:20px; object-fit:contain;" />`
      : `<img src="assets/images/Huy_Hiệu_Đoàn.png" onerror="this.src='assets/images/Huy_Hieu_Doan.png'" alt="Logo Đoàn" style="width:20px; height:20px; object-fit:contain;" />`;

  if (bodyEl) {
    bodyEl.innerHTML = `
      <div class="form-grid-2" style="background:#f8fafc; padding:14px 16px; border-radius:10px; border:1px solid var(--border-color); margin-bottom:14px; row-gap:10px;">
        <div><span style="color:var(--text-muted); font-size:12px; display:block;">Ngày diễn ra</span><strong>${escapeHtml(ev.date)}</strong></div>
        <div><span style="color:var(--text-muted); font-size:12px; display:block;">Thời gian diễn ra</span><strong>${escapeHtml(timeRange)}</strong></div>
        <div><span style="color:var(--text-muted); font-size:12px; display:block;">Cấp độ hoạt động</span><span class="act-level-badge ${escapeHtml(ev.level || 'KP9')}">${escapeHtml(lvlMeta.label)}</span></div>
        <div><span style="color:var(--text-muted); font-size:12px; display:block;">Tổ chức chủ trì</span><div style="display:inline-flex; align-items:center; gap:6px; margin-top:2px;">${inlineOrgLogosHtml}<strong>${escapeHtml(orgLabel)}</strong></div></div>
        ${ev.personnel ? `<div><span style="color:var(--text-muted); font-size:12px; display:block;">Đơn vị phối hợp &amp; Nhân sự</span><strong>${escapeHtml(ev.personnel)}</strong></div>` : ''}
        ${ev.location ? `<div><span style="color:var(--text-muted); font-size:12px; display:block;">Địa điểm tổ chức</span><strong>${escapeHtml(ev.location)}</strong></div>` : ''}
      </div>
      <div style="background:#ffffff; border:1px solid var(--border-color); border-radius:10px; padding:14px 16px;">
        <div style="font-size:12px; font-weight:700; color:var(--text-muted); text-transform:uppercase; margin-bottom:6px;">Ghi chú</div>
        <div style="white-space:pre-line; line-height:1.65; color:var(--text-main);">${escapeHtml(ev.content || ev.notes || 'Không có ghi chú.')}</div>
      </div>
      ${mediaStackHtml}
    `;
  }

  modal?.classList.add('open');
}

function closeActivityDetailModal() {
  const bodyEl = document.getElementById('cal-detail-body');
  if (bodyEl) {
    bodyEl.querySelectorAll('video').forEach(v => {
      try { v.pause(); v.removeAttribute('src'); v.load(); } catch (e) {}
    });
    bodyEl.innerHTML = '';
  }
  revokeUrlList(activeDetailObjectUrls);
  document.getElementById('calendar-detail-modal')?.classList.remove('open');
}

function openCalendarEventContextMenu(mouseEvent, evId) {
  mouseEvent.preventDefault();
  mouseEvent.stopPropagation();

  const ev = readCalendarEventsList().find(item => item.id === evId);
  const menu = document.getElementById('calendar-context-menu');
  if (!ev || !menu) return;

  const titleEl = document.getElementById('cal-ctx-title');
  const viewBtn = document.getElementById('cal-ctx-view');
  const editBtn = document.getElementById('cal-ctx-edit');
  const delBtn = document.getElementById('cal-ctx-delete');

  if (titleEl) {
    const tStr = ev.startTime ? `[${ev.startTime}] ` : '';
    titleEl.textContent = `${tStr}${ev.title}`;
  }
  if (viewBtn) {
    viewBtn.onclick = () => {
      closeCalendarEventContextMenu();
      openActivityDetailModal(ev.id);
    };
  }
  if (editBtn) {
    editBtn.style.display = isUserPortalMode() ? 'none' : '';
    editBtn.onclick = () => {
      closeCalendarEventContextMenu();
      openActivityEventModal(ev.id);
    };
  }
  if (delBtn) {
    delBtn.style.display = isUserPortalMode() ? 'none' : '';
    delBtn.onclick = () => {
      closeCalendarEventContextMenu();
      deleteActivityEvent(ev.id);
    };
  }

  menu.classList.add('open');
  const menuW = menu.offsetWidth || 220;
  const menuH = menu.offsetHeight || 145;
  let posX = mouseEvent.clientX;
  let posY = mouseEvent.clientY;

  if (posX + menuW + 8 > window.innerWidth) {
    posX = Math.max(8, window.innerWidth - menuW - 8);
  }
  if (posY + menuH + 8 > window.innerHeight) {
    posY = Math.max(8, window.innerHeight - menuH - 8);
  }

  menu.style.left = `${posX}px`;
  menu.style.top = `${posY}px`;
}

function closeCalendarEventContextMenu() {
  document.getElementById('calendar-context-menu')?.classList.remove('open');
}

async function deleteActivityEvent(evId) {
  if (isUserPortalMode()) return;
  const all = readCalendarEventsList();
  const target = all.find(item => item.id === evId);
  if (!target) return;

  if (!confirm(`Bạn có chắc chắn muốn xóa sự kiện "${target.title}" (${target.date})?`)) {
    return;
  }

  if (target.hasImage) {
    await deleteActivityEventImageRecord(evId);
  }
  if (target.hasTrailerFile) {
    await deleteActivityEventTrailerRecord(evId);
  }
  const remaining = all.filter(item => item.id !== evId);
  saveCalendarEventsList(remaining);
  closeActivityDetailModal();
  renderMonthlyActivityCalendar();
  showToast(`Đã xóa sự kiện "${target.title}"!`, 'warning');
}

// ==========================================================================
// GIỚI THIỆU & QUẢN LÝ NHÂN SỰ CÁN BỘ ĐOÀN CHI ĐOÀN KHU PHỐ 9
// ==========================================================================
const DOAN_CADRES_STORAGE_KEY = 'QLDV_DOAN_CADRES_V1';
const DOAN_CADRES_TERM_STORAGE_KEY = 'QLDV_DOAN_CADRES_TERM_V1';

function buildDoanCadreWarnings(biThuList, phoList, uvList, shownBiThu, shownPho, shownUvs) {
  const warnings = [];
  if (doanMembers.length < 9 && uvList.length > 0) {
    warnings.push(
      `Chi đoàn hiện có ${doanMembers.length} đoàn viên (< 9 đoàn viên): theo Điều lệ Đoàn không bầu Ban Chấp hành (chỉ bầu Bí thư & Phó Bí thư).`
    );
  }
  const hiddenNames = [
    ...biThuList.slice(shownBiThu.length).map(m => `${m.name} (Bí thư)`),
    ...phoList.slice(shownPho.length).map(m => `${m.name} (Phó bí thư)`),
    ...uvList.slice(shownUvs.length).map(m => `${m.name} (Ủy viên BCH)`)
  ];
  if (hiddenNames.length > 0) {
    warnings.push(`Sơ đồ Đoàn đang ẩn ${hiddenNames.length} nhân sự vượt khung hiển thị: ${hiddenNames.join(', ')}.`);
  }
  return warnings;
}

function buildHoiCadreWarnings(chtList, chpList, uvList, shownCht, shownChp, shownUvs) {
  const warnings = [];
  const hiddenNames = [
    ...chtList.slice(shownCht.length).map(m => `${m.name} (Chi Hội trưởng)`),
    ...chpList.slice(shownChp.length).map(m => `${m.name} (Chi hội Phó)`),
    ...uvList.slice(shownUvs.length).map(m => `${m.name} (Ủy viên BĐH)`)
  ];
  if (hiddenNames.length > 0) {
    warnings.push(`Sơ đồ Hội đang ẩn ${hiddenNames.length} nhân sự vượt khung hiển thị: ${hiddenNames.join(', ')}.`);
  }
  return warnings;
}

function getDoanCadreStructureFromMembers() {
  const sourceList = (typeof window !== 'undefined' && (window.KP9_SERVER_MODE || staticPublicDataLoaded) && isUserPortalMode())
    ? publicDoanCadresCache
    : doanMembers;
  const biThuList = sourceList.filter(m => m.role === 'Bí thư');
  const phoList = sourceList.filter(m => m.role === 'Phó bí thư');
  const uvList = sourceList.filter(m => m.role === 'Ủy viên ban chấp hành');

  const b = biThuList.length;
  const p = phoList.length;
  const u = uvList.length;

  if (b === 1 && p === 0 && u === 0) {
    return {
      tier: 'SECRETARY',
      title: 'GIỚI THIỆU BÍ THƯ CHI ĐOÀN',
      shortLabel: 'Bí thư Chi đoàn Khu phố 9',
      isStandardMatch: true,
      biThu: biThuList,
      pho: [],
      uvs: [],
      warnings: buildDoanCadreWarnings(biThuList, phoList, uvList, biThuList, [], []),
      ruleDesc: 'Danh sách Đoàn viên có 1 Bí thư → Hiển thị sơ đồ Bí thư Chi Đoàn Khu phố 9'
    };
  }

  if (b === 1 && p === 1 && u === 0) {
    return {
      tier: 'STANDING',
      title: 'GIỚI THIỆU BÍ THƯ & PHÓ BÍ THƯ CHI ĐOÀN',
      shortLabel: 'Bí thư & Phó Bí thư Chi đoàn KP9',
      isStandardMatch: true,
      biThu: biThuList,
      pho: phoList,
      uvs: [],
      warnings: buildDoanCadreWarnings(biThuList, phoList, uvList, biThuList, phoList, []),
      ruleDesc: 'Danh sách Đoàn viên có 1 Bí thư và 1 Phó Bí thư → Hiển thị sơ đồ Bí thư & Phó Bí thư Chi đoàn Khu phố 9'
    };
  }

  if (b === 1 && p === 1 && (u === 1 || u === 3 || u === 5)) {
    const warnings = buildDoanCadreWarnings(biThuList, phoList, uvList, biThuList, phoList, uvList);
    return {
      tier: 'EXECUTIVE',
      title: 'GIỚI THIỆU BAN CHẤP HÀNH CHI ĐOÀN',
      shortLabel: 'Ban Chấp hành Chi đoàn Khu phố 9',
      isStandardMatch: warnings.length === 0,
      biThu: biThuList,
      pho: phoList,
      uvs: uvList,
      warnings,
      ruleDesc: `Danh sách Đoàn viên có 1 Bí thư, 1 Phó Bí thư và ${u} Ủy viên BCH → Hiển thị sơ đồ Ban Chấp hành Chi Đoàn Khu phố 9`
    };
  }

  if (u > 0) {
    const shownBt = biThuList.slice(0, 1);
    const shownPho = phoList.slice(0, 1);
    const shownUvs = uvList.slice(0, 5);
    return {
      tier: 'EXECUTIVE',
      title: 'GIỚI THIỆU BAN CHẤP HÀNH CHI ĐOÀN',
      shortLabel: 'Ban Chấp hành Chi đoàn Khu phố 9',
      isStandardMatch: false,
      biThu: shownBt,
      pho: shownPho,
      uvs: shownUvs,
      warnings: buildDoanCadreWarnings(biThuList, phoList, uvList, shownBt, shownPho, shownUvs),
      ruleDesc: 'Ban Chấp hành chuẩn gồm 1 Bí thư, 1 Phó Bí thư và 1, 3 hoặc 5 Ủy viên BCH'
    };
  }

  if (p > 0) {
    const shownBt = biThuList.slice(0, 1);
    const shownPho = phoList.slice(0, 1);
    return {
      tier: 'STANDING',
      title: 'GIỚI THIỆU BÍ THƯ & PHÓ BÍ THƯ CHI ĐOÀN',
      shortLabel: 'Bí thư & Phó Bí thư Chi đoàn KP9',
      isStandardMatch: false,
      biThu: shownBt,
      pho: shownPho,
      uvs: [],
      warnings: buildDoanCadreWarnings(biThuList, phoList, uvList, shownBt, shownPho, []),
      ruleDesc: 'Cơ cấu gồm 1 Bí thư và 1 Phó Bí thư Chi đoàn'
    };
  }

  const shownBt = biThuList.slice(0, 1);
  return {
    tier: 'SECRETARY',
    title: 'GIỚI THIỆU BÍ THƯ CHI ĐOÀN',
    shortLabel: 'Bí thư Chi đoàn Khu phố 9',
    isStandardMatch: false,
    biThu: shownBt,
    pho: [],
    uvs: [],
    warnings: buildDoanCadreWarnings(biThuList, phoList, uvList, shownBt, [], []),
    ruleDesc: 'Bí thư Chi đoàn gồm 1 Bí thư'
  };
}

function getHoiCadreStructureFromMembers() {
  const sourceList = (typeof window !== 'undefined' && (window.KP9_SERVER_MODE || staticPublicDataLoaded) && isUserPortalMode())
    ? publicHoiCadresCache
    : hoiMembers;
  const chtList = sourceList.filter(m => m.role === 'Chi Hội trưởng');
  const chpList = sourceList.filter(m => m.role === 'Chi hội Phó');
  const uvList = sourceList.filter(m => m.role === 'Ủy viên Ban điều hành');

  const c = chtList.length;
  const p = chpList.length;
  const u = uvList.length;

  if (c === 1 && p === 0 && u === 0) {
    return {
      tier: 'PRESIDENT',
      title: 'GIỚI THIỆU CHI HỘI TRƯỞNG',
      shortLabel: 'Giới thiệu Chi Hội trưởng',
      isStandardMatch: true,
      cht: chtList,
      chp: [],
      uvs: [],
      warnings: [],
      ruleDesc: 'Danh sách Hội viên có 1 Chi Hội trưởng → Hiển thị sơ đồ Giới thiệu Chi Hội trưởng'
    };
  }

  if (c === 1 && p === 1 && u === 0) {
    return {
      tier: 'STANDING',
      title: 'GIỚI THIỆU CHI HỘI TRƯỞNG & CHI HỘI PHÓ',
      shortLabel: 'Giới thiệu Chi Hội trưởng & Chi Hội phó',
      isStandardMatch: true,
      cht: chtList,
      chp: chpList,
      uvs: [],
      warnings: [],
      ruleDesc: 'Danh sách Hội viên có 1 Chi Hội trưởng và 1 Chi Hội phó → Hiển thị sơ đồ Giới thiệu Chi Hội trưởng & Chi Hội phó'
    };
  }

  if (c === 1 && p === 1 && (u === 1 || u === 3 || u === 5)) {
    return {
      tier: 'EXECUTIVE',
      title: 'GIỚI THIỆU BAN ĐIỀU HÀNH CHI HỘI',
      shortLabel: 'Giới thiệu Ban điều hành Chi Hội',
      isStandardMatch: true,
      cht: chtList,
      chp: chpList,
      uvs: uvList,
      warnings: [],
      ruleDesc: `Danh sách Hội viên có 1 Chi Hội trưởng, 1 Chi Hội phó và ${u} Ủy viên Ban điều hành → Hiển thị sơ đồ Giới thiệu Ban điều hành Chi Hội`
    };
  }

  if (u > 0) {
    const shownCht = chtList.slice(0, 1);
    const shownChp = chpList.slice(0, 1);
    const shownUvs = uvList.slice(0, 5);
    return {
      tier: 'EXECUTIVE',
      title: 'GIỚI THIỆU BAN ĐIỀU HÀNH CHI HỘI',
      shortLabel: 'Giới thiệu Ban điều hành Chi Hội',
      isStandardMatch: false,
      cht: shownCht,
      chp: shownChp,
      uvs: shownUvs,
      warnings: buildHoiCadreWarnings(chtList, chpList, uvList, shownCht, shownChp, shownUvs),
      ruleDesc: 'Ban điều hành Chi Hội chuẩn gồm 1 Chi Hội trưởng, 1 Chi Hội phó và 1, 3 hoặc 5 Ủy viên Ban điều hành'
    };
  }

  if (p > 0) {
    const shownCht = chtList.slice(0, 1);
    const shownChp = chpList.slice(0, 1);
    return {
      tier: 'STANDING',
      title: 'GIỚI THIỆU CHI HỘI TRƯỞNG & CHI HỘI PHÓ',
      shortLabel: 'Giới thiệu Chi Hội trưởng & Chi Hội phó',
      isStandardMatch: false,
      cht: shownCht,
      chp: shownChp,
      uvs: [],
      warnings: buildHoiCadreWarnings(chtList, chpList, uvList, shownCht, shownChp, []),
      ruleDesc: 'Cơ cấu gồm 1 Chi Hội trưởng và 1 Chi Hội phó'
    };
  }

  const shownCht = chtList.slice(0, 1);
  return {
    tier: 'PRESIDENT',
    title: 'GIỚI THIỆU CHI HỘI TRƯỞNG',
    shortLabel: 'Giới thiệu Chi Hội trưởng',
    isStandardMatch: false,
    cht: shownCht,
    chp: [],
    uvs: [],
    warnings: buildHoiCadreWarnings(chtList, chpList, uvList, shownCht, [], []),
    ruleDesc: 'Giới thiệu Chi Hội trưởng gồm 1 Chi Hội trưởng'
  };
}

function readCadreTermInfo() {
  const raw = readJsonLocalStorageSafe(DOAN_CADRES_TERM_STORAGE_KEY, null);
  return {
    termNumber: (raw && raw.termNumber ? String(raw.termNumber) : 'I').trim(),
    termPeriod: (raw && raw.termPeriod ? String(raw.termPeriod) : '2026 - 2027').trim()
  };
}

function saveCadreTermInfo(termObj) {
  try {
    const clean = {
      termNumber: (termObj.termNumber || 'I').trim(),
      termPeriod: (termObj.termPeriod || '2026 - 2027').trim()
    };
    localStorage.setItem(DOAN_CADRES_TERM_STORAGE_KEY, JSON.stringify(clean));
    markLocalPublicDataUpdated();
    if (typeof window !== 'undefined' && window.KP9_SERVER_MODE && !isUserPortalMode() && typeof scheduleServerCollectionSync === 'function') {
      scheduleServerCollectionSync('cadre_term', clean);
    }
  } catch (e) {}
}

function getCadreDisplayRoleText(role) {
  switch (role) {
    case 'Bí thư': return 'Bí thư Chi đoàn';
    case 'Phó bí thư': return 'Phó Bí thư Chi đoàn';
    case 'Ủy viên ban chấp hành': return 'Ủy viên Ban Chấp hành';
    case 'Đoàn viên': return 'Đoàn viên';
    default: return role || 'Đoàn viên';
  }
}

function getHoiCadreDisplayRoleText(role) {
  switch (role) {
    case 'Chi Hội trưởng': return 'Chi Hội trưởng';
    case 'Chi hội Phó': return 'Chi Hội phó';
    case 'Ủy viên Ban điều hành': return 'Ủy viên Ban điều hành';
    case 'Hội viên': return 'Hội viên';
    default: return role || 'Hội viên';
  }
}

function getOrgChartStructure(orgType = 'doan', includeMembers = false) {
  const isHoi = orgType === 'hoi';
  const structure = isHoi ? getHoiCadreStructureFromMembers() : getDoanCadreStructureFromMembers();
  const tier1 = isHoi ? (structure.cht || []) : (structure.biThu || []);
  const tier2 = isHoi ? (structure.chp || []) : (structure.pho || []);
  const tier3 = structure.uvs || [];

  let tier4 = [];
  if (includeMembers) {
    const cadreIds = new Set([...tier1, ...tier2, ...tier3].map(m => m.id));
    const sourceList = (typeof window !== 'undefined' && (window.KP9_SERVER_MODE || staticPublicDataLoaded) && isUserPortalMode())
      ? (isHoi ? publicHoiCadresCache : publicDoanCadresCache)
      : (isHoi ? hoiMembers : doanMembers);
    tier4 = sourceList.filter(m => !cadreIds.has(m.id));
  }

  const title = includeMembers
    ? (isHoi ? 'GIỚI THIỆU CHI HỘI LHTN' : 'GIỚI THIỆU CHI ĐOÀN THANH NIÊN')
    : structure.title;

  return { structure, tier1, tier2, tier3, tier4, title };
}

function initCadresModalControls() {
  const cModal = document.getElementById('cadre-modal');
  if (cModal) {
    cModal.addEventListener('click', (e) => {
      if (e.target === cModal) closeCadreModal();
    });
  }
  const tModal = document.getElementById('cadre-term-modal');
  if (tModal) {
    tModal.addEventListener('click', (e) => {
      if (e.target === tModal) closeCadreTermModal();
    });
  }
}

function buildCadreCardHtml(m, readOnly = false, orgType = 'doan', hidePhone = false) {
  const isHoi = orgType === 'hoi';
  const fallbackAvatar = isHoi ? 'assets/images/HoiVien.png' : 'assets/images/DoanVien.png';
  const avatarSrc = resolveKp9AssetPath(m.avatar || fallbackAvatar);
  const roleLabel = isHoi ? getHoiCadreDisplayRoleText(m.role) : getCadreDisplayRoleText(m.role);
  const removeTitle = isHoi ? 'Gỡ khỏi chức vụ Chi Hội' : 'Gỡ khỏi chức vụ Cán bộ Đoàn';
  const actionsHtml = readOnly ? '' : `
    <div class="cadre-person-actions">
      <button type="button" class="cadre-act-btn" title="Sửa nhân sự" onclick="openCadreModal('${escapeHtml(m.id)}', '', '${orgType}')">✎</button>
      <button type="button" class="cadre-act-btn del" title="${removeTitle}" onclick="deleteCadre('${escapeHtml(m.id)}', '${orgType}')">🗑</button>
    </div>
  `;
  const phoneHtml = hidePhone ? '' : `<div class="cadre-person-phone">${escapeHtml(m.phone || 'Chưa có SĐT')}</div>`;
  return `
    <div class="cadre-person-card">
      ${actionsHtml}
      <div class="cadre-avatar-circle">
        <img src="${escapeHtml(avatarSrc)}" alt="${escapeHtml(m.name)}" onerror="this.src='${fallbackAvatar}'" />
      </div>
      <div class="cadre-person-name">${escapeHtml(m.name)}</div>
      <div class="cadre-person-role">${escapeHtml(roleLabel)}</div>
      ${phoneHtml}
    </div>
  `;
}

function buildOrgChartTiersHtml(tier1List, tier2List, tier3List, readOnly, orgType, emptyTier1Html, tier4List = [], hidePhone = false) {
  const hasTier1 = tier1List.length > 0;
  const tier1Html = hasTier1
    ? `<div class="cadres-tier-single">${tier1List.map(m => buildCadreCardHtml(m, readOnly, orgType, hidePhone)).join('')}</div>`
    : (emptyTier1Html ? `<div class="cadres-tier-single">${emptyTier1Html}</div>` : '');

  let tier2Html = '';
  if (tier2List.length > 0) {
    tier2Html = `
      ${hasTier1 ? '<div class="cadres-connector-v"></div>' : ''}
      <div class="cadres-tier-single">${tier2List.map(m => buildCadreCardHtml(m, readOnly, orgType, hidePhone)).join('')}</div>
    `;
  }

  let tier3Html = '';
  if (tier3List.length > 0) {
    const hasAboveTier3 = hasTier1 || tier2List.length > 0;
    tier3Html = `
      ${hasAboveTier3 ? '<div class="cadres-connector-v"></div>' : ''}
      <div class="cadres-tier-row-wrap">
        ${tier3List.length > 1 ? '<div class="cadres-connector-hbar"></div>' : ''}
        <div class="cadres-tier-row">
          ${tier3List.map(u => buildCadreCardHtml(u, readOnly, orgType, hidePhone)).join('')}
        </div>
      </div>
    `;
  }

  let tier4Html = '';
  if (tier4List.length > 0) {
    const hasAboveTier4 = hasTier1 || tier2List.length > 0 || tier3List.length > 0;
    tier4Html = `
      ${hasAboveTier4 ? '<div class="cadres-connector-v"></div>' : ''}
      <div class="cadres-tier-row-wrap">
        ${tier4List.length > 1 ? '<div class="cadres-connector-hbar"></div>' : ''}
        <div class="cadres-tier-row">
          ${tier4List.map(m => buildCadreCardHtml(m, readOnly, orgType, hidePhone)).join('')}
        </div>
      </div>
    `;
  }

  return `
    <div class="cadres-org-chart">
      ${tier1Html}
      ${tier2Html}
      ${tier3Html}
      ${tier4Html}
    </div>
  `;
}

function renderDoanCadresBoard(hostId, options = {}) {
  const host = document.getElementById(hostId);
  if (!host) return null;
  const readOnly = options.readOnly !== undefined ? Boolean(options.readOnly) : true;
  const includeMembers = Boolean(options.includeMembers);
  const hidePhone = Boolean(options.hidePhone);

  const { structure, tier1: biThu, tier2: pho, tier3: uvs, tier4: members, title } = getOrgChartStructure('doan', includeMembers);
  const term = readCadreTermInfo();
  const hasAnyCadre = (biThu.length + pho.length + uvs.length + members.length) > 0;
  const chartHtml = hasAnyCadre
    ? buildOrgChartTiersHtml(biThu, pho, uvs, readOnly, 'doan', '', members, hidePhone)
    : '';
  const exportBtnTitle = includeMembers ? 'Tải sơ đồ Chi đoàn dạng ảnh JPG' : 'Tải sơ đồ Cán bộ Đoàn dạng ảnh JPG';

  host.innerHTML = `
    <div class="cadres-blue-board" id="${escapeHtml(hostId)}-board" data-include-members="${includeMembers ? '1' : '0'}" data-hide-phone="${hidePhone ? '1' : '0'}">
      <img src="assets/images/Huy_Hiệu_Đoàn.png" onerror="this.src='assets/images/Huy_Hieu_Doan.png'" alt="" class="cadres-watermark" />
      <div class="cadres-board-export-actions">
        <button type="button" class="cadres-export-btn" onclick="exportCadresBoardImage('doan', 'jpg', this)" title="${exportBtnTitle}">📷 Tải ảnh .JPG</button>
      </div>
      <div class="cadres-board-header"${hasAnyCadre ? '' : ' style="margin-bottom:0;"'}>
        <img src="assets/images/Huy_Hiệu_Đoàn.png" onerror="this.src='assets/images/Huy_Hieu_Doan.png'" alt="Huy hiệu Đoàn TNCS Hồ Chí Minh" class="cadres-header-logo" />
        <div class="cadres-board-unit-line">ĐOÀN TNCS HỒ CHÍ MINH PHƯỜNG PHÚ THỌ</div>
        <div class="cadres-board-kp-line">CHI ĐOÀN KHU PHỐ 9</div>
        ${hasAnyCadre ? `
          <h2 class="cadres-board-title">${escapeHtml(title)}</h2>
          <div class="cadres-board-subtitle">Khóa ${escapeHtml(term.termNumber)}, nhiệm kỳ ${escapeHtml(term.termPeriod)}</div>
        ` : ''}
      </div>
      ${chartHtml}
    </div>
  `;

  return { memberCount: doanMembers.length, structure, biThu, pho, uvs, members };
}

function renderHoiCadresBoard(hostId, options = {}) {
  const host = document.getElementById(hostId);
  if (!host) return null;
  const readOnly = options.readOnly !== undefined ? Boolean(options.readOnly) : true;
  const includeMembers = Boolean(options.includeMembers);
  const hidePhone = Boolean(options.hidePhone);

  const { structure, tier1: cht, tier2: chp, tier3: uvs, tier4: members, title } = getOrgChartStructure('hoi', includeMembers);
  const hasAnyCadre = (cht.length + chp.length + uvs.length + members.length) > 0;
  const chartHtml = hasAnyCadre
    ? buildOrgChartTiersHtml(cht, chp, uvs, readOnly, 'hoi', '', members, hidePhone)
    : '';
  const exportBtnTitle = includeMembers ? 'Tải sơ đồ Chi hội LHTN dạng ảnh JPG' : 'Tải sơ đồ Cán bộ Hội dạng ảnh JPG';

  host.innerHTML = `
    <div class="cadres-blue-board cadres-hoi-board" id="${escapeHtml(hostId)}-board" data-include-members="${includeMembers ? '1' : '0'}" data-hide-phone="${hidePhone ? '1' : '0'}">
      <img src="assets/images/HoiLHTN.png" alt="" class="cadres-watermark" />
      <div class="cadres-board-export-actions">
        <button type="button" class="cadres-export-btn" onclick="exportCadresBoardImage('hoi', 'jpg', this)" title="${exportBtnTitle}">📷 Tải ảnh .JPG</button>
      </div>
      <div class="cadres-board-header"${hasAnyCadre ? '' : ' style="margin-bottom:0;"'}>
        <img src="assets/images/HoiLHTN.png" alt="Logo Hội Liên hiệp Thanh niên Việt Nam" class="cadres-header-logo" />
        <div class="cadres-board-unit-line">ỦY BAN HỘI LHTN VIỆT NAM PHƯỜNG PHÚ THỌ</div>
        <div class="cadres-board-kp-line">CHI HỘI KHU PHỐ 9</div>
        ${hasAnyCadre ? `<h2 class="cadres-board-title">${escapeHtml(title)}</h2>` : ''}
      </div>
      ${chartHtml}
    </div>
  `;

  return { memberCount: hoiMembers.length, structure, cht, chp, uvs, members };
}

function renderDoanCadresView() {
  const showPhone = Boolean(document.getElementById('toggle-cadres-show-phone')?.checked);
  const doanRes = renderDoanCadresBoard('doan-cadres-board-host', { readOnly: true, hidePhone: !showPhone });
  const hoiRes = renderHoiCadresBoard('hoi-cadres-board-host', { readOnly: true, hidePhone: !showPhone });
  if (!doanRes && !hoiRes) return;

  const doanActiveCount = doanRes ? (doanRes.biThu.length + doanRes.pho.length + doanRes.uvs.length) : 0;
  const hoiActiveCount = hoiRes ? (hoiRes.cht.length + hoiRes.chp.length + hoiRes.uvs.length) : 0;

  const navBadge = document.getElementById('nav-count-cadres');
  if (navBadge) navBadge.textContent = doanActiveCount + hoiActiveCount;

  const summaryEl = document.getElementById('cadres-rule-summary');
  if (summaryEl) {
    const doanPill = doanRes ? `
      <span class="cadre-rule-pill ${doanRes.structure.isStandardMatch ? '' : 'warn'}">🎖️ Đoàn: <strong>${escapeHtml(doanRes.structure.shortLabel)}</strong> (BT: ${doanRes.biThu.length} • PBT: ${doanRes.pho.length} • UV: ${doanRes.uvs.length})</span>
    ` : '';
    const hoiPill = hoiRes ? `
      <span class="cadre-rule-pill hoi ${hoiRes.structure.isStandardMatch ? '' : 'warn'}">🕊️ Hội LHTN: <strong>${escapeHtml(hoiRes.structure.shortLabel)}</strong> (CHT: ${hoiRes.cht.length} • CHP: ${hoiRes.chp.length} • UV: ${hoiRes.uvs.length})</span>
    ` : '';
    const allWarnings = [
      ...(doanRes?.structure?.warnings || []),
      ...(hoiRes?.structure?.warnings || [])
    ];
    const warningsHtml = allWarnings.map(w => `
      <div class="cadre-rule-pill warn" style="width:100%; border-radius:8px; padding:6px 10px; font-weight:600;">⚠️ ${escapeHtml(w)}</div>
    `).join('');
    summaryEl.innerHTML = doanPill + hoiPill + warningsHtml;
  }
}

function clearPendingCadreAvatar() {
  pendingCadreAvatarBlob = null;
  pendingCadreAvatarName = '';
  if (pendingCadreAvatarPreviewUrl) {
    try { URL.revokeObjectURL(pendingCadreAvatarPreviewUrl); } catch (e) {}
    pendingCadreAvatarPreviewUrl = '';
  }
}

function updateCadreAvatarStatusHint(text = '', isSaved = false) {
  const el = document.getElementById('cadre-avatar-status');
  if (!el) return;
  el.textContent = text || 'Ảnh tải lên từ máy sẽ tự động nén & lưu vào IndexedDB.';
  el.classList.toggle('saved-ok', Boolean(isSaved));
}

function setCadreAvatarPreset(url) {
  clearPendingCadreAvatar();
  document.getElementById('cadre-form-avatar').value = url;
  document.getElementById('cadre-avatar-preview').src = resolveKp9AssetPath(url);
  const fileEl = document.getElementById('cadre-avatar-file');
  if (fileEl) fileEl.value = '';
  updateCadreAvatarStatusHint('Đang sử dụng ảnh mặc định của tổ chức.', false);
}

function onCadreAvatarUrlInput(val) {
  clearPendingCadreAvatar();
  const trimmed = (val || '').trim();
  document.getElementById('cadre-avatar-preview').src = resolveKp9AssetPath(trimmed || 'assets/images/DoanVien.png');
  if (trimmed.startsWith(IDB_AVATAR_PREFIX)) {
    updateCadreAvatarStatusHint('💾 Ảnh chân dung đang lưu an toàn trong IndexedDB.', true);
  } else {
    updateCadreAvatarStatusHint('', false);
  }
}

async function handleCadreAvatarFileSelect(input) {
  if (!input.files || !input.files[0]) return;
  const file = input.files[0];
  if (!file.type.startsWith('image/')) {
    showToast('Vui lòng chọn file hình ảnh hợp lệ!', 'warning');
    input.value = '';
    return;
  }
  try {
    updateCadreAvatarStatusHint('⏳ Đang nén ảnh chân dung...', false);
    const compressed = await compressPortraitImage(file, 400, 0.82);
    clearPendingCadreAvatar();
    pendingCadreAvatarBlob = compressed.blob;
    pendingCadreAvatarName = file.name || 'cadre-portrait.webp';
    pendingCadreAvatarPreviewUrl = URL.createObjectURL(compressed.blob);

    document.getElementById('cadre-avatar-preview').src = pendingCadreAvatarPreviewUrl;
    document.getElementById('cadre-form-avatar').value = '';
    const origText = formatDocFileSize(compressed.originalSize);
    const compText = formatDocFileSize(compressed.compressedSize);
    updateCadreAvatarStatusHint(`✅ Đã nén: ${origText} → ${compText} (${compressed.width}x${compressed.height}px) • Sẵn sàng lưu IndexedDB.`, true);
    showToast(`Đã nén ảnh chân dung cán bộ (${origText} → ${compText})!`, 'success');
  } catch (err) {
    console.warn('Lỗi nén ảnh cán bộ:', err);
    showToast('Không thể đọc hoặc nén file ảnh này!', 'danger');
    updateCadreAvatarStatusHint('', false);
    input.value = '';
  }
}

function onPickMemberForCadre(memberId) {
  if (!memberId) return;
  clearPendingCadreAvatar();
  const orgType = document.getElementById('cadre-form-org-type')?.value || 'doan';
  const isHoi = orgType === 'hoi';
  const list = isHoi ? hoiMembers : doanMembers;
  const m = list.find(item => item.id === memberId);
  if (!m) return;
  document.getElementById('cadre-form-name').value = m.name || '';
  document.getElementById('cadre-form-phone').value = m.phone || '';
  const fallbackAvatar = isHoi ? 'assets/images/HoiVien.png' : 'assets/images/DoanVien.png';
  const avatar = m.avatar || fallbackAvatar;
  document.getElementById('cadre-form-avatar').value = avatar;
  document.getElementById('cadre-avatar-preview').src = resolveKp9AssetPath(avatar, fallbackAvatar);
  updateCadreAvatarStatusHint(
    avatar.startsWith(IDB_AVATAR_PREFIX) ? '💾 Ảnh chân dung đang lưu trong IndexedDB.' : '',
    avatar.startsWith(IDB_AVATAR_PREFIX)
  );
  const validRoles = isHoi
    ? ['Chi Hội trưởng', 'Chi hội Phó', 'Ủy viên Chi Hội']
    : ['Bí thư', 'Phó bí thư', 'Ủy viên ban chấp hành'];
  if (validRoles.includes(m.role)) {
    document.getElementById('cadre-form-role').value = m.role;
  }
}

function openCadreModal(memberId = '', defaultRole = '', orgType = 'doan') {
  const modal = document.getElementById('cadre-modal');
  if (!modal) return;

  const isHoi = orgType === 'hoi';
  const orgTypeInput = document.getElementById('cadre-form-org-type');
  if (orgTypeInput) orgTypeInput.value = isHoi ? 'hoi' : 'doan';

  const modalHeader = document.getElementById('cadre-modal-header');
  if (modalHeader) modalHeader.classList.toggle('hoi-header', isHoi);

  const modalLogo = document.getElementById('cadre-modal-logo');
  if (modalLogo) {
    modalLogo.src = isHoi ? 'assets/images/HoiLHTN.png' : 'assets/images/Huy_Hiệu_Đoàn.png';
  }

  const structure = isHoi ? getHoiCadreStructureFromMembers() : getDoanCadreStructureFromMembers();
  const validRoles = isHoi
    ? ['Chi Hội trưởng', 'Chi hội Phó', 'Ủy viên Chi Hội']
    : ['Bí thư', 'Phó bí thư', 'Ủy viên ban chấp hành'];

  const roleSelect = document.getElementById('cadre-form-role');
  if (roleSelect) {
    roleSelect.innerHTML = validRoles
      .map(r => `<option value="${r}">${r}</option>`)
      .join('');
  }

  const list = isHoi ? hoiMembers : doanMembers;
  const pickSelect = document.getElementById('cadre-form-member-pick');
  if (pickSelect) {
    const pickDefaultLabel = isHoi ? '-- Chọn từ danh sách Hội viên KP9 --' : '-- Chọn từ danh sách Đoàn viên KP9 --';
    pickSelect.innerHTML = `<option value="">${pickDefaultLabel}</option>` +
      list.map(m => `<option value="${m.id}">${escapeHtml(m.code)} - ${escapeHtml(m.name)} (${escapeHtml(m.role)})</option>`).join('');
  }

  const hintEl = document.getElementById('cadre-role-rule-hint');
  if (hintEl) {
    hintEl.textContent = `📌 ${structure.ruleDesc}`;
  }

  const existing = memberId ? list.find(m => m.id === memberId) : null;
  const titleEl = document.getElementById('cadre-modal-title');
  const submitBtn = document.getElementById('cadre-submit-btn');
  const fallbackAvatar = isHoi ? 'assets/images/HoiVien.png' : 'assets/images/DoanVien.png';

  clearPendingCadreAvatar();
  document.getElementById('cadre-avatar-file').value = '';

  if (existing) {
    document.getElementById('cadre-form-id').value = existing.id;
    if (titleEl) titleEl.textContent = `${isHoi ? 'Cập nhật Cán bộ Chi Hội' : 'Cập nhật Cán bộ Đoàn'} — ${existing.name}`;
    if (submitBtn) submitBtn.textContent = '💾 Cập nhật nhân sự';
    document.getElementById('cadre-form-name').value = existing.name || '';
    document.getElementById('cadre-form-phone').value = existing.phone || '';
    const avatar = existing.avatar || fallbackAvatar;
    document.getElementById('cadre-form-avatar').value = avatar;
    document.getElementById('cadre-avatar-preview').src = resolveKp9AssetPath(avatar, fallbackAvatar);
    updateCadreAvatarStatusHint(
      avatar.startsWith(IDB_AVATAR_PREFIX) ? '💾 Ảnh chân dung đã lưu an toàn trong IndexedDB.' : '',
      avatar.startsWith(IDB_AVATAR_PREFIX)
    );
    if (pickSelect) pickSelect.value = existing.id;
    if (roleSelect && validRoles.includes(existing.role)) {
      roleSelect.value = existing.role;
    }
  } else {
    document.getElementById('cadre-form-id').value = '';
    if (titleEl) titleEl.textContent = isHoi ? 'Cập nhật Cán bộ Chi Hội LHTN' : 'Cập nhật Cán bộ Đoàn';
    if (submitBtn) submitBtn.textContent = '💾 Lưu nhân sự';
    document.getElementById('cadre-form-name').value = '';
    document.getElementById('cadre-form-phone').value = '';
    document.getElementById('cadre-form-avatar').value = fallbackAvatar;
    document.getElementById('cadre-avatar-preview').src = fallbackAvatar;
    updateCadreAvatarStatusHint('', false);
    if (pickSelect) pickSelect.value = '';
    if (roleSelect) {
      if (defaultRole && validRoles.includes(defaultRole)) roleSelect.value = defaultRole;
      else roleSelect.value = validRoles[0];
    }
  }

  modal.classList.add('open');
}

function closeCadreModal() {
  clearPendingCadreAvatar();
  document.getElementById('cadre-modal')?.classList.remove('open');
}

async function handleCadreFormSubmit(e) {
  e.preventDefault();
  const orgType = document.getElementById('cadre-form-org-type')?.value || 'doan';
  const isHoi = orgType === 'hoi';
  const editMemberId = document.getElementById('cadre-form-id').value.trim();
  const pickedMemberId = document.getElementById('cadre-form-member-pick')?.value || '';
  const targetId = editMemberId || pickedMemberId;

  const role = document.getElementById('cadre-form-role').value;
  const name = document.getElementById('cadre-form-name').value.trim();
  const phone = normalizePhoneNumber(document.getElementById('cadre-form-phone').value);
  const fallbackAvatar = isHoi ? 'assets/images/HoiVien.png' : 'assets/images/DoanVien.png';
  let avatar = document.getElementById('cadre-form-avatar').value.trim() || fallbackAvatar;

  if (!name || !phone) {
    showToast('Vui lòng nhập đầy đủ Họ và tên và Số điện thoại!', 'danger');
    return;
  }

  if (!/^\d{9,11}$/.test(phone)) {
    showToast('Số điện thoại phải gồm từ 9 đến 11 chữ số!', 'danger');
    return;
  }

  const list = isHoi ? hoiMembers : doanMembers;
  const others = targetId ? list.filter(m => m.id !== targetId) : list;

  if (!isHoi) {
    if (role === 'Bí thư' && others.filter(m => m.role === 'Bí thư').length >= 1) {
      showToast('Chi đoàn chỉ có 1 Bí thư! Vui lòng sửa hoặc gỡ Bí thư hiện tại trước.', 'warning');
      return;
    }
    if (role === 'Phó bí thư' && others.filter(m => m.role === 'Phó bí thư').length >= 1) {
      showToast('Chi đoàn chỉ có 1 Phó Bí thư! Vui lòng sửa hoặc gỡ Phó Bí thư hiện tại trước.', 'warning');
      return;
    }
    if (role === 'Ủy viên ban chấp hành' && others.filter(m => m.role === 'Ủy viên ban chấp hành').length >= 5) {
      showToast('Ban Chấp hành Chi đoàn tối đa 5 Ủy viên BCH!', 'warning');
      return;
    }
  } else {
    if (role === 'Chi Hội trưởng' && others.filter(m => m.role === 'Chi Hội trưởng').length >= 1) {
      showToast('Chi Hội chỉ có 1 Chi Hội trưởng! Vui lòng sửa hoặc gỡ Chi Hội trưởng hiện tại trước.', 'warning');
      return;
    }
    if (role === 'Chi hội Phó' && others.filter(m => m.role === 'Chi hội Phó').length >= 1) {
      showToast('Chi Hội chỉ có 1 Chi Hội phó! Vui lòng sửa hoặc gỡ Chi Hội phó hiện tại trước.', 'warning');
      return;
    }
    if (role === 'Ủy viên Chi Hội' && others.filter(m => m.role === 'Ủy viên Chi Hội').length >= 5) {
      showToast('Ban Điều hành Chi Hội tối đa 5 Ủy viên Chi Hội!', 'warning');
      return;
    }
  }

  if (targetId) {
    const idx = list.findIndex(m => m.id === targetId);
    if (idx !== -1) {
      const targetRec = list[idx];
      const dupPhone = findDuplicatePhoneMember(phone, {
        excludeId: targetRec.id,
        excludePersonKey: targetRec.personKey || '',
        excludeCccds: targetRec.cccd ? [targetRec.cccd] : []
      });
      if (dupPhone) {
        const typeLabel = dupPhone.listType === 'doan' ? 'Đoàn viên' : 'Hội viên';
        showToast(`Số điện thoại ${phone} đã bị trùng với ${typeLabel} ${dupPhone.member.code} (${dupPhone.member.name})!`, 'danger');
        return;
      }

      if (pendingCadreAvatarBlob) {
        avatar = await persistAvatarBlobForMember(
          pendingCadreAvatarBlob,
          pendingCadreAvatarName || 'cadre.webp',
          targetRec.personKey || targetRec.cccd || targetRec.id
        );
      } else if (avatar.startsWith('data:image/')) {
        const rawBlob = dataUrlToBlob(avatar);
        if (rawBlob) {
          const compressed = await compressPortraitImage(rawBlob, 400, 0.82);
          avatar = await persistAvatarBlobForMember(compressed.blob, 'cadre.webp', targetRec.personKey || targetRec.cccd || targetRec.id);
        }
      }

      list[idx] = {
        ...list[idx],
        name,
        phone,
        avatar,
        role
      };
      if (isHoi) {
        syncEditedHoiBackToDoan(list[idx], list[idx].cccd);
      } else {
        syncAllDoanIntoHoi();
      }
      saveDataToStorage();
      await cleanupUnusedAvatarsInDb();
      closeCadreModal();
      renderAllViews();
      const roleText = isHoi ? getHoiCadreDisplayRoleText(role) : getCadreDisplayRoleText(role);
      showToast(`Đã cập nhật "${name}" (${roleText})!`, 'success');
      return;
    }
  }

  showToast('Vui lòng thêm thành viên từ danh sách Đoàn viên / Hội viên trước khi đồng bộ!', 'warning');
}

function deleteCadre(memberId, orgType = 'doan') {
  const isHoi = orgType === 'hoi';
  const list = isHoi ? hoiMembers : doanMembers;
  const idx = list.findIndex(m => m.id === memberId);
  if (idx === -1) return;
  const target = list[idx];
  const roleLabel = isHoi ? getHoiCadreDisplayRoleText(target.role) : getCadreDisplayRoleText(target.role);
  const fallbackRole = isHoi ? 'Hội viên' : 'Đoàn viên';

  if (!confirm(`Gỡ "${target.name}" khỏi chức vụ ${roleLabel} (chuyển về ${fallbackRole})?`)) {
    return;
  }

  list[idx].role = fallbackRole;
  saveDataToStorage();
  renderAllViews();
  showToast(`Đã chuyển "${target.name}" về chức vụ ${fallbackRole}!`, 'warning');
}

function syncCadresFromMembers() {
  renderDoanCadresView();
  showToast('Đã đồng bộ sơ đồ Cán bộ Đoàn & Chi Hội LHTN theo danh sách Đoàn viên và Hội viên hiện tại!', 'success');
}

function syncCadresFromDoanMembers() {
  syncCadresFromMembers();
}

function openCadreTermModal() {
  const modal = document.getElementById('cadre-term-modal');
  if (!modal) return;
  const term = readCadreTermInfo();
  document.getElementById('cadre-term-number').value = term.termNumber;
  document.getElementById('cadre-term-period').value = term.termPeriod;
  modal.classList.add('open');
}

function closeCadreTermModal() {
  document.getElementById('cadre-term-modal')?.classList.remove('open');
}

function handleCadreTermSubmit(e) {
  e.preventDefault();
  const termNumber = document.getElementById('cadre-term-number').value.trim();
  const termPeriod = document.getElementById('cadre-term-period').value.trim();
  if (!termNumber || !termPeriod) {
    showToast('Vui lòng nhập đầy đủ Khóa và Nhiệm kỳ!', 'danger');
    return;
  }
  saveCadreTermInfo({ termNumber, termPeriod });
  closeCadreTermModal();
  renderDoanCadresView();
  showToast(`Đã cập nhật Khóa ${termNumber}, nhiệm kỳ ${termPeriod}!`, 'success');
}

// ==========================================================================
// XUẤT ẢNH SƠ ĐỒ CÁN BỘ ĐOÀN & HỘI (.PNG / .JPG) BẰNG CANVAS
// ==========================================================================
function loadCanvasImageSafe(src, fallbackSrc = '') {
  return new Promise((resolve) => {
    if (!src) {
      resolve(null);
      return;
    }
    const tryLoad = (url, allowFallback) => {
      const img = new Image();
      if (/^https?:\/\//i.test(url) && !url.startsWith(window.location.origin)) {
        img.crossOrigin = 'anonymous';
      }
      img.onload = () => resolve(img);
      img.onerror = () => {
        if (allowFallback && fallbackSrc && fallbackSrc !== url) {
          tryLoad(fallbackSrc, false);
        } else {
          resolve(null);
        }
      };
      img.src = url;
    };
    tryLoad(src, true);
  });
}

function drawRoundedRectPath(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function drawImageCoverCircle(ctx, img, cx, cy, radius) {
  const natW = img.naturalWidth || img.width;
  const natH = img.naturalHeight || img.height;
  if (!natW || !natH) return;
  const size = radius * 2;
  const scale = Math.max(size / natW, size / natH);
  const drawW = natW * scale;
  const drawH = natH * scale;

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.closePath();
  ctx.clip();
  ctx.drawImage(img, cx - drawW / 2, cy - drawH / 2, drawW, drawH);
  ctx.restore();
}

function wrapCanvasTextLines(ctx, text, maxWidth) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [''];
  const lines = [];
  let current = words[0];
  for (let i = 1; i < words.length; i++) {
    const test = `${current} ${words[i]}`;
    if (ctx.measureText(test).width <= maxWidth) {
      current = test;
    } else {
      lines.push(current);
      current = words[i];
    }
  }
  lines.push(current);
  return lines;
}

async function renderCadresBoardToCanvas(orgType, skipRelativeAssets = false, options = {}) {
  const isHoi = orgType === 'hoi';
  const includeMembers = Boolean(options.includeMembers);
  const hidePhone = Boolean(options.hidePhone);
  const { tier1, tier2, tier3, tier4, title: boardTitle } = getOrgChartStructure(orgType, includeMembers);
  const term = readCadreTermInfo();

  const fallbackLogo = isHoi ? 'assets/images/HoiLHTN.png' : 'assets/images/Huy_Hieu_Doan.png';
  const primaryLogo = isHoi ? 'assets/images/HoiLHTN.png' : 'assets/images/Huy_Hiệu_Đoàn.png';
  const fallbackAvatar = isHoi ? 'assets/images/HoiVien.png' : 'assets/images/DoanVien.png';

  const logoImg = skipRelativeAssets ? null : await loadCanvasImageSafe(primaryLogo, fallbackLogo);

  const allCards = [...tier1, ...tier2, ...tier3, ...tier4];
  const avatarImgMap = new Map();
  await Promise.all(allCards.map(async (m) => {
    const resolved = resolveKp9AssetPath(m.avatar || fallbackAvatar, fallbackAvatar);
    if (skipRelativeAssets && !resolved.startsWith('blob:') && !resolved.startsWith('data:')) {
      avatarImgMap.set(m.id, null);
      return;
    }
    const img = await loadCanvasImageSafe(resolved, skipRelativeAssets ? '' : fallbackAvatar);
    avatarImgMap.set(m.id, img);
  }));

  const canvasW = 1200;
  const cardW = 204;
  const cardH = hidePhone ? 196 : 216;
  const cardGap = 20;
  const rowGap = 20;
  const maxCardsPerRow = 5;
  const connV = 24;
  const headerTopPad = 38;
  const logoSize = isHoi ? 84 : 76;
  const headerBottomGap = 28;

  const hasSubtitle = !isHoi;
  const headerBlockH = logoSize + 10 + 24 + 26 + 34 + (hasSubtitle ? 38 : 6);

  const tier3Rows = tier3.length > 0 ? Math.ceil(tier3.length / maxCardsPerRow) : 0;
  const tier4Rows = tier4.length > 0 ? Math.ceil(tier4.length / maxCardsPerRow) : 0;

  let chartH = 0;
  if (tier1.length > 0) {
    chartH += cardH;
  } else if (tier2.length === 0 && tier3.length === 0 && tier4.length === 0) {
    chartH += 70;
  }
  if (tier2.length > 0) {
    chartH += (tier1.length > 0 ? connV : 0) + cardH;
  }
  if (tier3.length > 0) {
    chartH += ((tier1.length > 0 || tier2.length > 0) ? connV : 0) + (tier3.length > 1 ? 16 : 0) + tier3Rows * cardH + Math.max(0, tier3Rows - 1) * rowGap;
  }
  if (tier4.length > 0) {
    chartH += ((tier1.length > 0 || tier2.length > 0 || tier3.length > 0) ? connV : 0) + (tier4.length > 1 ? 16 : 0) + tier4Rows * cardH + Math.max(0, tier4Rows - 1) * rowGap;
  }

  const canvasH = Math.max(520, headerTopPad + headerBlockH + headerBottomGap + chartH + 46);
  const dpr = 2;
  const canvas = document.createElement('canvas');
  canvas.width = canvasW * dpr;
  canvas.height = canvasH * dpr;
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr, dpr);

  // 1. Nền gradient chuẩn nhận diện Đoàn / Hội
  const bgGrad = ctx.createLinearGradient(0, 0, canvasW * 0.85, canvasH);
  if (isHoi) {
    bgGrad.addColorStop(0, '#d7f0ff');
    bgGrad.addColorStop(0.48, '#a5dcff');
    bgGrad.addColorStop(1, '#6ec2ff');
  } else {
    bgGrad.addColorStop(0, '#00356b');
    bgGrad.addColorStop(0.52, '#004e98');
    bgGrad.addColorStop(1, '#0066b3');
  }
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, canvasW, canvasH);

  // Ánh sáng radial nhẹ
  const glow1 = ctx.createRadialGradient(canvasW * 0.18, canvasH * 0.12, 10, canvasW * 0.18, canvasH * 0.12, canvasW * 0.45);
  glow1.addColorStop(0, isHoi ? 'rgba(255,255,255,0.48)' : 'rgba(56,189,248,0.22)');
  glow1.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, canvasW, canvasH);

  const glow2 = ctx.createRadialGradient(canvasW * 0.84, canvasH * 0.88, 10, canvasW * 0.84, canvasH * 0.88, canvasW * 0.42);
  glow2.addColorStop(0, isHoi ? 'rgba(14,165,233,0.24)' : 'rgba(250,204,21,0.12)');
  glow2.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, canvasW, canvasH);

  // 2. Watermark chính giữa
  if (logoImg) {
    ctx.save();
    ctx.globalAlpha = isHoi ? 0.12 : 0.10;
    const wmSize = 350;
    ctx.drawImage(logoImg, (canvasW - wmSize) / 2, canvasH * 0.56 - wmSize / 2, wmSize, wmSize);
    ctx.restore();
  }

  // 3. Header
  let cursorY = headerTopPad;
  if (logoImg) {
    ctx.drawImage(logoImg, (canvasW - logoSize) / 2, cursorY, logoSize, logoSize);
  }
  cursorY += logoSize + 18;

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.font = '800 16px "Be Vietnam Pro", "Segoe UI", Arial, sans-serif';
  ctx.fillStyle = isHoi ? '#0c4a6e' : '#e0f2fe';
  ctx.fillText(isHoi ? 'ỦY BAN HỘI LHTN VIỆT NAM PHƯỜNG PHÚ THỌ' : 'ĐOÀN TNCS HỒ CHÍ MINH PHƯỜNG PHÚ THỌ', canvasW / 2, cursorY);
  cursorY += 24;

  ctx.font = '800 18px "Be Vietnam Pro", "Segoe UI", Arial, sans-serif';
  ctx.fillStyle = isHoi ? '#082f49' : '#ffffff';
  ctx.fillText(isHoi ? 'CHI HỘI KHU PHỐ 9' : 'CHI ĐOÀN KHU PHỐ 9', canvasW / 2, cursorY);
  cursorY += 30;

  ctx.font = '800 24px "Be Vietnam Pro", "Segoe UI", Arial, sans-serif';
  ctx.fillStyle = isHoi ? '#003b73' : '#ffffff';
  ctx.fillText(String(boardTitle || '').toUpperCase(), canvasW / 2, cursorY);
  cursorY += 28;

  if (hasSubtitle) {
    const subText = `Khóa ${term.termNumber}, nhiệm kỳ ${term.termPeriod}`;
    ctx.font = '700 15px "Be Vietnam Pro", "Segoe UI", Arial, sans-serif';
    const subW = ctx.measureText(subText).width + 34;
    const pillX = (canvasW - subW) / 2;
    const pillY = cursorY - 6;
    drawRoundedRectPath(ctx, pillX, pillY, subW, 30, 15);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = '#fef08a';
    ctx.fillText(subText, canvasW / 2, pillY + 15);
    cursorY += 36;
  } else {
    cursorY += 8;
  }

  cursorY += headerBottomGap - 10;

  // Helper vẽ 1 thẻ cán bộ
  const drawPersonCard = (m, x, y) => {
    drawRoundedRectPath(ctx, x, y, cardW, cardH, 14);
    ctx.fillStyle = isHoi ? 'rgba(255, 255, 255, 0.84)' : 'rgba(255, 255, 255, 0.10)';
    ctx.fill();
    ctx.strokeStyle = isHoi ? 'rgba(255, 255, 255, 0.98)' : 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    const avCx = x + cardW / 2;
    const avCy = y + 62;
    const avR = 46;

    ctx.beginPath();
    ctx.arc(avCx, avCy, avR + 2, 0, Math.PI * 2);
    ctx.fillStyle = isHoi ? '#e0f2fe' : '#bae6fd';
    ctx.fill();

    const avImg = avatarImgMap.get(m.id);
    if (avImg) {
      drawImageCoverCircle(ctx, avImg, avCx, avCy, avR);
    }

    ctx.beginPath();
    ctx.arc(avCx, avCy, avR, 0, Math.PI * 2);
    ctx.strokeStyle = isHoi ? '#0284c7' : 'rgba(255, 255, 255, 0.92)';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.font = '800 14px "Be Vietnam Pro", "Segoe UI", Arial, sans-serif';
    ctx.fillStyle = isHoi ? '#082f49' : '#ffffff';
    const nameLines = wrapCanvasTextLines(ctx, String(m.name || '').toUpperCase(), cardW - 22).slice(0, 2);
    let textY = y + 128;
    nameLines.forEach(line => {
      ctx.fillText(line, avCx, textY);
      textY += 18;
    });

    const roleLabel = (isHoi ? getHoiCadreDisplayRoleText(m.role) : getCadreDisplayRoleText(m.role)).toUpperCase();
    ctx.font = '700 12px "Be Vietnam Pro", "Segoe UI", Arial, sans-serif';
    ctx.fillStyle = isHoi ? '#0369a1' : '#bae6fd';
    ctx.fillText(roleLabel, avCx, textY + 4);

    if (!hidePhone) {
      ctx.font = '700 13px "Be Vietnam Pro", "Segoe UI", Arial, sans-serif';
      ctx.fillStyle = isHoi ? '#b45309' : '#fef08a';
      ctx.fillText(m.phone || 'Chưa có SĐT', avCx, textY + 24);
    }
  };

  const lineColor = isHoi ? 'rgba(8, 47, 73, 0.36)' : 'rgba(255, 255, 255, 0.45)';

  const drawVerticalConnector = () => {
    ctx.strokeStyle = lineColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(canvasW / 2, cursorY + 2);
    ctx.lineTo(canvasW / 2, cursorY + connV - 2);
    ctx.stroke();
    cursorY += connV;
  };

  const drawTierRowGroup = (list) => {
    const firstRowCount = Math.min(list.length, maxCardsPerRow);
    const firstRowW = firstRowCount * cardW + (firstRowCount - 1) * cardGap;
    const firstStartX = (canvasW - firstRowW) / 2;

    if (list.length > 1) {
      const firstCx = firstStartX + cardW / 2;
      const lastCx = firstStartX + firstRowW - cardW / 2;
      ctx.strokeStyle = lineColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(firstCx, cursorY);
      ctx.lineTo(lastCx, cursorY);
      ctx.stroke();
      cursorY += 14;
    }

    for (let i = 0; i < list.length; i += maxCardsPerRow) {
      const chunk = list.slice(i, i + maxCardsPerRow);
      const totalRowW = chunk.length * cardW + (chunk.length - 1) * cardGap;
      const startX = (canvasW - totalRowW) / 2;
      chunk.forEach((u, idx) => {
        drawPersonCard(u, startX + idx * (cardW + cardGap), cursorY);
      });
      cursorY += cardH + (i + maxCardsPerRow < list.length ? rowGap : 0);
    }
  };

  // Tier 1
  if (tier1.length > 0) {
    drawPersonCard(tier1[0], (canvasW - cardW) / 2, cursorY);
    cursorY += cardH;
  } else if (tier2.length === 0 && tier3.length === 0 && tier4.length === 0) {
    ctx.font = '700 14px "Be Vietnam Pro", "Segoe UI", Arial, sans-serif';
    ctx.fillStyle = isHoi ? '#0c4a6e' : '#e0f2fe';
    ctx.fillText(isHoi ? 'Chưa có Chi Hội trưởng trong danh sách Hội viên.' : 'Chưa có Bí thư trong danh sách Đoàn viên.', canvasW / 2, cursorY + 32);
    cursorY += 70;
  }

  // Tier 2
  if (tier2.length > 0) {
    if (tier1.length > 0) drawVerticalConnector();
    drawPersonCard(tier2[0], (canvasW - cardW) / 2, cursorY);
    cursorY += cardH;
  }

  // Tier 3
  if (tier3.length > 0) {
    if (tier1.length > 0 || tier2.length > 0) drawVerticalConnector();
    drawTierRowGroup(tier3);
  }

  // Tier 4 (Đoàn viên / Hội viên)
  if (tier4.length > 0) {
    if (tier1.length > 0 || tier2.length > 0 || tier3.length > 0) drawVerticalConnector();
    drawTierRowGroup(tier4);
  }

  return canvas;
}

const CADRES_FALLBACK_EXPORT_CSS = `
:root {
  --doan-primary: #00529b;
  --shadow-lg: 0 12px 32px rgba(15, 23, 42, 0.12);
  --radius-lg: 14px;
  --radius-xl: 20px;
}
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
img { display: block; max-width: 100%; height: auto; }
.cadres-blue-board {
  position: relative;
  overflow: hidden;
  border-radius: 20px;
  padding: 30px 24px 36px;
  background:
    radial-gradient(circle at 18% 12%, rgba(56, 189, 248, 0.22) 0%, transparent 45%),
    radial-gradient(circle at 84% 88%, rgba(250, 204, 21, 0.12) 0%, transparent 42%),
    linear-gradient(155deg, #00356b 0%, #004e98 52%, #0066b3 100%);
  color: #ffffff;
  font-family: 'Be Vietnam Pro', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
}
.cadres-watermark {
  position: absolute;
  left: 50%;
  top: 56%;
  transform: translate(-50%, -50%);
  width: 340px;
  height: 340px;
  object-fit: contain;
  opacity: 0.1;
  pointer-events: none;
  user-select: none;
}
.cadres-board-header {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 5px;
  margin-bottom: 26px;
}
.cadres-header-logo {
  width: 74px;
  height: 74px;
  object-fit: contain;
  display: block;
  margin-bottom: 4px;
  filter: drop-shadow(0 4px 12px rgba(0, 0, 0, 0.32));
}
.cadres-board-unit-line {
  font-size: 15px;
  font-weight: 800;
  letter-spacing: 0.8px;
  color: #e0f2fe;
  text-transform: uppercase;
  line-height: 1.3;
}
.cadres-board-kp-line {
  font-size: 17px;
  font-weight: 800;
  letter-spacing: 0.8px;
  color: #ffffff;
  text-transform: uppercase;
  line-height: 1.3;
}
.cadres-board-title {
  font-size: 22px;
  font-weight: 800;
  letter-spacing: 0.5px;
  color: #ffffff;
  text-transform: uppercase;
  margin-top: 2px;
  text-shadow: 0 2px 10px rgba(0, 0, 0, 0.24);
}
.cadres-board-subtitle {
  font-size: 14.5px;
  font-weight: 700;
  color: #fef08a;
  background: rgba(255, 255, 255, 0.12);
  border: 1px solid rgba(255, 255, 255, 0.22);
  padding: 4px 16px;
  border-radius: 999px;
}
.cadres-org-chart {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.cadres-tier-single {
  display: flex;
  justify-content: center;
  width: 100%;
}
.cadres-connector-v {
  width: 2px;
  height: 22px;
  background: rgba(255, 255, 255, 0.45);
  margin: 4px auto;
}
.cadres-tier-row-wrap {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.cadres-connector-hbar {
  width: min(760px, 78%);
  height: 2px;
  background: rgba(255, 255, 255, 0.42);
  margin-bottom: 14px;
}
.cadres-tier-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 22px 26px;
  width: 100%;
}
.cadre-person-card {
  position: relative;
  width: 195px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 12px 10px 14px;
  border-radius: 14px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.18);
  backdrop-filter: blur(4px);
}
.cadre-avatar-circle {
  width: 96px;
  height: 96px;
  border-radius: 50%;
  background: #bae6fd;
  border: 3px solid rgba(255, 255, 255, 0.92);
  overflow: hidden;
  box-shadow: 0 6px 18px rgba(0, 0, 0, 0.28);
  margin-bottom: 10px;
  flex-shrink: 0;
}
.cadre-avatar-circle img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}
.cadre-person-name {
  font-size: 14px;
  font-weight: 800;
  color: #ffffff;
  text-transform: uppercase;
  line-height: 1.3;
  word-break: break-word;
}
.cadre-person-role {
  font-size: 12px;
  font-weight: 700;
  color: #bae6fd;
  text-transform: uppercase;
  margin-top: 3px;
  line-height: 1.3;
}
.cadre-person-phone {
  font-size: 12.5px;
  font-weight: 700;
  color: #fef08a;
  margin-top: 4px;
}
.cadres-hoi-board {
  background:
    radial-gradient(circle at 18% 12%, rgba(255, 255, 255, 0.48) 0%, transparent 45%),
    radial-gradient(circle at 84% 88%, rgba(14, 165, 233, 0.24) 0%, transparent 42%),
    linear-gradient(155deg, #d7f0ff 0%, #a5dcff 48%, #6ec2ff 100%);
  color: #082f49;
}
.cadres-hoi-board .cadres-watermark { opacity: 0.12; object-fit: contain; }
.cadres-hoi-board .cadres-header-logo {
  width: 84px;
  height: 84px;
  object-fit: contain;
  border-radius: 0;
  overflow: visible;
  background: transparent;
  padding: 0;
  filter: drop-shadow(0 4px 10px rgba(8, 47, 73, 0.18));
}
.cadres-hoi-board .cadres-board-unit-line { color: #0c4a6e; }
.cadres-hoi-board .cadres-board-kp-line { color: #082f49; }
.cadres-hoi-board .cadres-board-title {
  color: #003b73;
  text-shadow: 0 1px 0 rgba(255, 255, 255, 0.65);
}
.cadres-hoi-board .cadres-connector-v,
.cadres-hoi-board .cadres-connector-hbar { background: rgba(8, 47, 73, 0.36); }
.cadres-hoi-board .cadre-person-card {
  background: rgba(255, 255, 255, 0.78);
  border: 1px solid rgba(255, 255, 255, 0.96);
  box-shadow: 0 6px 18px rgba(8, 47, 73, 0.1);
}
.cadres-hoi-board .cadre-avatar-circle {
  background: #e0f2fe;
  border: 3px solid #0284c7;
  box-shadow: 0 6px 16px rgba(2, 132, 199, 0.22);
}
.cadres-hoi-board .cadre-person-name { color: #082f49; }
.cadres-hoi-board .cadre-person-role { color: #0369a1; }
.cadres-hoi-board .cadre-person-phone { color: #b45309; }
`;

function collectInlineDocumentCssText() {
  let cssText = '';
  for (const sheet of Array.from(document.styleSheets || [])) {
    try {
      const rules = sheet.cssRules || sheet.rules;
      if (!rules) continue;
      for (const rule of Array.from(rules)) {
        const text = rule.cssText || '';
        if (/^@import\b/i.test(text.trim())) continue;
        cssText += text + '\n';
      }
    } catch (e) {
      // Bỏ qua stylesheet bị chặn đọc cssRules (ví dụ trên file://)
    }
  }
  return cssText.trim() ? cssText : CADRES_FALLBACK_EXPORT_CSS;
}

function resolveFallbackAssetDataUrl(src) {
  const map = window.CADRES_FALLBACK_ASSET_DATA_URLS;
  if (!map || !src) return '';
  let decoded = String(src);
  try { decoded = decodeURIComponent(decoded); } catch (e) {}
  if (/Huy_Hi[eệ]u_[DĐ]o[aà]n\.png$/i.test(decoded)) return map['Huy_Hieu_Doan.png'] || '';
  if (/HoiLHTN\.png$/i.test(decoded)) return map['HoiLHTN.png'] || '';
  if (/DoanVien\.png$/i.test(decoded)) return map['DoanVien.png'] || '';
  if (/HoiVien\.png$/i.test(decoded)) return map['HoiVien.png'] || '';
  return '';
}

async function imageElementToDataUrl(imgEl) {
  if (!imgEl) return '';
  const src = (imgEl.currentSrc || imgEl.getAttribute('src') || '').trim();
  if (!src) return '';
  if (src.startsWith('data:')) return src;

  const tryCanvasConvert = (loadedImg) => {
    try {
      const w = loadedImg.naturalWidth || loadedImg.width;
      const h = loadedImg.naturalHeight || loadedImg.height;
      if (!w || !h) return '';
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      c.getContext('2d').drawImage(loadedImg, 0, 0, w, h);
      return c.toDataURL('image/png');
    } catch (err) {
      return '';
    }
  };

  if (imgEl.complete && imgEl.naturalWidth > 0) {
    const direct = tryCanvasConvert(imgEl);
    if (direct) return direct;
  }

  // Fallback nếu ảnh là blob: từ IndexedDB nhưng toDataURL không đọc được
  if (src.startsWith('blob:')) {
    for (const [ref, cachedUrl] of avatarObjectUrlCache.entries()) {
      if (cachedUrl === src) {
        const rec = await getAvatarRecordFromDb(ref);
        if (rec && rec.blob) {
          try { return await blobToDataUrl(rec.blob); } catch (e) {}
        }
      }
    }
  }

  // Fallback nếu mở qua file:// bị chặn SecurityError trên ảnh tài nguyên cục bộ
  const fallbackAsset = resolveFallbackAssetDataUrl(src) || resolveFallbackAssetDataUrl(imgEl.getAttribute('src') || '');
  if (fallbackAsset) return fallbackAsset;

  return await new Promise((resolve) => {
    const tmp = new Image();
    if (/^https?:\/\//i.test(src) && !src.startsWith(window.location.origin)) {
      tmp.crossOrigin = 'anonymous';
    }
    tmp.onload = () => resolve(tryCanvasConvert(tmp));
    tmp.onerror = () => resolve('');
    tmp.src = src;
  });
}

async function captureCadresBoardDomToCanvas(boardEl) {
  if (!boardEl) return null;
  if (document.fonts && document.fonts.ready) {
    try { await document.fonts.ready; } catch (e) {}
  }

  const rect = boardEl.getBoundingClientRect();
  const width = Math.max(1, Math.ceil(rect.width));
  const height = Math.max(1, Math.ceil(rect.height));

  const origImgs = Array.from(boardEl.querySelectorAll('img'));
  const dataUrls = await Promise.all(origImgs.map(imageElementToDataUrl));

  const clone = boardEl.cloneNode(true);
  clone.querySelectorAll('.cadres-board-export-actions, .cadre-person-actions').forEach(el => el.remove());

  const clonedImgs = Array.from(clone.querySelectorAll('img'));
  clonedImgs.forEach((cImg, idx) => {
    cImg.removeAttribute('onerror');
    if (dataUrls[idx]) {
      cImg.setAttribute('src', dataUrls[idx]);
    }
  });

  clone.style.width = `${width}px`;
  clone.style.minHeight = `${height}px`;
  clone.style.margin = '0';
  clone.style.borderRadius = '0';
  clone.style.border = 'none';
  clone.style.boxShadow = 'none';
  clone.style.boxSizing = 'border-box';

  const wrapper = document.createElement('div');
  wrapper.setAttribute('xmlns', 'http://www.w3.org/1999/xhtml');
  wrapper.style.width = `${width}px`;
  wrapper.style.height = `${height}px`;
  wrapper.style.margin = '0';
  wrapper.style.padding = '0';
  wrapper.style.overflow = 'hidden';
  wrapper.style.fontFamily = "'Be Vietnam Pro', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";

  const styleEl = document.createElement('style');
  styleEl.textContent = collectInlineDocumentCssText();
  wrapper.appendChild(styleEl);
  wrapper.appendChild(clone);

  const serializedWrapper = new XMLSerializer().serializeToString(wrapper);
  const svgMarkup = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><foreignObject x="0" y="0" width="100%" height="100%">${serializedWrapper}</foreignObject></svg>`;
  const svgDataUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgMarkup)}`;

  const svgImg = await new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Không thể dựng SVG từ giao diện sơ đồ'));
    img.src = svgDataUrl;
  });

  const dpr = 2;
  const outCanvas = document.createElement('canvas');
  outCanvas.width = width * dpr;
  outCanvas.height = height * dpr;
  const ctx = outCanvas.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, outCanvas.width, outCanvas.height);
  ctx.scale(dpr, dpr);
  ctx.drawImage(svgImg, 0, 0, width, height);
  return outCanvas;
}

async function exportCadresBoardImage(orgType = 'doan', format = 'jpg', btnEl = null) {
  const isHoi = orgType === 'hoi';
  const fmt = 'jpg';
  const mime = 'image/jpeg';
  const dateStamp = new Date().toISOString().slice(0, 10);

  const boardEl = btnEl?.closest('.cadres-blue-board')
    || document.querySelector(isHoi ? '.cadres-hoi-board' : '.cadres-blue-board:not(.cadres-hoi-board)');

  const includeMembers = boardEl?.dataset?.includeMembers === '1';
  const hidePhone = boardEl?.dataset?.hidePhone === '1';
  const filePrefix = includeMembers
    ? (isHoi ? 'So_Do_Chi_Hoi_KP9' : 'So_Do_Chi_Doan_KP9')
    : (isHoi ? 'So_Do_Can_Bo_Hoi_KP9' : 'So_Do_Can_Bo_Doan_KP9');
  const filename = `${filePrefix}_${dateStamp}.${fmt}`;

  const originalLabel = btnEl ? btnEl.textContent : '';
  if (btnEl) {
    btnEl.disabled = true;
    btnEl.textContent = '⏳ Đang xuất...';
  }

  try {
    let canvas = null;
    try {
      canvas = await captureCadresBoardDomToCanvas(boardEl);
    } catch (domErr) {
      console.warn('Chuyển sang trình dựng Canvas dự phòng:', domErr);
      canvas = null;
    }

    let blob = null;
    if (canvas) {
      try {
        blob = await new Promise((resolve) => canvas.toBlob(resolve, mime, fmt === 'jpg' ? 0.95 : undefined));
      } catch (taintErr) {
        blob = null;
      }
    }

    if (!blob) {
      let fallbackCanvas = await renderCadresBoardToCanvas(orgType, false, { includeMembers, hidePhone });
      try {
        blob = await new Promise((resolve) => fallbackCanvas.toBlob(resolve, mime, fmt === 'jpg' ? 0.95 : undefined));
      } catch (secErr) {
        fallbackCanvas = await renderCadresBoardToCanvas(orgType, true, { includeMembers, hidePhone });
        blob = await new Promise((resolve) => fallbackCanvas.toBlob(resolve, mime, fmt === 'jpg' ? 0.95 : undefined));
      }
    }

    if (!blob) {
      showToast('Không thể tạo ảnh sơ đồ cán bộ!', 'danger');
      return;
    }

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    appendSecurityAuditLog('EXPORT_CADRES_JPG', `Xuất ảnh sơ đồ ${isHoi ? 'Chi hội' : 'Chi đoàn'} (${hidePhone ? 'ẩn SĐT' : 'hiện SĐT'}): ${filename}`);
    showToast(`Đã tải xuống sơ đồ dạng .${fmt.toUpperCase()}: ${filename}`, 'success');
  } catch (err) {
    console.warn('Lỗi xuất ảnh sơ đồ cán bộ:', err);
    showToast('Có lỗi khi xuất ảnh sơ đồ cán bộ!', 'danger');
  } finally {
    if (btnEl) {
      btnEl.disabled = false;
      btnEl.textContent = originalLabel;
    }
  }
}

// ==========================================================================
// SAO LƯU & KHÔI PHỤC TOÀN BỘ DỮ LIỆU (XUẤT / NHẬP FILE JSON)
// ==========================================================================
let pendingBackupPayload = null;
let pendingBackupFileName = '';

function readAllFromIndexedDbStore(db, storeName) {
  return new Promise((resolve) => {
    if (!db || !db.objectStoreNames.contains(storeName)) {
      resolve([]);
      return;
    }
    try {
      const tx = db.transaction(storeName, 'readonly');
      const store = tx.objectStore(storeName);
      const rows = [];
      const req = store.openCursor();
      req.onsuccess = (e) => {
        const cursor = e.target.result;
        if (!cursor) {
          resolve(rows);
          return;
        }
        rows.push({ key: cursor.key, value: cursor.value });
        cursor.continue();
      };
      req.onerror = () => resolve(rows);
    } catch (err) {
      resolve([]);
    }
  });
}

function clearIndexedDbStore(db, storeName) {
  return new Promise((resolve) => {
    if (!db || !db.objectStoreNames.contains(storeName)) {
      resolve(false);
      return;
    }
    try {
      const tx = db.transaction(storeName, 'readwrite');
      tx.objectStore(storeName).clear();
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch (err) {
      resolve(false);
    }
  });
}

function putIndexedDbRecord(db, storeName, value, outOfLineKey) {
  return new Promise((resolve) => {
    if (!db || !db.objectStoreNames.contains(storeName)) {
      resolve(false);
      return;
    }
    try {
      const tx = db.transaction(storeName, 'readwrite');
      const store = tx.objectStore(storeName);
      if (store.keyPath) {
        store.put(value);
      } else {
        store.put(value, outOfLineKey);
      }
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch (err) {
      resolve(false);
    }
  });
}

function estimateLocalStorageBytesUsed() {
  let totalChars = 0;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i) || '';
      const v = localStorage.getItem(k) || '';
      totalChars += k.length + v.length;
    }
  } catch (e) {}
  return totalChars * 2;
}

async function gatherBackupSummaryStats() {
  const docsCount = readWardDocsMetaList().length;
  const eventsCount = readCalendarEventsList().length;

  let avatarCount = 0;
  let avatarBytes = 0;
  let audioCount = 0;
  let docFilesCount = 0;
  let calMediaCount = 0;

  try {
    const avDb = await openAvatarIndexedDb();
    const avRows = await readAllFromIndexedDbStore(avDb, AVATAR_STORE_NAME);
    avatarCount = avRows.length;
    avatarBytes = avRows.reduce((sum, r) => sum + (Number(r.value?.size) || 0), 0);
  } catch (e) {}

  try {
    const auDb = await openAudioIndexedDbByName(AUDIO_DB_NAME);
    const auRows = await readAllFromIndexedDbStore(auDb, AUDIO_STORE_NAME);
    audioCount = auRows.length;
  } catch (e) {}

  try {
    const docDb = await openWardDocsFileDb();
    const docRows = await readAllFromIndexedDbStore(docDb, WARD_DOCS_STORE_NAME);
    docFilesCount = docRows.length;
  } catch (e) {}

  try {
    const calDb = await openCalendarMediaDb();
    const imgRows = await readAllFromIndexedDbStore(calDb, CALENDAR_IMAGES_STORE_NAME);
    const vidRows = await readAllFromIndexedDbStore(calDb, CALENDAR_TRAILERS_STORE_NAME);
    calMediaCount = imgRows.length + vidRows.length;
  } catch (e) {}

  return {
    doanCount: doanMembers.length,
    hoiCount: hoiMembers.length,
    songsCount: songsList.length,
    docsCount,
    eventsCount,
    avatarCount,
    avatarBytes,
    audioCount,
    docFilesCount,
    calMediaCount,
    localStorageBytes: estimateLocalStorageBytesUsed()
  };
}

function ensureBackupRestoreModal() {
  if (document.getElementById('backup-restore-modal')) return;

  const modalWrap = document.createElement('div');
  modalWrap.id = 'backup-restore-modal';
  modalWrap.className = 'modal-backdrop';
  modalWrap.setAttribute('role', 'dialog');
  modalWrap.setAttribute('aria-modal', 'true');
  modalWrap.innerHTML = `
    <div class="modal-dialog modal-lg">
      <div class="modal-header doan-modal-header">
        <h3>💾 Sao Lưu &amp; Khôi Phục Toàn Bộ Dữ Liệu (JSON)</h3>
        <button type="button" class="modal-close-btn" onclick="closeBackupRestoreModal()" aria-label="Đóng">✕</button>
      </div>

      <div class="modal-body">
        <div class="sec-unit-banner">
          <div class="sec-unit-banner-top">
            <div>
              <span class="sec-unit-badge">An toàn dữ liệu</span>
              <strong class="sec-unit-title">${escapeHtml(KP9_CONFIG.scopeLabel)}</strong>
            </div>
            <div class="sec-current-cred-pill">
              <span>localStorage đang dùng: <code id="backup-ls-usage">0 KB</code></span>
            </div>
          </div>

          <div class="backup-stats-grid" id="backup-stats-grid">
            <div class="backup-stat-item"><span>Đoàn viên</span><strong>0</strong></div>
            <div class="backup-stat-item"><span>Hội viên</span><strong>0</strong></div>
            <div class="backup-stat-item"><span>Bài hát &amp; MP3</span><strong>0</strong></div>
            <div class="backup-stat-item"><span>Công văn &amp; Tệp</span><strong>0</strong></div>
            <div class="backup-stat-item"><span>Lịch &amp; Media</span><strong>0</strong></div>
            <div class="backup-stat-item"><span>Ảnh chân dung (IDB)</span><strong>0</strong></div>
          </div>
        </div>

        <div class="sec-cards-grid">
          <div class="sec-card">
            <div class="sec-card-head">
              <span class="sec-card-icon">📥</span>
              <div>
                <h4>Xuất File Sao Lưu (Export JSON)</h4>
                <p>Tải toàn bộ dữ liệu về máy để lưu trữ hoặc chuyển sang máy khác</p>
              </div>
            </div>

            <label class="backup-option-check">
              <input type="checkbox" id="backup-include-media" checked />
              <span>Bao gồm toàn bộ tệp trong IndexedDB (Ảnh chân dung đã nén, file MP3 bài hát, tệp công văn, ảnh &amp; video sự kiện).</span>
            </label>

            <div class="sec-match-hint">
              ℹ️ File <code>.json</code> chứa đầy đủ Đoàn viên, Hội viên, Cán bộ, Nhiệm kỳ, Kho bài hát, Công văn, Lịch hoạt động và Tài khoản quản trị.
            </div>

            <button type="button" id="btn-export-full-json" class="btn btn-primary sec-submit-btn" onclick="exportFullBackupJson()">📥 Tải Xuống File Sao Lưu (.json)</button>
          </div>

          <div class="sec-card">
            <div class="sec-card-head">
              <span class="sec-card-icon">📤</span>
              <div>
                <h4>Khôi Phục Từ File JSON (Import)</h4>
                <p>Nạp lại dữ liệu đã sao lưu khi đổi máy hoặc xóa bộ nhớ trình duyệt</p>
              </div>
            </div>

            <div class="form-group" style="margin-bottom:0;">
              <label class="form-label" for="backup-import-file">Chọn file sao lưu <code>.json</code></label>
              <input type="file" id="backup-import-file" class="form-control" style="padding:6px; font-size:12.5px;" accept=".json,application/json" onchange="handleBackupFileSelect(this)" />
            </div>

            <div id="backup-import-preview" class="backup-preview-box">
              Chưa chọn file sao lưu. Hãy chọn file <code>Sao_Luu_Doan_Hoi_KP9_*.json</code> để xem trước thông tin trước khi khôi phục.
            </div>

            <div class="backup-warning-note">
              ⚠️ Lưu ý: Khôi phục bản sao lưu toàn hệ thống sẽ ghi đè dữ liệu hiện tại trên trình duyệt này (thông tin đăng nhập quản trị được giữ nguyên để đảm bảo an toàn).
            </div>

            <button type="button" id="btn-confirm-import-json" class="btn btn-hoi sec-submit-btn" onclick="confirmImportBackupJson()" disabled>📤 Xác Nhận Khôi Phục Dữ Liệu</button>
          </div>
        </div>
      </div>

      <div class="modal-footer" style="justify-content: flex-end;">
        <button type="button" class="btn btn-outline" onclick="closeBackupRestoreModal()">Đóng</button>
      </div>
    </div>
  `;

  modalWrap.addEventListener('click', (e) => {
    if (e.target === modalWrap) closeBackupRestoreModal();
  });

  document.body.appendChild(modalWrap);
}

async function refreshBackupStatsDisplay() {
  const stats = await gatherBackupSummaryStats();
  const lsEl = document.getElementById('backup-ls-usage');
  if (lsEl) lsEl.textContent = formatDocFileSize(stats.localStorageBytes);

  const gridEl = document.getElementById('backup-stats-grid');
  if (gridEl) {
    gridEl.innerHTML = `
      <div class="backup-stat-item"><span>Đoàn viên</span><strong>${stats.doanCount} hồ sơ</strong></div>
      <div class="backup-stat-item"><span>Hội viên</span><strong>${stats.hoiCount} hồ sơ</strong></div>
      <div class="backup-stat-item"><span>Bài hát &amp; MP3</span><strong>${stats.songsCount} bài (${stats.audioCount} MP3)</strong></div>
      <div class="backup-stat-item"><span>Công văn &amp; Tệp</span><strong>${stats.docsCount} VB (${stats.docFilesCount} tệp)</strong></div>
      <div class="backup-stat-item"><span>Lịch &amp; Media</span><strong>${stats.eventsCount} SK (${stats.calMediaCount} tệp)</strong></div>
      <div class="backup-stat-item"><span>Ảnh chân dung (IDB)</span><strong>${stats.avatarCount} ảnh (${formatDocFileSize(stats.avatarBytes)})</strong></div>
    `;
  }
}

async function openBackupRestoreModal() {
  ensureBackupRestoreModal();
  pendingBackupPayload = null;
  pendingBackupFileName = '';
  const fileEl = document.getElementById('backup-import-file');
  if (fileEl) fileEl.value = '';
  const previewEl = document.getElementById('backup-import-preview');
  if (previewEl) {
    previewEl.className = 'backup-preview-box';
    previewEl.innerHTML = 'Chưa chọn file sao lưu. Hãy chọn file <code>Sao_Luu_Doan_Hoi_KP9_*.json</code> để xem trước thông tin trước khi khôi phục.';
  }
  const restoredFileName = pendingBackupFileName || 'backup.json';
  const importBtn = document.getElementById('btn-confirm-import-json');
  if (importBtn) importBtn.disabled = true;

  document.getElementById('backup-restore-modal')?.classList.add('open');
  await refreshBackupStatsDisplay();
}

function closeBackupRestoreModal() {
  pendingBackupPayload = null;
  pendingBackupFileName = '';
  document.getElementById('backup-restore-modal')?.classList.remove('open');
}

async function exportFullBackupJson() {
  const btn = document.getElementById('btn-export-full-json');
  const includeMedia = Boolean(document.getElementById('backup-include-media')?.checked ?? true);
  if (btn) {
    btn.disabled = true;
    btn.textContent = '⏳ Đang đóng gói dữ liệu...';
  }

  try {
    const cleanSongs = songsList.map(s => ({
      ...s,
      mp3Url: (s.mp3Url && !s.mp3Url.startsWith('blob:') && !s.mp3Url.startsWith('data:')) ? s.mp3Url : ''
    }));

    const localStoragePayload = {
      QLDV_DOAN_MEMBERS_V4: JSON.parse(JSON.stringify(doanMembers)),
      QLDV_HOI_MEMBERS_V4: JSON.parse(JSON.stringify(hoiMembers)),
      QLDV_USER_ACCOUNTS_V1: readUserAccountsList(),
      QLDV_SONGS_V1: cleanSongs,
      CAP_PHUONGXA_WARD_DOCS_V1: readWardDocsMetaList(),
      QLDV_CALENDAR_EVENTS_V1: readCalendarEventsList(),
      QLDV_CALENDAR_EVENTS_SEEDED_V1: localStorage.getItem(CALENDAR_EVENTS_SEEDED_KEY) || '1',
      QLDV_DOAN_CADRES_TERM_V1: readCadreTermInfo(),
      QLDV_EXPORT_HEADER_DOAN: readJsonLocalStorageSafe(getExportHeaderStorageKey('doan'), null),
      QLDV_EXPORT_HEADER_HOI: readJsonLocalStorageSafe(getExportHeaderStorageKey('hoi'), null),
      QLDV_GREEN_SOCIAL_POSTS_V1: readGreenSocialPosts(),
      QLDV_GREEN_SOCIAL_PROFILE_V1: readGreenSocialProfile()
    };

    const indexedDbPayload = {
      avatars: [],
      songAudios: [],
      wardDocFiles: [],
      calendarImages: [],
      calendarTrailers: [],
      greenSocialMedia: []
    };

    if (includeMedia) {
      // 1. Ảnh chân dung từ QLDV_AVATARS_DB_V1
      const avDb = await openAvatarIndexedDb();
      const avRows = await readAllFromIndexedDbStore(avDb, AVATAR_STORE_NAME);
      for (const row of avRows) {
        const rec = row.value;
        const blob = rec?.blob instanceof Blob
          ? rec.blob
          : (rec?.buffer ? new Blob([rec.buffer], { type: rec.type || 'image/webp' }) : null);
        if (!blob) continue;
        indexedDbPayload.avatars.push({
          key: String(row.key),
          fileName: rec.fileName || 'portrait.webp',
          type: rec.type || blob.type || 'image/webp',
          size: rec.size || blob.size,
          updatedAt: rec.updatedAt || Date.now(),
          dataUrl: await blobToDataUrl(blob)
        });
      }

      // 2. File MP3 bài hát từ QLDV_AUDIO_DB_V1
      const auDb = await openAudioIndexedDbByName(AUDIO_DB_NAME);
      const auRows = await readAllFromIndexedDbStore(auDb, AUDIO_STORE_NAME);
      for (const row of auRows) {
        const rec = row.value;
        if (!(rec?.blob instanceof Blob)) continue;
        indexedDbPayload.songAudios.push({
          songId: String(row.key),
          fileName: rec.fileName || 'custom_song.mp3',
          mimeType: rec.mimeType || rec.blob.type || 'audio/mpeg',
          size: rec.size || rec.blob.size,
          updatedAt: rec.updatedAt || Date.now(),
          dataUrl: await blobToDataUrl(rec.blob)
        });
      }

      // 3. Tệp đính kèm công văn từ CAP_PHUONGXA_WARD_DOCS_FILES_V1
      const docDb = await openWardDocsFileDb();
      const docRows = await readAllFromIndexedDbStore(docDb, WARD_DOCS_STORE_NAME);
      for (const row of docRows) {
        const rec = row.value;
        if (!rec?.buffer) continue;
        const blob = new Blob([rec.buffer], { type: rec.type || 'application/octet-stream' });
        indexedDbPayload.wardDocFiles.push({
          docId: String(row.key),
          name: rec.name || 'attachment',
          type: rec.type || 'application/octet-stream',
          size: rec.size || blob.size,
          dataUrl: await blobToDataUrl(blob)
        });
      }

      // 4. Ảnh & Video Trailer sự kiện lịch từ QLDV_CALENDAR_IMAGES_DB_V1
      const calDb = await openCalendarMediaDb();
      const imgRows = await readAllFromIndexedDbStore(calDb, CALENDAR_IMAGES_STORE_NAME);
      for (const row of imgRows) {
        const rec = row.value;
        if (!(rec?.blob instanceof Blob)) continue;
        indexedDbPayload.calendarImages.push({
          eventId: String(rec.eventId || row.key),
          fileName: rec.fileName || 'event-image',
          fileType: rec.fileType || rec.blob.type || 'image/jpeg',
          fileSize: rec.fileSize || rec.blob.size,
          updatedAt: rec.updatedAt || Date.now(),
          dataUrl: await blobToDataUrl(rec.blob)
        });
      }

      const vidRows = await readAllFromIndexedDbStore(calDb, CALENDAR_TRAILERS_STORE_NAME);
      for (const row of vidRows) {
        const rec = row.value;
        if (!(rec?.blob instanceof Blob)) continue;
        indexedDbPayload.calendarTrailers.push({
          eventId: String(rec.eventId || row.key),
          fileName: rec.fileName || 'event-trailer.mp4',
          fileType: rec.fileType || rec.blob.type || 'video/mp4',
          fileSize: rec.fileSize || rec.blob.size,
          updatedAt: rec.updatedAt || Date.now(),
          dataUrl: await blobToDataUrl(rec.blob)
        });
      }

      // 5. Ảnh / Video trong Mạng Xã hội xanh từ QLDV_GREEN_SOCIAL_MEDIA_DB_V1
      const gsDb = await openGreenSocialMediaDb();
      const gsRows = await readAllFromIndexedDbStore(gsDb, GREEN_SOCIAL_MEDIA_STORE);
      for (const row of gsRows) {
        const rec = row.value;
        const blob = rec?.blob instanceof Blob ? rec.blob : null;
        if (!blob) continue;
        indexedDbPayload.greenSocialMedia.push({
          id: String(rec.id || row.key),
          fileName: rec.fileName || 'social-media',
          mimeType: rec.mimeType || blob.type || 'application/octet-stream',
          size: rec.size || blob.size,
          mediaKind: rec.mediaKind === 'video' ? 'video' : 'image',
          updatedAt: rec.updatedAt || new Date().toISOString(),
          dataUrl: await blobToDataUrl(blob)
        });
      }
    }

    const backupObj = {
      app: 'QuanLy_DoanHoiKP9',
      formatVersion: 2,
      scope: KP9_CONFIG.scopeId,
      scopeLabel: KP9_CONFIG.scopeLabel,
      exportedAt: new Date().toISOString(),
      includesIndexedDbMedia: includeMedia,
      localStorage: localStoragePayload,
      indexedDB: indexedDbPayload
    };

    const now = new Date();
    const stamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}_${String(now.getHours()).padStart(2, '0')}${String(now.getMinutes()).padStart(2, '0')}`;
    const filename = `Sao_Luu_Doan_Hoi_KP9_${stamp}.json`;
    downloadBlob(JSON.stringify(backupObj, null, 2), filename, 'application/json;charset=utf-8;');
    appendSecurityAuditLog('EXPORT_BACKUP_JSON', `Xuất sao lưu toàn hệ thống (${includeMedia ? 'kèm media' : 'chỉ dữ liệu'}): ${filename}`);
    showToast(`Đã xuất file sao lưu toàn bộ dữ liệu: ${filename}!`, 'success');
  } catch (err) {
    console.warn('Lỗi khi xuất sao lưu JSON:', err);
    showToast('Có lỗi khi tạo file sao lưu JSON!', 'danger');
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = '📥 Tải Xuống File Sao Lưu (.json)';
    }
  }
}

function handleBackupFileSelect(inputEl) {
  const previewEl = document.getElementById('backup-import-preview');
  const restoredFileName = pendingBackupFileName || 'backup.json';
  const importBtn = document.getElementById('btn-confirm-import-json');
  pendingBackupPayload = null;
  pendingBackupFileName = '';
  if (importBtn) importBtn.disabled = true;

  const file = inputEl?.files?.[0];
  if (!file) {
    if (previewEl) {
      previewEl.className = 'backup-preview-box';
      previewEl.textContent = 'Chưa chọn file sao lưu.';
    }
    return;
  }

  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const parsed = JSON.parse(String(e.target.result || ''));
      const isFullBackup = Boolean(
        parsed &&
        typeof parsed === 'object' &&
        !Array.isArray(parsed) &&
        (parsed.app === 'QuanLy_DoanHoiKP9' || parsed.localStorage) &&
        parsed.localStorage &&
        typeof parsed.localStorage === 'object'
      );

      if (isFullBackup) {
        const ls = parsed.localStorage;
        const doanArr = Array.isArray(ls.QLDV_DOAN_MEMBERS_V4) ? ls.QLDV_DOAN_MEMBERS_V4 : [];
        const hoiArr = Array.isArray(ls.QLDV_HOI_MEMBERS_V4) ? ls.QLDV_HOI_MEMBERS_V4 : [];
        const songsArr = Array.isArray(ls.QLDV_SONGS_V1) ? ls.QLDV_SONGS_V1 : [];
        const docsArr = Array.isArray(ls.CAP_PHUONGXA_WARD_DOCS_V1) ? ls.CAP_PHUONGXA_WARD_DOCS_V1 : [];
        const evArr = Array.isArray(ls.QLDV_CALENDAR_EVENTS_V1) ? ls.QLDV_CALENDAR_EVENTS_V1 : [];
        const idb = parsed.indexedDB || {};
        const mediaCount =
          (Array.isArray(idb.avatars) ? idb.avatars.length : 0) +
          (Array.isArray(idb.songAudios) ? idb.songAudios.length : 0) +
          (Array.isArray(idb.wardDocFiles) ? idb.wardDocFiles.length : 0) +
          (Array.isArray(idb.calendarImages) ? idb.calendarImages.length : 0) +
          (Array.isArray(idb.calendarTrailers) ? idb.calendarTrailers.length : 0);

        const expText = parsed.exportedAt
          ? new Date(parsed.exportedAt).toLocaleString('vi-VN')
          : 'Không rõ thời gian';

        pendingBackupPayload = { kind: 'FULL', data: parsed };
        pendingBackupFileName = file.name;
        if (previewEl) {
          previewEl.className = 'backup-preview-box valid';
          previewEl.innerHTML = `
            <strong>✅ Bản sao lưu hợp lệ:</strong> ${escapeHtml(file.name)} (${formatDocFileSize(file.size)})<br/>
            • Thời điểm xuất: <strong>${escapeHtml(expText)}</strong><br/>
            • Nội dung: <strong>${doanArr.length}</strong> Đoàn viên, <strong>${hoiArr.length}</strong> Hội viên, <strong>${songsArr.length}</strong> Bài hát, <strong>${docsArr.length}</strong> Công văn, <strong>${evArr.length}</strong> Sự kiện, <strong>${mediaCount}</strong> tệp media IndexedDB.
          `;
        }
        if (importBtn) importBtn.disabled = false;
        return;
      }

      const isSingleMemberArray = Boolean(
        Array.isArray(parsed) &&
        parsed.length > 0 &&
        parsed[0] &&
        typeof parsed[0] === 'object' &&
        (parsed[0].cccd || parsed[0].name)
      );

      if (isSingleMemberArray) {
        const isDoanList = Boolean(parsed[0].doanJoinDate !== undefined || String(parsed[0].code || '').startsWith('ĐV'));
        pendingBackupPayload = { kind: 'MEMBER_LIST', listType: isDoanList ? 'doan' : 'hoi', data: parsed };
        pendingBackupFileName = file.name;
        if (previewEl) {
          previewEl.className = 'backup-preview-box valid';
          previewEl.innerHTML = `
            <strong>ℹ️ Phát hiện file JSON danh sách ${isDoanList ? 'Đoàn viên' : 'Hội viên'} đơn lẻ:</strong> ${escapeHtml(file.name)}<br/>
            • Số lượng: <strong>${parsed.length}</strong> hồ sơ. Khôi phục sẽ cập nhật danh sách ${isDoanList ? 'Đoàn viên' : 'Hội viên'} (và đồng bộ 2 chiều).
          `;
        }
        if (importBtn) importBtn.disabled = false;
        return;
      }

      if (previewEl) {
        previewEl.className = 'backup-preview-box invalid';
        previewEl.textContent = '❌ File JSON không đúng cấu trúc sao lưu của Hệ thống Quản lý Đoàn - Hội KP9!';
      }
      showToast('File JSON không đúng định dạng sao lưu hợp lệ!', 'danger');
    } catch (err) {
      if (previewEl) {
        previewEl.className = 'backup-preview-box invalid';
        previewEl.textContent = '❌ Không thể đọc file JSON (tệp bị lỗi cú pháp hoặc không phải JSON)!';
      }
      showToast('File JSON bị lỗi hoặc không hợp lệ!', 'danger');
    }
  };
  reader.readAsText(file, 'utf-8');
}

async function buildPublicCadreSummaryWithAvatar(m, defaultAvatar) {
  let avatar = sanitizeSafeUrl(m.avatar, true);
  if (!avatar && String(m.avatar || '').startsWith(IDB_AVATAR_PREFIX)) {
    try {
      const rec = await getAvatarRecordFromDb(m.avatar);
      if (rec && rec.blob) {
        avatar = await blobToDataUrl(rec.blob);
      }
    } catch (e) {}
  }
  return {
    id: String(m.id || ''),
    personKey: String(m.personKey || ''),
    code: String(m.code || ''),
    name: String(m.name || ''),
    role: String(m.role || ''),
    activityStatus: String(m.activityStatus || 'Đang sinh hoạt'),
    avatar: avatar || defaultAvatar
  };
}

async function buildPublicDataJsonPayload() {
  const cleanSongs = songsList.map((s) => ({
    ...s,
    mp3Url: (s.mp3Url && !s.mp3Url.startsWith('blob:') && !s.mp3Url.startsWith('data:')) ? s.mp3Url : ''
  }));

  const publicDoanCadres = await Promise.all(
    (Array.isArray(doanMembers) ? doanMembers : []).map((m) =>
      buildPublicCadreSummaryWithAvatar(m, 'assets/images/DoanVien.png')
    )
  );
  const publicHoiCadres = await Promise.all(
    (Array.isArray(hoiMembers) ? hoiMembers : []).map((m) =>
      buildPublicCadreSummaryWithAvatar(m, 'assets/images/HoiVien.png')
    )
  );

  const embeddedMedia = { wardDocFiles: [], calendarImages: [], socialMedia: [] };
  try {
    const docDb = await openWardDocsFileDb();
    if (docDb) {
      const docRows = await readAllFromIndexedDbStore(docDb, WARD_DOCS_STORE_NAME);
      for (const row of docRows) {
        const rec = row.value;
        if (!rec?.buffer || rec.buffer.byteLength > 2 * 1024 * 1024) continue;
        const blob = new Blob([rec.buffer], { type: rec.type || 'application/octet-stream' });
        embeddedMedia.wardDocFiles.push({
          docId: String(row.key),
          name: rec.name || 'attachment',
          type: rec.type || 'application/octet-stream',
          size: rec.size || blob.size,
          dataUrl: await blobToDataUrl(blob)
        });
      }
    }
  } catch (e) {}

  try {
    const calDb = await openCalendarMediaDb();
    if (calDb) {
      const imgRows = await readAllFromIndexedDbStore(calDb, CALENDAR_IMAGES_STORE_NAME);
      for (const row of imgRows) {
        const rec = row.value;
        if (!(rec?.blob instanceof Blob) || rec.blob.size > 1.5 * 1024 * 1024) continue;
        embeddedMedia.calendarImages.push({
          eventId: String(row.key),
          fileName: rec.fileName || 'event.webp',
          fileType: rec.fileType || rec.blob.type || 'image/jpeg',
          fileSize: rec.fileSize || rec.blob.size,
          dataUrl: await blobToDataUrl(rec.blob)
        });
      }
    }
  } catch (e) {}

  try {
    const gsDb = await openGreenSocialMediaDb();
    if (gsDb) {
      const mediaRows = await readAllFromIndexedDbStore(gsDb, GREEN_SOCIAL_MEDIA_STORE);
      for (const row of mediaRows) {
        const rec = row.value;
        if (!(rec?.blob instanceof Blob) || rec.mediaKind === 'video' || rec.blob.size > 1.5 * 1024 * 1024) continue;
        embeddedMedia.socialMedia.push({
          id: String(row.key),
          fileName: rec.fileName || 'social.webp',
          mimeType: rec.mimeType || rec.blob.type || 'image/jpeg',
          size: rec.size || rec.blob.size,
          mediaKind: 'image',
          dataUrl: await blobToDataUrl(rec.blob)
        });
      }
    }
  } catch (e) {}

  return {
    type: 'KP9_PUBLIC_DATA',
    version: '1.0',
    exportedAt: new Date().toISOString(),
    wardDocs: readWardDocsMetaList(),
    calendarEvents: readCalendarEventsList(),
    songs: cleanSongs,
    cadreTerm: readCadreTermInfo(),
    socialPosts: readGreenSocialPosts(),
    socialProfile: readGreenSocialProfile(),
    publicDoanCadres,
    publicHoiCadres,
    embeddedMedia
  };
}

function mergePublicCadresPreservingLocalAvatars(incomingList, localList, defaultAvatar) {
  const localMap = new Map();
  (Array.isArray(localList) ? localList : []).forEach((m) => {
    if (m?.id) localMap.set(m.id, m.avatar);
    if (m?.personKey) localMap.set(m.personKey, m.avatar);
  });
  return incomingList.map((m) => {
    const curAv = String(m?.avatar || '').trim();
    const isDefault = !curAv || curAv === defaultAvatar || curAv.endsWith('/DoanVien.png') || curAv.endsWith('/HoiVien.png');
    if (isDefault) {
      const prevAv = localMap.get(m.id) || localMap.get(m.personKey) || '';
      if (prevAv && (prevAv.startsWith(IDB_AVATAR_PREFIX) || prevAv.startsWith('data:image/'))) {
        return { ...m, avatar: prevAv };
      }
    }
    return m;
  });
}

async function applyPublicDataPayload(payload, { persistToServer = false } = {}) {
  if (!payload || typeof payload !== 'object') return false;

  if (Array.isArray(payload.wardDocs)) {
    if (persistToServer) {
      saveWardDocsMetaList(payload.wardDocs);
    } else {
      try { localStorage.setItem(WARD_DOCS_STORAGE_KEY, JSON.stringify(payload.wardDocs)); } catch (e) {}
    }
  }

  if (Array.isArray(payload.calendarEvents)) {
    if (persistToServer) {
      saveCalendarEventsList(payload.calendarEvents);
    } else {
      try { localStorage.setItem(CALENDAR_EVENTS_STORAGE_KEY, JSON.stringify(payload.calendarEvents)); } catch (e) {}
    }
    try { localStorage.setItem(CALENDAR_EVENTS_SEEDED_KEY, '1'); } catch (e) {}
  }

  if (Array.isArray(payload.songs)) {
    songsList = payload.songs;
    if (persistToServer) {
      saveSongsToStorage(true);
    } else {
      try { localStorage.setItem(KP_SONGS_STORAGE_KEY, JSON.stringify(payload.songs)); } catch (e) {}
      loadSongsFromStorage();
    }
  }

  if (payload.cadreTerm && typeof payload.cadreTerm === 'object') {
    if (persistToServer) {
      saveCadreTermInfo(payload.cadreTerm);
    } else {
      try { localStorage.setItem(DOAN_CADRES_TERM_STORAGE_KEY, JSON.stringify(payload.cadreTerm)); } catch (e) {}
    }
  }

  if (Array.isArray(payload.socialPosts)) {
    if (persistToServer) {
      saveGreenSocialPosts(payload.socialPosts);
    } else {
      try { localStorage.setItem(GREEN_SOCIAL_POSTS_KEY, JSON.stringify(payload.socialPosts)); } catch (e) {}
    }
  }

  if (payload.socialProfile && typeof payload.socialProfile === 'object') {
    if (persistToServer) {
      saveGreenSocialProfile(payload.socialProfile);
    } else {
      try { localStorage.setItem(GREEN_SOCIAL_PROFILE_KEY, JSON.stringify(payload.socialProfile)); } catch (e) {}
    }
  }

  const localSavedCadres = readJsonLocalStorageSafe(PUBLIC_CADRES_STORAGE_KEY, null);
  if (Array.isArray(payload.publicDoanCadres)) {
    publicDoanCadresCache = mergePublicCadresPreservingLocalAvatars(
      payload.publicDoanCadres,
      localSavedCadres?.doan,
      'assets/images/DoanVien.png'
    );
  }
  if (Array.isArray(payload.publicHoiCadres)) {
    publicHoiCadresCache = mergePublicCadresPreservingLocalAvatars(
      payload.publicHoiCadres,
      localSavedCadres?.hoi,
      'assets/images/HoiVien.png'
    );
  }

  const emb = payload.embeddedMedia;
  if (emb && typeof emb === 'object') {
    try {
      if (Array.isArray(emb.wardDocFiles) && emb.wardDocFiles.length > 0) {
        const docDb = await openWardDocsFileDb();
        for (const item of emb.wardDocFiles) {
          const blob = dataUrlToBlob(item.dataUrl);
          if (!blob || !item.docId) continue;
          const buffer = await blob.arrayBuffer();
          await putIndexedDbRecord(docDb, WARD_DOCS_STORE_NAME, {
            name: item.name || 'attachment',
            type: item.type || blob.type || 'application/octet-stream',
            size: item.size || buffer.byteLength,
            buffer
          }, String(item.docId));
        }
      }
      if (Array.isArray(emb.calendarImages) && emb.calendarImages.length > 0) {
        const calDb = await openCalendarMediaDb();
        for (const item of emb.calendarImages) {
          const blob = dataUrlToBlob(item.dataUrl);
          if (!blob || !item.eventId) continue;
          await putIndexedDbRecord(calDb, CALENDAR_IMAGES_STORE_NAME, {
            eventId: String(item.eventId),
            fileName: item.fileName || 'event.webp',
            fileType: item.fileType || blob.type || 'image/jpeg',
            fileSize: item.fileSize || blob.size,
            blob,
            updatedAt: Date.now()
          });
        }
      }
      if (Array.isArray(emb.socialMedia) && emb.socialMedia.length > 0) {
        const gsDb = await openGreenSocialMediaDb();
        for (const item of emb.socialMedia) {
          const blob = dataUrlToBlob(item.dataUrl);
          if (!blob || !item.id) continue;
          await putIndexedDbRecord(gsDb, GREEN_SOCIAL_MEDIA_STORE, {
            id: String(item.id),
            blob,
            fileName: item.fileName || 'social.webp',
            mimeType: item.mimeType || blob.type || 'image/jpeg',
            size: item.size || blob.size,
            mediaKind: 'image',
            updatedAt: new Date().toISOString()
          });
        }
      }
    } catch (e) {}
  }

  return true;
}

async function loadPublicDataJsonIfStatic() {
  if (window.KP9_SERVER_MODE || window.location?.protocol === 'file:') {
    return false;
  }
  try {
    const res = await fetch('data.json', { cache: 'no-store' });
    if (!res.ok) return false;
    const parsed = await res.json();
    if (!parsed || typeof parsed !== 'object') return false;

    const localUpdatedTs = Number(localStorage.getItem(PUBLIC_DATA_LOCAL_TS_KEY) || 0);
    const remoteExportedTs = Date.parse(parsed.exportedAt || '') || 0;
    if (localUpdatedTs > 0 && (!remoteExportedTs || localUpdatedTs > remoteExportedTs)) {
      hydratePublicCadresFromLocalStorageIfNeeded();
      return true;
    }

    const applied = await applyPublicDataPayload(parsed, { persistToServer: false });
    if (applied) {
      staticPublicDataLoaded = true;
    }
    return applied;
  } catch (err) {
    return false;
  }
}

async function exportPublicDataJson() {
  if (isUserPortalMode()) return;
  const payload = await buildPublicDataJsonPayload();
  const jsonText = JSON.stringify(payload, null, 2);
  const blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'data.json';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);

  appendSecurityAuditLog(
    'EXPORT_PUBLIC_DATA_JSON',
    `Xuất data.json công khai (${payload.wardDocs.length} công văn, ${payload.calendarEvents.length} sự kiện, ${payload.songs.length} bài hát, ${payload.socialPosts.length} bài viết)`
  );
  showToast('Đã xuất file data.json công khai (không chứa mật khẩu hay CCCD/SĐT)!', 'success');
}

function triggerImportPublicDataJson() {
  if (isUserPortalMode()) return;
  const input = document.getElementById('public-data-json-input');
  if (!input) return;
  input.value = '';
  input.click();
}

function handleImportPublicDataJsonFile(input) {
  if (isUserPortalMode()) return;
  const file = input?.files?.[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = async () => {
    try {
      const parsed = JSON.parse(String(reader.result || ''));
      const isPublicPayload = Boolean(
        parsed &&
        typeof parsed === 'object' &&
        (
          parsed.type === 'KP9_PUBLIC_DATA' ||
          Array.isArray(parsed.wardDocs) ||
          Array.isArray(parsed.calendarEvents) ||
          Array.isArray(parsed.songs) ||
          Array.isArray(parsed.socialPosts)
        )
      );

      if (!isPublicPayload) {
        showToast('File không đúng định dạng data.json công khai của KP9!', 'danger');
        return;
      }

      const docsCount = Array.isArray(parsed.wardDocs) ? parsed.wardDocs.length : 0;
      const evCount = Array.isArray(parsed.calendarEvents) ? parsed.calendarEvents.length : 0;
      const songsCount = Array.isArray(parsed.songs) ? parsed.songs.length : 0;
      const postsCount = Array.isArray(parsed.socialPosts) ? parsed.socialPosts.length : 0;

      if (!confirm(
        `Nạp dữ liệu công khai từ "${file.name}"?\n\n` +
        `• Công văn: ${docsCount}\n` +
        `• Sự kiện lịch: ${evCount}\n` +
        `• Bài hát: ${songsCount}\n` +
        `• Bài viết bảng tin: ${postsCount}\n\n` +
        `(Hồ sơ CCCD/SĐT và tài khoản đăng nhập của ADMIN vẫn được giữ nguyên.)`
      )) {
        return;
      }

      await applyPublicDataPayload(parsed, { persistToServer: true });
      renderAllViews();
      await restorePersistedMemberAvatars();
      appendSecurityAuditLog('IMPORT_PUBLIC_DATA_JSON', `Nhập data.json công khai từ "${file.name}"`);
      showToast('Đã nạp lại dữ liệu công khai từ data.json thành công!', 'success');
    } catch (err) {
      showToast('Không thể đọc file data.json (lỗi cú pháp JSON)!', 'danger');
    }
  };
  reader.readAsText(file, 'utf-8');
}

async function migrateInlineAvatarsInList(members) {
  if (!Array.isArray(members)) return members;
  const dedupeMap = new Map();
  for (const m of members) {
    const av = String(m?.avatar || '').trim();
    if (!av.startsWith('data:image/')) continue;
    const dedupeKey = `${m.personKey || m.cccd || ''}::${av.slice(0, 64)}:${av.length}`;
    let ref = dedupeMap.get(dedupeKey);
    if (!ref) {
      const rawBlob = dataUrlToBlob(av);
      if (rawBlob) {
        try {
          const compressed = await compressPortraitImage(rawBlob, 400, 0.82);
          ref = await persistAvatarBlobForMember(compressed.blob, 'restored-portrait.webp', m.personKey || m.cccd || m.id);
          if (ref && ref.startsWith(IDB_AVATAR_PREFIX)) {
            dedupeMap.set(dedupeKey, ref);
          }
        } catch (err) {}
      }
    }
    if (ref) m.avatar = ref;
  }
  return members;
}

async function confirmImportBackupJson() {
  if (!pendingBackupPayload) {
    showToast('Vui lòng chọn file sao lưu JSON hợp lệ trước!', 'warning');
    return;
  }

  const restoredFileName = pendingBackupFileName || 'backup.json';
  const importBtn = document.getElementById('btn-confirm-import-json');
  if (importBtn) {
    importBtn.disabled = true;
    importBtn.textContent = '⏳ Đang khôi phục...';
  }

  try {
    if (pendingBackupPayload.kind === 'MEMBER_LIST') {
      const list = JSON.parse(JSON.stringify(pendingBackupPayload.data));
      await migrateInlineAvatarsInList(list);
      if (pendingBackupPayload.listType === 'doan') {
        doanMembers = list.map((m, idx) => ({
          ...m,
          personKey: m.personKey || `p-${m.cccd || m.id || idx}`,
          education: m.education !== undefined ? String(m.education) : '',
          politicalTheory: normalizePoliticalTheory(m.politicalTheory),
          occupation: m.occupation !== undefined ? String(m.occupation) : '',
          unitConfig: normalizeUnitConfig(m.unitConfig)
        }));
        syncAllDoanIntoHoi();
      } else {
        hoiMembers = list.map((m, idx) => ({
          ...m,
          personKey: m.personKey || `p-${m.cccd || m.id || idx}`,
          education: m.education !== undefined ? String(m.education) : '',
          politicalTheory: normalizePoliticalTheory(m.politicalTheory),
          occupation: m.occupation !== undefined ? String(m.occupation) : '',
          unitConfig: normalizeHoiUnitConfig(m.unitConfig)
        }));
      }
      autoSyncMemberCodes('doan');
      autoSyncMemberCodes('hoi');
      saveDataToStorage();
      await restorePersistedMemberAvatars();
      await cleanupUnusedAvatarsInDb();
      if (document.getElementById('app-screen')) renderAllViews();
      appendSecurityAuditLog('IMPORT_BACKUP_JSON', `Khôi phục danh sách (${list.length} hồ sơ) từ ${restoredFileName}`);
      closeBackupRestoreModal();
      showToast(`Đã khôi phục ${list.length} hồ sơ từ file ${restoredFileName}!`, 'success');
      return;
    }

    const backup = pendingBackupPayload.data;
    const ls = backup.localStorage || {};
    const idb = backup.indexedDB || {};

    // Thu hồi cache URL cũ
    avatarObjectUrlCache.forEach(u => { try { URL.revokeObjectURL(u); } catch (e) {} });
    avatarObjectUrlCache.clear();
    songsList.forEach(s => {
      if (s.mp3Url && s.mp3Url.startsWith('blob:')) {
        try { URL.revokeObjectURL(s.mp3Url); } catch (e) {}
      }
    });

    // 1. Khôi phục IndexedDB trước
    const avDb = await openAvatarIndexedDb();
    if (avDb) {
      await clearIndexedDbStore(avDb, AVATAR_STORE_NAME);
      if (Array.isArray(idb.avatars)) {
        for (const item of idb.avatars) {
          const blob = dataUrlToBlob(item.dataUrl);
          if (!blob) continue;
          const buffer = await blob.arrayBuffer();
          const key = normalizeAvatarDbKey(item.key);
          await putIndexedDbRecord(avDb, AVATAR_STORE_NAME, {
            key,
            fileName: item.fileName || 'portrait.webp',
            type: item.type || blob.type || 'image/webp',
            size: item.size || buffer.byteLength,
            buffer,
            updatedAt: item.updatedAt || Date.now()
          }, key);
        }
      }
    }

    const auDb = await openAudioIndexedDbByName(AUDIO_DB_NAME);
    if (auDb) {
      await clearIndexedDbStore(auDb, AUDIO_STORE_NAME);
      if (Array.isArray(idb.songAudios)) {
        for (const item of idb.songAudios) {
          const blob = dataUrlToBlob(item.dataUrl);
          if (!blob || !item.songId) continue;
          await putIndexedDbRecord(auDb, AUDIO_STORE_NAME, {
            blob,
            fileName: item.fileName || 'custom_song.mp3',
            mimeType: item.mimeType || blob.type || 'audio/mpeg',
            size: item.size || blob.size,
            updatedAt: item.updatedAt || Date.now()
          }, item.songId);
        }
      }
    }

    const docDb = await openWardDocsFileDb();
    if (docDb) {
      await clearIndexedDbStore(docDb, WARD_DOCS_STORE_NAME);
      if (Array.isArray(idb.wardDocFiles)) {
        for (const item of idb.wardDocFiles) {
          const blob = dataUrlToBlob(item.dataUrl);
          if (!blob || !item.docId) continue;
          const buffer = await blob.arrayBuffer();
          await putIndexedDbRecord(docDb, WARD_DOCS_STORE_NAME, {
            name: item.name || 'attachment',
            type: item.type || blob.type || 'application/octet-stream',
            size: item.size || buffer.byteLength,
            buffer
          }, item.docId);
        }
      }
    }

    const calDb = await openCalendarMediaDb();
    if (calDb) {
      await clearIndexedDbStore(calDb, CALENDAR_IMAGES_STORE_NAME);
      await clearIndexedDbStore(calDb, CALENDAR_TRAILERS_STORE_NAME);
      if (Array.isArray(idb.calendarImages)) {
        for (const item of idb.calendarImages) {
          const blob = dataUrlToBlob(item.dataUrl);
          if (!blob || !item.eventId) continue;
          await putIndexedDbRecord(calDb, CALENDAR_IMAGES_STORE_NAME, {
            eventId: item.eventId,
            fileName: item.fileName || 'event-image',
            fileType: item.fileType || blob.type || 'image/jpeg',
            fileSize: item.fileSize || blob.size,
            blob,
            updatedAt: item.updatedAt || Date.now()
          });
        }
      }
      if (Array.isArray(idb.calendarTrailers)) {
        for (const item of idb.calendarTrailers) {
          const blob = dataUrlToBlob(item.dataUrl);
          if (!blob || !item.eventId) continue;
          await putIndexedDbRecord(calDb, CALENDAR_TRAILERS_STORE_NAME, {
            eventId: item.eventId,
            fileName: item.fileName || 'event-trailer.mp4',
            fileType: item.fileType || blob.type || 'video/mp4',
            fileSize: item.fileSize || blob.size,
            blob,
            updatedAt: item.updatedAt || Date.now()
          });
        }
      }
    }

    const gsDb = await openGreenSocialMediaDb();
    if (gsDb) {
      await clearIndexedDbStore(gsDb, GREEN_SOCIAL_MEDIA_STORE);
      if (Array.isArray(idb.greenSocialMedia)) {
        for (const item of idb.greenSocialMedia) {
          const blob = dataUrlToBlob(item.dataUrl);
          if (!blob || !item.id) continue;
          await putIndexedDbRecord(gsDb, GREEN_SOCIAL_MEDIA_STORE, {
            id: String(item.id),
            blob,
            fileName: item.fileName || 'social-media',
            mimeType: item.mimeType || blob.type || 'application/octet-stream',
            size: item.size || blob.size,
            mediaKind: item.mediaKind === 'video' ? 'video' : 'image',
            updatedAt: item.updatedAt || new Date().toISOString()
          });
        }
      }
    }

    // 2. Nén/di chuyển nếu bản sao lưu cũ còn ảnh base64 nhúng trực tiếp trong danh sách thành viên
    const restoredDoan = Array.isArray(ls.QLDV_DOAN_MEMBERS_V4)
      ? await migrateInlineAvatarsInList(JSON.parse(JSON.stringify(ls.QLDV_DOAN_MEMBERS_V4)))
      : JSON.parse(JSON.stringify(INITIAL_DOAN_MEMBERS));
    const restoredHoi = Array.isArray(ls.QLDV_HOI_MEMBERS_V4)
      ? await migrateInlineAvatarsInList(JSON.parse(JSON.stringify(ls.QLDV_HOI_MEMBERS_V4)))
      : JSON.parse(JSON.stringify(INITIAL_HOI_MEMBERS));

    doanMembers = restoredDoan.map(normalizeLoadedDoanMember);
    hoiMembers = restoredHoi.map(normalizeLoadedHoiMember);
    syncAllDoanIntoHoi();
    autoSyncMemberCodes('doan');
    autoSyncMemberCodes('hoi');
    if (Array.isArray(ls.QLDV_USER_ACCOUNTS_V1)) {
      saveUserAccountsList(ls.QLDV_USER_ACCOUNTS_V1);
    }
    saveDataToStorage();
    if (typeof window !== 'undefined' && window.KP9_VAULT && window.KP9_VAULT.isUnlocked()) {
      await enqueueVaultPersist();
    }

    if (Array.isArray(ls.QLDV_SONGS_V1)) {
      localStorage.setItem(KP_SONGS_STORAGE_KEY, JSON.stringify(ls.QLDV_SONGS_V1));
    } else {
      localStorage.removeItem(KP_SONGS_STORAGE_KEY);
    }

    if (Array.isArray(ls.CAP_PHUONGXA_WARD_DOCS_V1)) {
      localStorage.setItem(WARD_DOCS_STORAGE_KEY, JSON.stringify(ls.CAP_PHUONGXA_WARD_DOCS_V1));
    } else {
      localStorage.removeItem(WARD_DOCS_STORAGE_KEY);
    }

    if (Array.isArray(ls.QLDV_CALENDAR_EVENTS_V1)) {
      localStorage.setItem(CALENDAR_EVENTS_STORAGE_KEY, JSON.stringify(ls.QLDV_CALENDAR_EVENTS_V1));
    } else {
      localStorage.removeItem(CALENDAR_EVENTS_STORAGE_KEY);
    }

    if (ls.QLDV_CALENDAR_EVENTS_SEEDED_V1) {
      localStorage.setItem(CALENDAR_EVENTS_SEEDED_KEY, String(ls.QLDV_CALENDAR_EVENTS_SEEDED_V1));
    }

    if (ls.QLDV_DOAN_CADRES_TERM_V1 && typeof ls.QLDV_DOAN_CADRES_TERM_V1 === 'object') {
      saveCadreTermInfo(ls.QLDV_DOAN_CADRES_TERM_V1);
    } else {
      localStorage.removeItem(DOAN_CADRES_TERM_STORAGE_KEY);
    }

    if (Array.isArray(ls.QLDV_GREEN_SOCIAL_POSTS_V1)) {
      saveGreenSocialPosts(ls.QLDV_GREEN_SOCIAL_POSTS_V1);
    } else {
      localStorage.removeItem(GREEN_SOCIAL_POSTS_KEY);
    }

    if (ls.QLDV_GREEN_SOCIAL_PROFILE_V1 && typeof ls.QLDV_GREEN_SOCIAL_PROFILE_V1 === 'object') {
      saveGreenSocialProfile(ls.QLDV_GREEN_SOCIAL_PROFILE_V1);
    } else {
      localStorage.removeItem(GREEN_SOCIAL_PROFILE_KEY);
    }

    ['doan', 'hoi'].forEach(t => {
      const k = getExportHeaderStorageKey(t);
      if (ls[k] && typeof ls[k] === 'object') {
        localStorage.setItem(k, JSON.stringify(ls[k]));
      } else {
        localStorage.removeItem(k);
      }
    });

    // 3. Nạp lại danh sách bài hát và giao diện (tránh gọi loadDataFromStorage() khi vault đang mở vì sẽ ghi đè dữ liệu mã hóa)
    ensureDefaultWardDocsSeeded();
    ensureDefaultCalendarEventsSeeded();
    loadSongsFromStorage();
    await restorePersistedMemberAvatars();
    await restorePersistedSongAudios();
    resetMemberFilters('doan');
    resetMemberFilters('hoi');
    if (document.getElementById('app-screen')) {
      renderAllViews();
    } else if (getUnifiedSession()) {
      renderDoanCadresBoard('about-doan-cadres-host', { readOnly: true, includeMembers: true, hidePhone: true });
      renderHoiCadresBoard('about-hoi-cadres-host', { readOnly: true, includeMembers: true, hidePhone: true });
    }

    appendSecurityAuditLog('IMPORT_BACKUP_JSON', `Khôi phục dữ liệu toàn hệ thống từ file ${restoredFileName}`);
    closeBackupRestoreModal();
    showToast(`Đã khôi phục toàn bộ dữ liệu từ file ${restoredFileName}!`, 'success');
  } catch (err) {
    console.warn('Lỗi khi khôi phục dữ liệu từ JSON:', err);
    showToast('Không thể khôi phục dữ liệu từ file JSON này!', 'danger');
  } finally {
    if (importBtn) {
      importBtn.disabled = false;
      importBtn.textContent = '📤 Xác Nhận Khôi Phục Dữ Liệu';
    }
  }
}



/* ============================================================
   7. MẠNG XÃ HỘI XANH — ĐOÀN VIÊN & CÁN BỘ ĐOÀN - HỘI KP9
   ============================================================ */

const GREEN_SOCIAL_POSTS_KEY = 'QLDV_GREEN_SOCIAL_POSTS_V1';
const GREEN_SOCIAL_PROFILE_KEY = 'QLDV_GREEN_SOCIAL_PROFILE_V1';
const GREEN_SOCIAL_MEDIA_DB_NAME = 'QLDV_GREEN_SOCIAL_MEDIA_DB_V1';
const GREEN_SOCIAL_MEDIA_STORE = 'social_media';
const GREEN_SOCIAL_MAX_FILE_BYTES = 100 * 1024 * 1024; // Cho phép tệp dưới 100 MB
const GREEN_SOCIAL_DEFAULT_AVATAR = 'assets/images/Huy_Hiệu_Đoàn.png';
const GREEN_SOCIAL_DEFAULT_ACCOUNT_NAME = 'Ban Chấp hành Chi đoàn – Chi hội KP9';

const GREEN_SOCIAL_EMOJIS = [
  '🌿', '🌱', '🚩', '🇻🇳', '❤️', '👍', '🎉', '🎊',
  '🔥', '👏', '🙌', '💪', '🤝', '📸', '🎬', '🏅',
  '🎖️', '📢', '🗓️', '📍', '🌟', '✨', '💙', '💚',
  '😊', '🥰', '😁', '🙏', '🎓', '🧹', '🌳', '💐'
];

const GREEN_SOCIAL_DEFAULT_LOCATIONS = [
  {
    name: 'Khu phố 9, Phường Phú Thọ',
    address: 'Khu phố 9, Phường Phú Thọ, TP. Hồ Chí Minh',
    lat: 10.7649,
    lon: 106.6548
  },
  {
    name: 'UBND Phường Phú Thọ',
    address: 'UBND Phường Phú Thọ, TP. Hồ Chí Minh',
    lat: 10.7656,
    lon: 106.6531
  },
  {
    name: 'Nhà Văn hóa Thanh niên TP.HCM',
    address: 'Số 4 Phạm Ngọc Thạch, Phường Sài Gòn, TP. Hồ Chí Minh',
    lat: 10.7819,
    lon: 106.6968
  },
  {
    name: 'Công viên Văn hóa Đầm Sen',
    address: 'Số 3 Hòa Bình, Phường Bình Thới, TP. Hồ Chí Minh',
    lat: 10.7669,
    lon: 106.6382
  }
];

let socialCategoryFilter = 'ALL';
let socialPendingMedia = [];
let socialRemovedMediaIds = [];
let socialSelectedLocation = null;
let socialDraftLocation = null;
let socialLocationSearchResults = [];
let activeSocialFeedUrls = [];
let socialFeedRenderToken = 0;
let pendingSocialProfileAvatarDataUrl = '';
let socialLightboxState = { postId: null, scrollY: 0 };
let activeSocialLightboxUrl = null;
let activeFullscreenPostId = null;
let activeFullscreenScrollY = 0;
let editingSocialComment = { postId: null, commentId: null };

function readGreenSocialProfile() {
  const raw = readJsonLocalStorageSafe(GREEN_SOCIAL_PROFILE_KEY, null);
  const name = raw && typeof raw.name === 'string' && raw.name.trim()
    ? raw.name.trim()
    : GREEN_SOCIAL_DEFAULT_ACCOUNT_NAME;
  const avatarDataUrl = raw && typeof raw.avatarDataUrl === 'string' && raw.avatarDataUrl.startsWith('data:image/')
    ? raw.avatarDataUrl
    : '';
  return { name, avatarDataUrl };
}

function saveGreenSocialProfile(profile) {
  const clean = {
    name: profile && typeof profile.name === 'string' && profile.name.trim()
      ? profile.name.trim()
      : GREEN_SOCIAL_DEFAULT_ACCOUNT_NAME,
    avatarDataUrl: profile && typeof profile.avatarDataUrl === 'string' && profile.avatarDataUrl.startsWith('data:image/')
      ? profile.avatarDataUrl
      : ''
  };
  try {
    localStorage.setItem(GREEN_SOCIAL_PROFILE_KEY, JSON.stringify(clean));
    markLocalPublicDataUpdated();
    if (typeof window !== 'undefined' && window.KP9_SERVER_MODE && !isUserPortalMode() && typeof scheduleServerCollectionSync === 'function') {
      scheduleServerCollectionSync('social_profile', clean);
    }
    return true;
  } catch (err) {
    showToast('Không thể lưu hồ sơ Nhật ký / Bảng tin hoạt động nội bộ (ảnh quá lớn).', 'error');
    return false;
  }
}

function getGreenSocialAvatarSrc(profile = null) {
  const p = profile || readGreenSocialProfile();
  return p.avatarDataUrl || GREEN_SOCIAL_DEFAULT_AVATAR;
}

function getSocialActiveIdentity() {
  if (isUserPortalMode()) {
    const bundle = getCurrentLoggedInUserProfileBundle();
    const sess = bundle?.sess || getUnifiedSession();
    const account = bundle?.account || null;
    const primary = bundle?.doanMember || bundle?.hoiMember || null;
    const fallbackAvatar = (!bundle?.doanMember && bundle?.hoiMember)
      ? 'assets/images/HoiVien.png'
      : 'assets/images/DoanVien.png';
    const avatarRef = primary?.avatar || '';
    const avatarSrc = resolveKp9AssetPath(avatarRef || fallbackAvatar, fallbackAvatar);
    const name = primary?.name || account?.fullName || sess?.fullName || sess?.username || 'Đoàn viên KP9';
    return {
      isUser: true,
      name,
      avatarRef,
      avatarSrc,
      fallbackAvatar,
      accountId: account?.id || sess?.accountId || '',
      username: account?.username || sess?.username || ''
    };
  }
  const profile = readGreenSocialProfile();
  const src = getGreenSocialAvatarSrc(profile);
  return {
    isUser: false,
    name: profile.name,
    avatarRef: '',
    avatarSrc: src,
    fallbackAvatar: GREEN_SOCIAL_DEFAULT_AVATAR,
    accountId: 'ADMIN',
    username: 'ADMIN'
  };
}

function isSocialItemOwnedByCurrentActor(item) {
  if (!isUserPortalMode()) return true;
  if (!item) return false;
  const id = getSocialActiveIdentity();
  if (id.accountId && item.authorAccountId && item.authorAccountId === id.accountId) return true;
  if (id.username && item.authorUsername && item.authorUsername.toLowerCase() === id.username.toLowerCase()) return true;
  return false;
}

function syncGreenSocialProfileUi() {
  const identity = getSocialActiveIdentity();
  const composerAvatar = document.getElementById('gs-composer-avatar-img');
  if (composerAvatar) {
    composerAvatar.src = identity.avatarSrc;
    composerAvatar.onerror = () => { composerAvatar.src = identity.fallbackAvatar; };
  }
  const modalAvatar = document.getElementById('gs-modal-author-avatar-img');
  if (modalAvatar) {
    modalAvatar.src = identity.avatarSrc;
    modalAvatar.onerror = () => { modalAvatar.src = identity.fallbackAvatar; };
  }
  const composerTrigger = document.getElementById('btn-open-social-composer');
  if (composerTrigger) {
    composerTrigger.textContent = `${identity.name} ơi, bạn đang nghĩ gì? Chia sẻ ảnh, video hoặc tin hoạt động Đoàn - Hội...`;
  }
}

function purgeLegacyActivityAlbumsData() {
  try {
    localStorage.removeItem('QLDV_ACTIVITY_ALBUMS_V1');
  } catch (e) {
    // ignore
  }
  if (typeof indexedDB !== 'undefined' && typeof indexedDB.deleteDatabase === 'function') {
    try {
      indexedDB.deleteDatabase('QLDV_ACTIVITY_ALBUM_MEDIA_DB_V1');
    } catch (e) {
      // ignore
    }
  }
}

function revokeSocialUrlList(list) {
  if (!Array.isArray(list)) return;
  while (list.length > 0) {
    const url = list.pop();
    if (url) {
      try {
        URL.revokeObjectURL(url);
      } catch (e) {
        // ignore
      }
    }
  }
}

function formatSocialByteSize(bytes) {
  const num = Number(bytes) || 0;
  if (typeof formatDocFileSize === 'function') {
    return formatDocFileSize(num);
  }
  if (num < 1024) return `${num} B`;
  if (num < 1024 * 1024) return `${(num / 1024).toFixed(1)} KB`;
  return `${(num / (1024 * 1024)).toFixed(2)} MB`;
}

function formatSocialTimestamp(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function openGreenSocialMediaDb() {
  return new Promise((resolve) => {
    if (typeof indexedDB === 'undefined') {
      resolve(null);
      return;
    }
    try {
      const req = indexedDB.open(GREEN_SOCIAL_MEDIA_DB_NAME, 1);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(GREEN_SOCIAL_MEDIA_STORE)) {
          db.createObjectStore(GREEN_SOCIAL_MEDIA_STORE, { keyPath: 'id' });
        }
      };
      req.onsuccess = (e) => resolve(e.target.result);
      req.onerror = () => resolve(null);
    } catch (err) {
      resolve(null);
    }
  });
}

async function saveSocialMediaBlobToDb(id, blob, meta = {}) {
  if (typeof window !== 'undefined' && window.KP9_SERVER_MODE && !isUserPortalMode() && window.KP9_API?.uploadAdminMedia) {
    const upRes = await window.KP9_API.uploadAdminMedia('social_media', id, blob, meta.fileName || 'social-media');
    if (!upRes || !upRes.ok) {
      handleServerWriteResult(upRes, 'ảnh/video bảng tin');
      throw new Error(upRes?.error || 'Không thể tải tệp media lên máy chủ.');
    }
  }
  const db = await openGreenSocialMediaDb();
  if (!db) {
    if (window.KP9_SERVER_MODE) return true;
    throw new Error('Trình duyệt không hỗ trợ IndexedDB để lưu ảnh/video.');
  }
  return new Promise((resolve, reject) => {
    try {
      const tx = db.transaction([GREEN_SOCIAL_MEDIA_STORE], 'readwrite');
      const store = tx.objectStore(GREEN_SOCIAL_MEDIA_STORE);
      store.put({
        id,
        blob,
        fileName: meta.fileName || '',
        mimeType: meta.mimeType || (blob && blob.type) || '',
        size: meta.size || (blob && blob.size) || 0,
        mediaKind: meta.mediaKind === 'video' ? 'video' : 'image',
        updatedAt: new Date().toISOString()
      });
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error || new Error('Lỗi ghi tệp vào IndexedDB'));
    } catch (err) {
      reject(err);
    }
  });
}

async function getSocialMediaRecordFromDb(id) {
  if (!id) return null;
  const db = await openGreenSocialMediaDb();
  if (db) {
    const localRec = await new Promise((resolve) => {
      try {
        const tx = db.transaction([GREEN_SOCIAL_MEDIA_STORE], 'readonly');
        const store = tx.objectStore(GREEN_SOCIAL_MEDIA_STORE);
        const req = store.get(id);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      } catch (err) {
        resolve(null);
      }
    });
    if (localRec) return localRec;
  }

  if (typeof window !== 'undefined' && window.KP9_SERVER_MODE && window.KP9_API?.fetchServerMediaBlob) {
    const remote = await window.KP9_API.fetchServerMediaBlob('social_media', id);
    if (remote && remote.blob) {
      const rec = {
        id,
        blob: remote.blob,
        fileName: remote.fileName || 'social-media',
        mimeType: remote.mimeType || remote.blob.type || '',
        size: remote.size || remote.blob.size,
        mediaKind: String(remote.mimeType || '').startsWith('video/') ? 'video' : 'image',
        updatedAt: new Date().toISOString()
      };
      if (db) {
        try {
          const tx = db.transaction([GREEN_SOCIAL_MEDIA_STORE], 'readwrite');
          tx.objectStore(GREEN_SOCIAL_MEDIA_STORE).put(rec);
        } catch (e) {}
      }
      return rec;
    }
  }
  return null;
}

async function deleteSocialMediaBlobFromDb(id) {
  if (!id) return;
  if (typeof window !== 'undefined' && window.KP9_SERVER_MODE && !isUserPortalMode() && window.KP9_API?.deleteAdminMedia) {
    await window.KP9_API.deleteAdminMedia('social_media', id).catch(() => {});
  }
  const db = await openGreenSocialMediaDb();
  if (!db) return Boolean(window.KP9_SERVER_MODE);
  return new Promise((resolve) => {
    try {
      const tx = db.transaction([GREEN_SOCIAL_MEDIA_STORE], 'readwrite');
      const store = tx.objectStore(GREEN_SOCIAL_MEDIA_STORE);
      store.delete(id);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    } catch (err) {
      resolve(false);
    }
  });
}

function normalizeSocialPost(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const reactionsRaw = raw.reactions && typeof raw.reactions === 'object' ? raw.reactions : {};
  const legacyRaw = (raw.legacyReactions && typeof raw.legacyReactions === 'object') ? raw.legacyReactions : null;
  const byActorRaw = (raw.reactionsByActor && typeof raw.reactionsByActor === 'object') ? raw.reactionsByActor : null;
  const reactionsByActor = {};
  if (byActorRaw) {
    Object.entries(byActorRaw).forEach(([k, val]) => {
      if (!k || !val || typeof val !== 'object') return;
      const t = val.type === 'heart' ? 'heart' : val.type === 'like' ? 'like' : null;
      if (!t) return;
      reactionsByActor[String(k)] = {
        type: t,
        name: String(val.name || ''),
        username: String(val.username || ''),
        updatedAt: String(val.updatedAt || '')
      };
    });
  } else if (raw.myReaction === 'like' || raw.myReaction === 'heart') {
    reactionsByActor.ADMIN = {
      type: raw.myReaction,
      name: 'Quản trị viên',
      username: 'ADMIN',
      updatedAt: String(raw.updatedAt || raw.createdAt || '')
    };
  }

  let legacyLike = legacyRaw ? Math.max(0, parseInt(legacyRaw.like, 10) || 0) : 0;
  let legacyHeart = legacyRaw ? Math.max(0, parseInt(legacyRaw.heart, 10) || 0) : 0;
  if (!byActorRaw && !legacyRaw) {
    const rawLike = Math.max(0, parseInt(reactionsRaw.like, 10) || 0);
    const rawHeart = Math.max(0, parseInt(reactionsRaw.heart, 10) || 0);
    legacyLike = Math.max(0, rawLike - (raw.myReaction === 'like' ? 1 : 0));
    legacyHeart = Math.max(0, rawHeart - (raw.myReaction === 'heart' ? 1 : 0));
  }

  let actorLike = 0;
  let actorHeart = 0;
  Object.values(reactionsByActor).forEach((entry) => {
    if (entry.type === 'like') actorLike += 1;
    else if (entry.type === 'heart') actorHeart += 1;
  });

  const commentsRaw = Array.isArray(raw.comments) ? raw.comments : [];
  const mediaRaw = Array.isArray(raw.media) ? raw.media : [];
  let loc = null;
  if (raw.location && typeof raw.location === 'object' && (raw.location.address || raw.location.name)) {
    loc = {
      name: String(raw.location.name || raw.location.address || ''),
      address: String(raw.location.address || raw.location.name || ''),
      lat: typeof raw.location.lat === 'number' ? raw.location.lat : null,
      lon: typeof raw.location.lon === 'number' ? raw.location.lon : null
    };
  }
  return {
    id: String(raw.id || `gs_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`),
    authorName: String(raw.authorName || 'Ban Chấp hành Chi đoàn – Chi hội KP9'),
    authorRole: String(raw.authorRole || 'Cán bộ Đoàn - Hội'),
    authorAvatar: raw.authorAvatar ? String(raw.authorAvatar) : '',
    authorAccountId: raw.authorAccountId ? String(raw.authorAccountId) : '',
    authorUsername: raw.authorUsername ? String(raw.authorUsername) : '',
    category: String(raw.category || 'Hoạt động Đoàn - Hội'),
    content: String(raw.content || ''),
    location: loc,
    media: mediaRaw
      .filter((m) => m && typeof m === 'object' && typeof m.mediaId === 'string' && m.mediaId.trim())
      .map((m) => ({
        mediaId: String(m.mediaId),
        mediaKind: m.mediaKind === 'video' ? 'video' : 'image',
        fileName: String(m.fileName || ''),
        mimeType: String(m.mimeType || ''),
        size: Number(m.size) || 0
      })),
    reactions: {
      like: legacyLike + actorLike,
      heart: legacyHeart + actorHeart
    },
    legacyReactions: {
      like: legacyLike,
      heart: legacyHeart
    },
    reactionsByActor,
    myReaction: raw.myReaction === 'like' || raw.myReaction === 'heart' ? raw.myReaction : null,
    comments: commentsRaw
      .filter((c) => c && typeof c === 'object' && String(c.text || '').trim())
      .map((c) => ({
        id: String(c.id || `gsc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`),
        authorName: String(c.authorName || 'Ban Chấp hành Chi đoàn – Chi hội KP9'),
        authorAccountId: c.authorAccountId ? String(c.authorAccountId) : '',
        authorUsername: c.authorUsername ? String(c.authorUsername) : '',
        text: String(c.text || ''),
        createdAt: String(c.createdAt || ''),
        updatedAt: c.updatedAt ? String(c.updatedAt) : ''
      })),
    createdAt: String(raw.createdAt || new Date().toISOString()),
    updatedAt: String(raw.updatedAt || raw.createdAt || new Date().toISOString())
  };
}

function readGreenSocialPosts() {
  const raw = readJsonLocalStorageSafe(GREEN_SOCIAL_POSTS_KEY, []);
  if (!Array.isArray(raw)) return [];
  return raw.map(normalizeSocialPost).filter(Boolean);
}

function saveGreenSocialPosts(posts) {
  try {
    localStorage.setItem(GREEN_SOCIAL_POSTS_KEY, JSON.stringify(posts));
    markLocalPublicDataUpdated();
    if (typeof window !== 'undefined' && window.KP9_SERVER_MODE && typeof scheduleServerCollectionSync === 'function') {
      scheduleServerCollectionSync('social_posts', posts);
    }
    return true;
  } catch (err) {
    showToast('Không thể lưu bài viết Nhật ký / Bảng tin hoạt động nội bộ vào localStorage.', 'error');
    return false;
  }
}

function populateSocialAuthorDatalist() {
  const listEl = document.getElementById('social-author-datalist');
  if (!listEl) return;
  const names = new Set(['Ban Chấp hành Chi đoàn – Chi hội KP9']);
  if (typeof doanMembers !== 'undefined' && Array.isArray(doanMembers)) {
    doanMembers.forEach((m) => {
      const nm = m && (m.name || m.fullName) ? String(m.name || m.fullName).trim() : '';
      if (nm) names.add(nm);
    });
  }
  if (typeof hoiMembers !== 'undefined' && Array.isArray(hoiMembers)) {
    hoiMembers.forEach((m) => {
      const nm = m && (m.name || m.fullName) ? String(m.name || m.fullName).trim() : '';
      if (nm) names.add(nm);
    });
  }
  listEl.innerHTML = Array.from(names)
    .map((n) => `<option value="${escapeHtml(n)}"></option>`)
    .join('');
}

function renderSocialEmojiGrid() {
  const grid = document.getElementById('social-emoji-grid');
  if (!grid || grid.dataset.rendered === '1') return;
  grid.dataset.rendered = '1';
  grid.innerHTML = GREEN_SOCIAL_EMOJIS.map(
    (em) => `<button type="button" class="gs-emoji-btn" onclick="insertSocialEmoji('${em}')">${em}</button>`
  ).join('');
}

function buildGoogleMapEmbedUrl(loc) {
  if (!loc) return '';
  if (typeof loc.lat === 'number' && typeof loc.lon === 'number') {
    return `https://maps.google.com/maps?q=${loc.lat},${loc.lon}&hl=vi&z=17&output=embed`;
  }
  const q = encodeURIComponent(loc.address || loc.name || 'Phường Phú Thọ, TP. Hồ Chí Minh');
  return `https://maps.google.com/maps?q=${q}&hl=vi&z=17&output=embed`;
}

function clearPendingSocialMediaState() {
  socialPendingMedia.forEach((item) => {
    if (item && item.previewUrl) {
      try {
        URL.revokeObjectURL(item.previewUrl);
      } catch (e) {
        // ignore
      }
    }
  });
  socialPendingMedia = [];
  socialRemovedMediaIds = [];
}

function openSocialPostModal(mode = 'add', postId = null, initialAction = null) {
  const modal = document.getElementById('social-post-modal');
  if (!modal) return;

  clearPendingSocialMediaState();
  populateSocialAuthorDatalist();
  renderSocialEmojiGrid();

  const titleEl = document.getElementById('social-post-modal-title');
  const modeEl = document.getElementById('social-post-mode');
  const editIdEl = document.getElementById('social-post-edit-id');
  const authorEl = document.getElementById('social-post-author');
  const catEl = document.getElementById('social-post-category');
  const contentEl = document.getElementById('social-post-content');
  const submitBtn = document.getElementById('btn-social-submit');
  const imgInput = document.getElementById('social-image-input');
  const vidInput = document.getElementById('social-video-input');
  const locSearch = document.getElementById('social-location-search');

  syncGreenSocialProfileUi();
  if (imgInput) imgInput.value = '';
  if (vidInput) vidInput.value = '';
  if (locSearch) locSearch.value = '';

  toggleSocialEmojiPicker(false);
  toggleSocialLocationPanel(false);
  socialDraftLocation = null;

  const isEdit = mode === 'edit' && Boolean(postId);
  const posts = readGreenSocialPosts();
  const existing = isEdit ? posts.find((p) => p.id === postId) : null;
  if (isEdit && existing && !isSocialItemOwnedByCurrentActor(existing)) {
    showToast('Bạn chỉ có thể chỉnh sửa bài viết do tài khoản của mình đăng.', 'warning');
    return;
  }

  if (isEdit && existing) {
    if (titleEl) titleEl.textContent = 'Chỉnh sửa bài viết';
    if (modeEl) modeEl.value = 'edit';
    if (editIdEl) editIdEl.value = existing.id;
    if (authorEl) {
      authorEl.value = existing.authorName;
      authorEl.readOnly = isUserPortalMode();
    }
    if (catEl) catEl.value = existing.category;
    if (contentEl) contentEl.value = existing.content || '';
    if (submitBtn) submitBtn.textContent = 'Lưu thay đổi';

    socialSelectedLocation = existing.location ? { ...existing.location } : null;
    renderSelectedLocationChip();

    existing.media.forEach((m, idx) => {
      const tempId = `ex_${idx}_${m.mediaId}`;
      socialPendingMedia.push({
        tempId,
        isExisting: true,
        mediaId: m.mediaId,
        kind: m.mediaKind,
        fileName: m.fileName,
        mimeType: m.mimeType,
        size: m.size,
        previewUrl: null
      });
    });
    renderSocialMediaPreviewGrid();

    // Tải blob cho media đang có để hiển thị xem trước
    socialPendingMedia.forEach(async (item) => {
      const rec = await getSocialMediaRecordFromDb(item.mediaId);
      if (!rec || !rec.blob) return;
      const stillPending = socialPendingMedia.find((p) => p.tempId === item.tempId);
      if (!stillPending) return;
      stillPending.previewUrl = URL.createObjectURL(rec.blob);
      renderSocialMediaPreviewGrid();
    });
  } else {
    const identity = getSocialActiveIdentity();
    if (titleEl) titleEl.textContent = 'Tạo bài viết';
    if (modeEl) modeEl.value = 'add';
    if (editIdEl) editIdEl.value = '';
    if (authorEl) {
      authorEl.value = identity.name;
      authorEl.readOnly = isUserPortalMode();
    }
    if (catEl) catEl.value = 'Hoạt động Đoàn - Hội';
    if (contentEl) contentEl.value = '';
    if (submitBtn) submitBtn.textContent = 'Đăng';

    socialSelectedLocation = null;
    renderSelectedLocationChip();
    renderSocialMediaPreviewGrid();
  }

  modal.classList.add('open');

  if (initialAction === 'emoji') {
    toggleSocialEmojiPicker(true);
  } else if (initialAction === 'location') {
    toggleSocialLocationPanel(true);
  } else if (initialAction === 'image') {
    setTimeout(() => triggerSocialImagePicker(), 80);
  } else if (initialAction === 'video') {
    setTimeout(() => triggerSocialVideoPicker(), 80);
  }
}

function closeSocialPostModal() {
  const modal = document.getElementById('social-post-modal');
  if (modal) modal.classList.remove('open');
  clearPendingSocialMediaState();
  socialSelectedLocation = null;
  socialDraftLocation = null;
  const mapFrame = document.getElementById('social-location-map-frame');
  if (mapFrame) mapFrame.removeAttribute('src');
  const mapWrap = document.getElementById('social-location-map-wrap');
  if (mapWrap) mapWrap.style.display = 'none';
}

function triggerSocialImagePicker() {
  document.getElementById('social-image-input')?.click();
}

function triggerSocialVideoPicker() {
  document.getElementById('social-video-input')?.click();
}

function toggleSocialEmojiPicker(forceState) {
  const panel = document.getElementById('social-emoji-picker');
  const btn = document.getElementById('btn-social-toggle-emoji');
  if (!panel) return;
  const shouldOpen = typeof forceState === 'boolean' ? forceState : panel.style.display === 'none';
  panel.style.display = shouldOpen ? 'flex' : 'none';
  if (btn) btn.classList.toggle('active', shouldOpen);
  if (shouldOpen) {
    renderSocialEmojiGrid();
    toggleSocialLocationPanel(false);
  }
}

function insertSocialEmoji(emoji) {
  const textarea = document.getElementById('social-post-content');
  if (!textarea) return;
  const start = typeof textarea.selectionStart === 'number' ? textarea.selectionStart : textarea.value.length;
  const end = typeof textarea.selectionEnd === 'number' ? textarea.selectionEnd : textarea.value.length;
  const before = textarea.value.slice(0, start);
  const after = textarea.value.slice(end);
  textarea.value = `${before}${emoji}${after}`;
  const nextPos = start + emoji.length;
  textarea.focus();
  try {
    textarea.setSelectionRange(nextPos, nextPos);
  } catch (e) {
    // ignore
  }
}

function toggleSocialLocationPanel(forceState) {
  const panel = document.getElementById('social-location-panel');
  const btn = document.getElementById('btn-social-toggle-location');
  if (!panel) return;
  const shouldOpen = typeof forceState === 'boolean' ? forceState : panel.style.display === 'none';
  panel.style.display = shouldOpen ? 'flex' : 'none';
  if (btn) btn.classList.toggle('active', shouldOpen);
  if (shouldOpen) {
    toggleSocialEmojiPicker(false);
    renderSocialLocationResults(GREEN_SOCIAL_DEFAULT_LOCATIONS);
    if (socialSelectedLocation) {
      previewSocialLocation(socialSelectedLocation);
    }
  }
}

function renderSocialLocationResults(items) {
  const box = document.getElementById('social-location-results');
  if (!box) return;
  socialLocationSearchResults = Array.isArray(items) ? items : [];
  if (socialLocationSearchResults.length === 0) {
    box.innerHTML = `<div style="font-size:12.5px;color:var(--text-muted);padding:6px;">Không tìm thấy địa điểm khớp. Thử từ khóa khác hoặc bấm "Vị trí hiện tại".</div>`;
    return;
  }
  box.innerHTML = socialLocationSearchResults
    .map((loc, idx) => {
      const isSelected =
        socialDraftLocation && socialDraftLocation.address === loc.address ? ' selected' : '';
      return `
        <button type="button" class="gs-location-item${isSelected}" onclick="selectSocialLocationCandidate(${idx})">
          <span>📍</span>
          <span>
            <strong>${escapeHtml(loc.name)}</strong><br />
            <span style="color:var(--text-muted);font-size:11.5px;">${escapeHtml(loc.address)}</span>
          </span>
        </button>
      `;
    })
    .join('');
}

function selectSocialLocationCandidate(index) {
  const loc = socialLocationSearchResults[index];
  if (!loc) return;
  previewSocialLocation(loc);
  renderSocialLocationResults(socialLocationSearchResults);
}

function previewSocialLocation(loc) {
  if (!loc) return;
  socialDraftLocation = { ...loc };
  const mapWrap = document.getElementById('social-location-map-wrap');
  const mapFrame = document.getElementById('social-location-map-frame');
  const previewLabel = document.getElementById('social-location-preview-label');

  if (mapWrap) mapWrap.style.display = 'flex';
  if (mapFrame) mapFrame.src = buildGoogleMapEmbedUrl(socialDraftLocation);
  if (previewLabel) {
    const coordText =
      typeof loc.lat === 'number' && typeof loc.lon === 'number'
        ? ` (${loc.lat.toFixed(5)}, ${loc.lon.toFixed(5)})`
        : '';
    previewLabel.textContent = `📍 ${loc.address}${coordText}`;
  }
}

function confirmSocialLocation() {
  if (!socialDraftLocation) {
    showToast('Vui lòng chọn một địa điểm trên danh sách trước.', 'warning');
    return;
  }
  socialSelectedLocation = { ...socialDraftLocation };
  renderSelectedLocationChip();
  toggleSocialLocationPanel(false);
  showToast('Đã gắn vị trí vào bài viết.', 'success');
}

function clearSocialLocation() {
  socialSelectedLocation = null;
  renderSelectedLocationChip();
}

function renderSelectedLocationChip() {
  const chip = document.getElementById('social-selected-location-chip');
  const textEl = document.getElementById('social-selected-location-text');
  if (!chip || !textEl) return;
  if (!socialSelectedLocation) {
    chip.style.display = 'none';
    textEl.textContent = '';
    return;
  }
  chip.style.display = 'flex';
  textEl.textContent = `📍 Đang tại ${socialSelectedLocation.address || socialSelectedLocation.name}`;
}

async function searchSocialLocation() {
  const query = (document.getElementById('social-location-search')?.value || '').trim();
  const box = document.getElementById('social-location-results');
  if (!query) {
    renderSocialLocationResults(GREEN_SOCIAL_DEFAULT_LOCATIONS);
    return;
  }

  if (box) {
    box.innerHTML = `<div style="font-size:12.5px;color:var(--text-muted);padding:6px;">Đang tra cứu địa chỉ chính xác từ bản đồ...</div>`;
  }

  const localMatches = GREEN_SOCIAL_DEFAULT_LOCATIONS.filter(
    (loc) =>
      loc.name.toLowerCase().includes(query.toLowerCase()) ||
      loc.address.toLowerCase().includes(query.toLowerCase())
  );

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&countrycodes=vn&limit=5&addressdetails=1&q=${encodeURIComponent(query)}`;
    const resp = await fetch(url, {
      headers: { 'Accept-Language': 'vi' },
      signal: controller.signal
    });
    clearTimeout(timer);

    if (resp.ok) {
      const data = await resp.json();
      if (Array.isArray(data) && data.length > 0) {
        const mapped = data.map((row) => ({
          name: String(row.name || row.display_name.split(',')[0] || query).trim(),
          address: String(row.display_name || query).trim(),
          lat: parseFloat(row.lat),
          lon: parseFloat(row.lon)
        }));
        renderSocialLocationResults(mapped);
        previewSocialLocation(mapped[0]);
        return;
      }
    }
  } catch (err) {
    // fallback xuống kết quả cục bộ / bản đồ truy vấn trực tiếp bên dưới
  }

  const fallbackList =
    localMatches.length > 0
      ? localMatches
      : [{ name: query, address: query, lat: null, lon: null }];
  renderSocialLocationResults(fallbackList);
  previewSocialLocation(fallbackList[0]);
}

function useCurrentBrowserLocation() {
  if (!navigator.geolocation) {
    showToast('Trình duyệt không hỗ trợ định vị GPS.', 'warning');
    return;
  }
  const box = document.getElementById('social-location-results');
  if (box) {
    box.innerHTML = `<div style="font-size:12.5px;color:var(--text-muted);padding:6px;">Đang lấy tọa độ vị trí hiện tại...</div>`;
  }
  navigator.geolocation.getCurrentPosition(
    async (pos) => {
      const lat = pos.coords.latitude;
      const lon = pos.coords.longitude;
      let resolved = {
        name: 'Vị trí hiện tại của bạn',
        address: `Tọa độ ${lat.toFixed(5)}, ${lon.toFixed(5)}`,
        lat,
        lon
      };

      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 5000);
        const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}&accept-language=vi`;
        const resp = await fetch(url, { signal: controller.signal });
        clearTimeout(timer);
        if (resp.ok) {
          const data = await resp.json();
          if (data && data.display_name) {
            resolved = {
              name: String(data.name || data.display_name.split(',')[0] || 'Vị trí hiện tại'),
              address: String(data.display_name),
              lat,
              lon
            };
          }
        }
      } catch (e) {
        // giữ nguyên tọa độ GPS
      }

      renderSocialLocationResults([resolved]);
      previewSocialLocation(resolved);
    },
    () => {
      showToast('Không thể truy cập vị trí hiện tại. Bạn có thể tìm địa chỉ thủ công.', 'warning');
      renderSocialLocationResults(GREEN_SOCIAL_DEFAULT_LOCATIONS);
    },
    { enableHighAccuracy: true, timeout: 8000 }
  );
}

async function detectSocialImageOrVideoFile(file, expectedKind) {
  if (!file) return { valid: false, reason: 'Chưa chọn tệp.' };
  if (file.size <= 0) return { valid: false, reason: 'Tệp trống (0 byte).' };
  if (file.size >= GREEN_SOCIAL_MAX_FILE_BYTES) {
    return { valid: false, reason: `Tệp "${file.name}" vượt quá giới hạn dưới 100 MB.` };
  }

  let headerBytes = new Uint8Array(0);
  try {
    headerBytes = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  } catch (e) {
    headerBytes = new Uint8Array(0);
  }
  const startsWith = (arr) =>
    arr.length <= headerBytes.length && arr.every((b, idx) => headerBytes[idx] === b);

  const isPng = startsWith([0x89, 0x50, 0x4e, 0x47]);
  const isJpg = startsWith([0xff, 0xd8, 0xff]);
  const isGif = startsWith([0x47, 0x49, 0x46, 0x38]);
  const isBmp = startsWith([0x42, 0x4d]);
  const isRiff = startsWith([0x52, 0x49, 0x46, 0x46]);
  const isWebp =
    isRiff &&
    headerBytes.length >= 12 &&
    headerBytes[8] === 0x57 &&
    headerBytes[9] === 0x45 &&
    headerBytes[10] === 0x42 &&
    headerBytes[11] === 0x50;

  const isFtyp =
    headerBytes.length >= 8 &&
    headerBytes[4] === 0x66 &&
    headerBytes[5] === 0x74 &&
    headerBytes[6] === 0x79 &&
    headerBytes[7] === 0x70;
  const isEbml = startsWith([0x1a, 0x45, 0xdf, 0xa3]);
  const isAvi =
    isRiff &&
    headerBytes.length >= 12 &&
    headerBytes[8] === 0x41 &&
    headerBytes[9] === 0x56 &&
    headerBytes[10] === 0x49 &&
    headerBytes[11] === 0x20;
  const isOgg = startsWith([0x4f, 0x67, 0x67, 0x53]);

  const mime = String(file.type || '').toLowerCase();
  const ext = String(file.name || '').toLowerCase();
  const isImage = isPng || isJpg || isGif || isWebp || isBmp || mime.startsWith('image/');
  const isVideo =
    isFtyp ||
    isEbml ||
    isAvi ||
    isOgg ||
    mime.startsWith('video/') ||
    /\.(mp4|webm|mov|m4v|ogv|avi)$/i.test(ext);

  if (expectedKind === 'image' && isImage) {
    return { valid: true, kind: 'image', mimeType: mime || 'image/jpeg' };
  }
  if (expectedKind === 'video' && isVideo) {
    return { valid: true, kind: 'video', mimeType: mime || 'video/mp4' };
  }

  return {
    valid: false,
    reason:
      expectedKind === 'video'
        ? `Tệp "${file.name}" không phải định dạng video clip hợp lệ (MP4, WEBM, MOV).`
        : `Tệp "${file.name}" không phải định dạng ảnh hợp lệ (JPG, PNG, WEBP, GIF).`
  };
}

async function handleSocialMediaFilesSelect(inputEl, expectedKind) {
  const files = inputEl && inputEl.files ? Array.from(inputEl.files) : [];
  if (files.length === 0) return;

  let added = 0;
  for (const file of files) {
    const check = await detectSocialImageOrVideoFile(file, expectedKind);
    if (!check.valid) {
      showToast(check.reason, 'error');
      continue;
    }
    const previewUrl = URL.createObjectURL(file);
    socialPendingMedia.push({
      tempId: `new_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      isExisting: false,
      file,
      kind: check.kind,
      fileName: file.name,
      mimeType: check.mimeType,
      size: file.size,
      previewUrl
    });
    added += 1;
  }

  if (inputEl) inputEl.value = '';
  if (added > 0) {
    renderSocialMediaPreviewGrid();
  }
}

function removeSocialPendingMedia(tempId) {
  const idx = socialPendingMedia.findIndex((item) => item.tempId === tempId);
  if (idx === -1) return;
  const [removed] = socialPendingMedia.splice(idx, 1);
  if (removed.isExisting && removed.mediaId) {
    socialRemovedMediaIds.push(removed.mediaId);
  }
  if (removed.previewUrl) {
    try {
      URL.revokeObjectURL(removed.previewUrl);
    } catch (e) {
      // ignore
    }
  }
  renderSocialMediaPreviewGrid();
}

function renderSocialMediaPreviewGrid() {
  const box = document.getElementById('social-post-media-preview');
  if (!box) return;
  if (socialPendingMedia.length === 0) {
    box.style.display = 'none';
    box.innerHTML = '';
    return;
  }
  box.style.display = 'grid';
  box.innerHTML = socialPendingMedia
    .map((item) => {
      const mediaTag =
        item.kind === 'video'
          ? item.previewUrl
            ? `<video src="${item.previewUrl}" controls playsinline></video>`
            : `<div style="padding:18px;font-size:12px;color:var(--text-muted);">🎬 ${escapeHtml(item.fileName)}</div>`
          : item.previewUrl
            ? `<img src="${item.previewUrl}" alt="${escapeHtml(item.fileName)}" />`
            : `<div style="padding:18px;font-size:12px;color:var(--text-muted);">🖼️ Đang tải ảnh...</div>`;
      return `
        <div class="gs-media-preview-item">
          ${mediaTag}
          <button type="button" class="gs-media-remove-btn" onclick="removeSocialPendingMedia('${escapeHtml(item.tempId)}')" title="Xóa tệp này">✕</button>
        </div>
      `;
    })
    .join('');
}

async function handleSocialPostSubmit(event) {
  if (event) event.preventDefault();

  const mode = document.getElementById('social-post-mode')?.value || 'add';
  const editId = document.getElementById('social-post-edit-id')?.value || '';
  const identity = getSocialActiveIdentity();
  const authorName = isUserPortalMode()
    ? identity.name
    : (document.getElementById('social-post-author')?.value || '').trim();
  const authorRole = '';
  const category = document.getElementById('social-post-category')?.value || 'Hoạt động Đoàn - Hội';
  const content = (document.getElementById('social-post-content')?.value || '').trim();
  const submitBtn = document.getElementById('btn-social-submit');

  if (!authorName) {
    showToast('Vui lòng nhập tên người đăng bài.', 'warning');
    return;
  }
  if (!content && socialPendingMedia.length === 0 && !socialSelectedLocation) {
    showToast('Vui lòng nhập nội dung, thêm ảnh/video hoặc gắn vị trí cho bài đăng.', 'warning');
    return;
  }

  if (submitBtn) submitBtn.disabled = true;

  const savedNewMediaIds = [];
  try {
    const finalMediaList = [];
    for (const item of socialPendingMedia) {
      if (item.isExisting && item.mediaId) {
        finalMediaList.push({
          mediaId: item.mediaId,
          mediaKind: item.kind,
          fileName: item.fileName,
          mimeType: item.mimeType,
          size: item.size
        });
      } else if (item.file) {
        const mediaId = `gsm_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
        await saveSocialMediaBlobToDb(mediaId, item.file, {
          fileName: item.fileName,
          mimeType: item.mimeType,
          size: item.size,
          mediaKind: item.kind
        });
        savedNewMediaIds.push(mediaId);
        finalMediaList.push({
          mediaId,
          mediaKind: item.kind,
          fileName: item.fileName,
          mimeType: item.mimeType,
          size: item.size
        });
      }
    }

    const posts = readGreenSocialPosts();
    const nowIso = new Date().toISOString();

    if (mode === 'edit' && editId) {
      const idx = posts.findIndex((p) => p.id === editId);
      if (idx === -1) {
        showToast('Không tìm thấy bài viết cần chỉnh sửa.', 'error');
        return;
      }
      if (!isSocialItemOwnedByCurrentActor(posts[idx])) {
        showToast('Bạn chỉ có thể chỉnh sửa bài viết do tài khoản của mình đăng.', 'warning');
        return;
      }
      posts[idx] = {
        ...posts[idx],
        authorName,
        authorRole,
        category,
        content,
        location: socialSelectedLocation ? { ...socialSelectedLocation } : null,
        media: finalMediaList,
        updatedAt: nowIso
      };
      if (!saveGreenSocialPosts(posts)) {
        for (const id of savedNewMediaIds) await deleteSocialMediaBlobFromDb(id);
        return;
      }
      for (const oldId of socialRemovedMediaIds) {
        await deleteSocialMediaBlobFromDb(oldId);
      }
      closeSocialPostModal();
      renderGreenSocialFeed();
      showToast('Đã cập nhật bài viết trên Nhật ký / Bảng tin hoạt động nội bộ.', 'success');
    } else {
      const newPost = {
        id: `gs_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        authorName,
        authorRole,
        authorAvatar: identity.avatarRef || '',
        authorAccountId: identity.accountId || '',
        authorUsername: identity.username || '',
        category,
        content,
        location: socialSelectedLocation ? { ...socialSelectedLocation } : null,
        media: finalMediaList,
        reactions: { like: 0, heart: 0 },
        myReaction: null,
        comments: [],
        createdAt: nowIso,
        updatedAt: nowIso
      };
      posts.unshift(newPost);
      if (!saveGreenSocialPosts(posts)) {
        for (const id of savedNewMediaIds) await deleteSocialMediaBlobFromDb(id);
        return;
      }
      closeSocialPostModal();
      renderGreenSocialFeed();
      showToast('Đã đăng bài lên Nhật ký / Bảng tin hoạt động nội bộ!', 'success');
    }
  } catch (err) {
    for (const id of savedNewMediaIds) {
      await deleteSocialMediaBlobFromDb(id);
    }
    showToast(err?.message || 'Lỗi khi lưu bài viết.', 'error');
  } finally {
    if (submitBtn) submitBtn.disabled = false;
  }
}

async function deleteSocialPost(postId) {
  const posts = readGreenSocialPosts();
  const target = posts.find((p) => p.id === postId);
  if (!target) return;
  if (!isSocialItemOwnedByCurrentActor(target)) {
    showToast('Bạn chỉ có thể xóa bài viết do tài khoản của mình đăng.', 'warning');
    return;
  }

  if (!window.confirm('Bạn có chắc muốn xóa bài đăng này khỏi Nhật ký / Bảng tin hoạt động nội bộ?')) return;

  const nextPosts = posts.filter((p) => p.id !== postId);
  if (!saveGreenSocialPosts(nextPosts)) return;

  for (const m of target.media) {
    if (m && m.mediaId) {
      await deleteSocialMediaBlobFromDb(m.mediaId);
    }
  }

  renderGreenSocialFeed();
  showToast('Đã xóa bài đăng.', 'success');
}

function setSocialCategoryFilter(category, btnEl) {
  socialCategoryFilter = category || 'ALL';
  document
    .querySelectorAll('#social-category-filter-chips .act-level-chip')
    .forEach((b) => b.classList.remove('active'));
  if (btnEl) btnEl.classList.add('active');
  renderGreenSocialFeed();
}

function getSocialReactionActorKey() {
  if (!isUserPortalMode()) return 'ADMIN';
  const id = getSocialActiveIdentity();
  if (id.accountId) return `u:${id.accountId}`;
  if (id.username) return `un:${id.username.toLowerCase()}`;
  return 'USER_ANON';
}

function getSocialActorReaction(post) {
  if (!post || !post.reactionsByActor) return null;
  const actorKey = getSocialReactionActorKey();
  return post.reactionsByActor[actorKey]?.type || null;
}

function recomputeSocialPostReactions(post) {
  const legacyLike = Math.max(0, parseInt(post.legacyReactions?.like, 10) || 0);
  const legacyHeart = Math.max(0, parseInt(post.legacyReactions?.heart, 10) || 0);
  let actorLike = 0;
  let actorHeart = 0;
  Object.values(post.reactionsByActor || {}).forEach((entry) => {
    if (entry?.type === 'like') actorLike += 1;
    else if (entry?.type === 'heart') actorHeart += 1;
  });
  post.reactions = {
    like: legacyLike + actorLike,
    heart: legacyHeart + actorHeart
  };
}

function toggleSocialReaction(postId, reactionType = null) {
  const posts = readGreenSocialPosts();
  const idx = posts.findIndex((p) => p.id === postId);
  if (idx === -1) return;

  const post = posts[idx];
  if (!post.reactionsByActor || typeof post.reactionsByActor !== 'object') {
    post.reactionsByActor = {};
  }
  const actorKey = getSocialReactionActorKey();
  const identity = getSocialActiveIdentity();
  const prev = post.reactionsByActor[actorKey]?.type || null;
  const nowIso = new Date().toISOString();

  if (!reactionType) {
    // Bấm trực tiếp vào nút chính: nếu đã thả thì bỏ thả, chưa thả thì mặc định Thích
    if (prev) {
      delete post.reactionsByActor[actorKey];
    } else {
      post.reactionsByActor[actorKey] = {
        type: 'like',
        name: identity.name,
        username: identity.username,
        updatedAt: nowIso
      };
    }
  } else if (reactionType === 'like' || reactionType === 'heart') {
    if (prev === reactionType) {
      delete post.reactionsByActor[actorKey];
    } else {
      post.reactionsByActor[actorKey] = {
        type: reactionType,
        name: identity.name,
        username: identity.username,
        updatedAt: nowIso
      };
    }
  }

  recomputeSocialPostReactions(post);
  post.myReaction = getSocialActorReaction(post);
  posts[idx] = post;
  saveGreenSocialPosts(posts);
  renderGreenSocialFeed();
}

function focusSocialCommentInput(postId) {
  const input = document.getElementById(`gs-comment-text-${postId}`);
  if (input) {
    input.focus();
    input.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}

function handleSocialCommentSubmit(event, postId) {
  if (event) event.preventDefault();
  const textEl = document.getElementById(`gs-comment-text-${postId}`);
  const text = (textEl?.value || '').trim();
  if (!text) {
    showToast('Vui lòng nhập nội dung bình luận.', 'warning');
    return;
  }
  const identity = getSocialActiveIdentity();
  const authorName = identity.name;

  const posts = readGreenSocialPosts();
  const idx = posts.findIndex((p) => p.id === postId);
  if (idx === -1) return;

  posts[idx].comments.push({
    id: `gsc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    authorName,
    authorAccountId: identity.accountId || '',
    authorUsername: identity.username || '',
    text,
    createdAt: new Date().toISOString()
  });

  saveGreenSocialPosts(posts);
  renderGreenSocialFeed();
}

function startEditSocialComment(postId, commentId) {
  const posts = readGreenSocialPosts();
  const targetPost = posts.find((p) => p.id === postId);
  const targetComment = targetPost?.comments?.find((c) => c.id === commentId);
  if (targetComment && !isSocialItemOwnedByCurrentActor(targetComment)) {
    showToast('Bạn chỉ có thể sửa bình luận của chính mình.', 'warning');
    return;
  }
  editingSocialComment = { postId, commentId };
  renderGreenSocialFeed();
  const input = document.getElementById(`gs-comment-edit-input-${commentId}`);
  if (input) {
    input.focus();
    const len = input.value.length;
    try {
      input.setSelectionRange(len, len);
    } catch (e) {
      // ignore
    }
  }
}

function cancelEditSocialComment() {
  editingSocialComment = { postId: null, commentId: null };
  renderGreenSocialFeed();
}

function saveEditedSocialComment(event, postId, commentId) {
  if (event) event.preventDefault();
  const input = document.getElementById(`gs-comment-edit-input-${commentId}`);
  const nextText = (input?.value || '').trim();
  if (!nextText) {
    showToast('Vui lòng nhập nội dung bình luận.', 'warning');
    return;
  }

  const posts = readGreenSocialPosts();
  const postIdx = posts.findIndex((p) => p.id === postId);
  if (postIdx === -1) return;

  const commentIdx = posts[postIdx].comments.findIndex((c) => c.id === commentId);
  if (commentIdx === -1) return;

  posts[postIdx].comments[commentIdx].text = nextText;
  posts[postIdx].comments[commentIdx].updatedAt = new Date().toISOString();
  editingSocialComment = { postId: null, commentId: null };
  saveGreenSocialPosts(posts);
  renderGreenSocialFeed();
  showToast('Đã cập nhật bình luận.', 'success');
}

function deleteSocialComment(postId, commentId) {
  const posts = readGreenSocialPosts();
  const idx = posts.findIndex((p) => p.id === postId);
  if (idx === -1) return;
  const targetComment = posts[idx].comments.find((c) => c.id === commentId);
  if (targetComment && !isSocialItemOwnedByCurrentActor(targetComment)) {
    showToast('Bạn chỉ có thể xóa bình luận của chính mình.', 'warning');
    return;
  }
  if (!window.confirm('Bạn chắc chắn xóa ?')) return;

  if (editingSocialComment.postId === postId && editingSocialComment.commentId === commentId) {
    editingSocialComment = { postId: null, commentId: null };
  }
  posts[idx].comments = posts[idx].comments.filter((c) => c.id !== commentId);
  saveGreenSocialPosts(posts);
  renderGreenSocialFeed();
  showToast('Đã xóa bình luận.', 'success');
}

function renderGreenSocialFeed() {
  syncGreenSocialProfileUi();
  const profile = readGreenSocialProfile();
  const profileAvatarSrc = getGreenSocialAvatarSrc(profile);
  const allPosts = readGreenSocialPosts();
  const navBadge = document.getElementById('nav-count-social');
  if (navBadge) navBadge.textContent = String(allPosts.length);

  const totalReactions = allPosts.reduce(
    (sum, p) => sum + (p.reactions.like || 0) + (p.reactions.heart || 0),
    0
  );
  const totalComments = allPosts.reduce((sum, p) => sum + p.comments.length, 0);

  const statsEl = document.getElementById('stats-social');
  if (statsEl) {
    statsEl.innerHTML = `
      <div class="stat-card">
        <div class="stat-icon green">🌿</div>
        <div>
          <div class="stat-label">Tổng bài đăng</div>
          <div class="stat-value">${allPosts.length}</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon blue">👍</div>
        <div>
          <div class="stat-label">Lượt Thích &amp; Tim</div>
          <div class="stat-value">${totalReactions}</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon amber">💬</div>
        <div>
          <div class="stat-label">Lượt bình luận</div>
          <div class="stat-value">${totalComments}</div>
        </div>
      </div>
    `;
  }

  const feedEl = document.getElementById('social-posts-feed');
  if (!feedEl) return;

  const query = (document.getElementById('social-search-input')?.value || '').trim().toLowerCase();
  const filtered = allPosts.filter((p) => {
    const matchCat = socialCategoryFilter === 'ALL' || p.category === socialCategoryFilter;
    if (!matchCat) return false;
    if (!query) return true;
    const hay = [
      p.authorName,
      p.authorRole,
      p.category,
      p.content,
      p.location?.address || '',
      p.location?.name || ''
    ]
      .join(' ')
      .toLowerCase();
    return hay.includes(query);
  });

  revokeSocialUrlList(activeSocialFeedUrls);
  const currentToken = ++socialFeedRenderToken;

  if (filtered.length === 0) {
    feedEl.innerHTML = `
      <div class="empty-state" style="background:#ffffff;border-radius:14px;padding:38px 20px;border:1px dashed var(--border-strong);">
        <div style="font-size:38px;margin-bottom:8px;">🌿</div>
        <p style="font-weight:800;font-size:15px;color:var(--text-main);">
          ${allPosts.length === 0 ? 'Chưa có bài viết nào trong Nhật ký / Bảng tin hoạt động nội bộ' : 'Không tìm thấy bài viết phù hợp bộ lọc'}
        </p>
        <p style="color:var(--text-muted);font-size:13px;margin:6px 0 14px;">
          ${allPosts.length === 0 ? 'Đoàn viên hoặc Cán bộ Đoàn – Hội hãy chia sẻ ảnh, video clip và thông tin hoạt động đầu tiên!' : 'Hãy thử đổi chủ đề hoặc từ khóa tìm kiếm.'}
        </p>
        ${allPosts.length === 0 ? '<button type="button" class="btn btn-primary" onclick="openSocialPostModal(\'add\')">+ Tạo bài viết đầu tiên</button>' : ''}
      </div>
    `;
    return;
  }

  const mediaToHydrate = [];

  feedEl.innerHTML = filtered
    .map((post) => {
      const timeLabel = formatSocialTimestamp(post.createdAt);
      const isEdited = post.updatedAt && post.updatedAt !== post.createdAt;
      const locInline = post.location
        ? `<span class="gs-post-location-inline"> — đang tại ${escapeHtml(post.location.name || post.location.address)}</span>`
        : '';

      const locBoxHtml = post.location
        ? (() => {
            const mapHref =
              typeof post.location.lat === 'number' && typeof post.location.lon === 'number'
                ? `https://www.google.com/maps/search/?api=1&query=${post.location.lat},${post.location.lon}`
                : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(post.location.address || post.location.name)}`;
            return `
              <div class="gs-post-location-box">
                <span>📍 <strong>Vị trí:</strong> ${escapeHtml(post.location.address || post.location.name)}</span>
                <a href="${mapHref}" target="_blank" rel="noopener noreferrer" style="font-weight:700;color:#059669;">Xem trên bản đồ ↗</a>
              </div>
            `;
          })()
        : '';

      let mediaHtml = '';
      if (post.media.length === 1) {
        const m = post.media[0];
        mediaToHydrate.push({ postId: post.id, mediaId: m.mediaId, mediaKind: m.mediaKind, fileName: m.fileName });
        mediaHtml = `
          <div class="gs-post-media-grid single">
            <div class="gs-post-media-single-frame" data-gs-media-slot="${escapeHtml(m.mediaId)}">
              <div style="padding:28px;color:var(--text-muted);font-size:12.5px;">Đang tải tệp phương tiện...</div>
            </div>
          </div>
        `;
      } else if (post.media.length > 1) {
        mediaHtml = `
          <div class="gs-post-media-grid multi">
            ${post.media
              .map((m) => {
                mediaToHydrate.push({ postId: post.id, mediaId: m.mediaId, mediaKind: m.mediaKind, fileName: m.fileName });
                return `
                  <div class="gs-post-media-tile" data-gs-media-slot="${escapeHtml(m.mediaId)}">
                    <div style="padding:20px;color:var(--text-muted);font-size:12px;">Đang tải...</div>
                  </div>
                `;
              })
              .join('')}
          </div>
        `;
      }

      const likeCount = post.reactions.like || 0;
      const heartCount = post.reactions.heart || 0;
      const totalReacts = likeCount + heartCount;
      const actorReaction = getSocialActorReaction(post);
      const reactSummaryParts = [];
      if (likeCount > 0) reactSummaryParts.push(`👍 ${likeCount} Thích`);
      if (heartCount > 0) reactSummaryParts.push(`❤️ ${heartCount} Tim`);
      const reactSummaryText = reactSummaryParts.length > 0
        ? `${reactSummaryParts.join(' · ')} (Tổng: ${totalReacts})`
        : 'Chưa có lượt thích / tim';
      const reactTooltip = reactSummaryParts.length > 0
        ? reactSummaryParts.join(' · ')
        : 'Chưa có tài khoản nào thả cảm xúc';

      const mainBtnClass =
        actorReaction === 'heart'
          ? 'gs-interact-btn reacted-heart'
          : actorReaction === 'like'
            ? 'gs-interact-btn reacted-like'
            : 'gs-interact-btn';
      const mainBtnLabel =
        actorReaction === 'heart'
          ? '❤️ Yêu thích'
          : actorReaction === 'like'
            ? '👍 Đã thích'
            : '👍 Thích';
      const reactionStackHtml = (likeCount > 0 || heartCount > 0)
        ? `
          <div class="gs-user-fb-right" title="${escapeHtml(reactTooltip)}">
            ${likeCount > 0 ? `<span class="gs-react-stack-badge like">👍</span>` : ''}
            ${heartCount > 0 ? `<span class="gs-react-stack-badge heart">❤️</span>` : ''}
          </div>
        `
        : '';

      const commentsHtml = post.comments
        .map((c) => {
          const isEditing =
            editingSocialComment.postId === post.id && editingSocialComment.commentId === c.id;
          if (isEditing) {
            return `
              <div class="gs-comment-item">
                <form class="gs-comment-form" style="flex:1;" onsubmit="saveEditedSocialComment(event, '${escapeHtml(post.id)}', '${escapeHtml(c.id)}')">
                  <input type="text" id="gs-comment-edit-input-${escapeHtml(c.id)}" class="gs-comment-text-input" value="${escapeHtml(c.text)}" />
                  <button type="submit" class="btn btn-primary btn-xs">Lưu</button>
                  <button type="button" class="btn btn-outline btn-xs" onclick="cancelEditSocialComment()">Hủy</button>
                </form>
              </div>
            `;
          }
          const commentEditedTag = c.updatedAt ? ' · Đã chỉnh sửa' : '';
          const canManageComment = isSocialItemOwnedByCurrentActor(c);
          return `
            <div class="gs-comment-item">
              <div class="gs-comment-bubble">
                <div>
                  <span class="gs-comment-author">${escapeHtml(c.authorName)}</span>
                  <span>${escapeHtml(c.text)}</span>
                </div>
                <div class="gs-comment-time">${escapeHtml(formatSocialTimestamp(c.createdAt))}${commentEditedTag}</div>
              </div>
              ${canManageComment ? `
              <div style="display:flex; gap:4px; flex-shrink:0;">
                <button type="button" class="btn btn-xs btn-warning" onclick="startEditSocialComment('${escapeHtml(post.id)}', '${escapeHtml(c.id)}')" title="Sửa bình luận">✎</button>
                <button type="button" class="btn btn-xs btn-outline" onclick="deleteSocialComment('${escapeHtml(post.id)}', '${escapeHtml(c.id)}')" title="Xóa bình luận">✕</button>
              </div>
              ` : ''}
            </div>
          `;
        })
        .join('');

      const postAvatarSrc = post.authorAvatar
        ? resolveKp9AssetPath(post.authorAvatar, profileAvatarSrc)
        : profileAvatarSrc;
      const canManagePost = isSocialItemOwnedByCurrentActor(post);
      return `
        <article class="gs-post-card" data-post-id="${escapeHtml(post.id)}">
          <div class="gs-post-header">
            <div class="gs-post-author-info">
              <div class="gs-post-avatar">
                <img src="${escapeHtml(postAvatarSrc)}" onerror="this.src='assets/images/Huy_Hieu_Doan.png'" alt="Avatar" />
              </div>
              <div style="min-width:0;">
                <div class="gs-post-author-name">${escapeHtml(post.authorName)}${locInline}</div>
                <div class="gs-post-subline">
                  <span class="gs-badge-cat">${escapeHtml(post.category)}</span>
                  <span>${escapeHtml(timeLabel)}${isEdited ? ' · Đã chỉnh sửa' : ''}</span>
                </div>
              </div>
            </div>
            ${canManagePost ? `
            <div class="gs-post-crud">
              <button type="button" class="btn btn-xs btn-warning" onclick="openSocialPostModal('edit', '${escapeHtml(post.id)}')" title="Chỉnh sửa bài đăng">✎ Sửa</button>
              <button type="button" class="btn btn-xs btn-danger" onclick="deleteSocialPost('${escapeHtml(post.id)}')" title="Xóa bài đăng">🗑 Xóa</button>
            </div>
            ` : ''}
          </div>

          ${post.content ? `<div class="gs-post-content">${escapeHtml(post.content)}</div>` : ''}
          ${locBoxHtml}
          ${mediaHtml}

          ${isUserPortalMode() ? `
          <div class="gs-user-fb-bar">
            <div class="gs-user-fb-left">
              <div class="gs-reaction-wrap gs-reaction-wrap-inline">
                <div class="gs-reaction-popover" role="group" aria-label="Chọn cảm xúc">
                  <button type="button" class="gs-react-choice" onclick="toggleSocialReaction('${escapeHtml(post.id)}', 'like')">👍 Thích</button>
                  <button type="button" class="gs-react-choice" onclick="toggleSocialReaction('${escapeHtml(post.id)}', 'heart')">❤️ Tim</button>
                </div>
                <button type="button" class="gs-fb-action-pill ${actorReaction === 'heart' ? 'reacted-heart' : actorReaction === 'like' ? 'reacted-like' : ''}" onclick="toggleSocialReaction('${escapeHtml(post.id)}')" title="Thả cảm xúc (Thích / Tim)">
                  <span>${actorReaction === 'heart' ? '❤️' : '👍'}</span>
                  ${totalReacts > 0 ? `<span class="gs-fb-count">${totalReacts}</span>` : ''}
                </button>
              </div>
              <button type="button" class="gs-fb-action-pill" onclick="focusSocialCommentInput('${escapeHtml(post.id)}')" title="Bình luận">
                <span>💬</span>
                ${post.comments.length > 0 ? `<span class="gs-fb-count">${post.comments.length}</span>` : ''}
              </button>
            </div>
            ${reactionStackHtml}
          </div>
          ` : `
          <div class="gs-stats-bar">
            <span style="display:inline-flex; align-items:center; gap:8px;">
              ${reactionStackHtml}
              <span>${reactSummaryText}</span>
            </span>
            <span>${post.comments.length} bình luận</span>
          </div>

          <div class="gs-interact-bar">
            <div class="gs-reaction-wrap">
              <div class="gs-reaction-popover" role="group" aria-label="Chọn cảm xúc">
                <button type="button" class="gs-react-choice" onclick="toggleSocialReaction('${escapeHtml(post.id)}', 'like')">👍 Thích</button>
                <button type="button" class="gs-react-choice" onclick="toggleSocialReaction('${escapeHtml(post.id)}', 'heart')">❤️ Tim</button>
              </div>
              <button type="button" class="${mainBtnClass}" onclick="toggleSocialReaction('${escapeHtml(post.id)}')">${mainBtnLabel}</button>
            </div>
            <button type="button" class="gs-interact-btn" onclick="focusSocialCommentInput('${escapeHtml(post.id)}')">💬 Bình luận</button>
          </div>
          `}

          <div class="gs-comments-section">
            ${commentsHtml ? `<div class="gs-comment-list">${commentsHtml}</div>` : ''}
            <form class="gs-comment-form" onsubmit="handleSocialCommentSubmit(event, '${escapeHtml(post.id)}')">
              <input type="text" id="gs-comment-text-${escapeHtml(post.id)}" class="gs-comment-text-input" placeholder="Viết bình luận..." />
              <button type="submit" class="btn btn-primary btn-sm">Gửi</button>
            </form>
          </div>
        </article>
      `;
    })
    .join('');

  populateSocialAuthorDatalist();

  mediaToHydrate.forEach(async ({ postId, mediaId, mediaKind, fileName }) => {
    const rec = await getSocialMediaRecordFromDb(mediaId);
    if (currentToken !== socialFeedRenderToken) return;
    const slot = feedEl.querySelector(`[data-gs-media-slot="${CSS.escape(mediaId)}"]`);
    if (!slot) return;
    if (!rec || !rec.blob) {
      slot.innerHTML = `<div style="padding:18px;color:#ef4444;font-size:12px;">Không tìm thấy tệp phương tiện trong bộ nhớ trình duyệt.</div>`;
      return;
    }
    const url = URL.createObjectURL(rec.blob);
    activeSocialFeedUrls.push(url);
    const safePostId = escapeHtml(postId);
    const safeMediaId = escapeHtml(mediaId);
    if (mediaKind === 'video') {
      slot.innerHTML = `
        <video src="${url}" controls playsinline preload="metadata"></video>
        <button type="button" class="gs-media-zoom-btn" onclick="openSocialMediaLightbox('${safePostId}', '${safeMediaId}')" title="Phóng to video clip">⛶ Phóng to</button>
      `;
    } else {
      slot.innerHTML = `<img src="${url}" alt="${escapeHtml(fileName || 'Ảnh hoạt động Đoàn - Hội')}" title="Bấm để phóng to ảnh" onclick="openSocialMediaLightbox('${safePostId}', '${safeMediaId}')" />`;
    }
  });
}

function openSocialProfileModal() {
  if (isUserPortalMode()) return;
  const modal = document.getElementById('social-profile-modal');
  if (!modal) return;
  const profile = readGreenSocialProfile();
  pendingSocialProfileAvatarDataUrl = profile.avatarDataUrl || '';
  const previewImg = document.getElementById('social-profile-avatar-preview-img');
  const nameInput = document.getElementById('social-profile-name');
  const fileInput = document.getElementById('social-profile-avatar-input');
  if (previewImg) previewImg.src = getGreenSocialAvatarSrc(profile);
  if (nameInput) nameInput.value = profile.name;
  if (fileInput) fileInput.value = '';
  modal.classList.add('open');
}

function closeSocialProfileModal() {
  const modal = document.getElementById('social-profile-modal');
  if (modal) modal.classList.remove('open');
}

async function handleSocialProfileAvatarSelect(inputEl) {
  const file = inputEl && inputEl.files ? inputEl.files[0] : null;
  if (!file) return;
  const check = await detectSocialImageOrVideoFile(file, 'image');
  if (!check.valid) {
    showToast(check.reason, 'error');
    if (inputEl) inputEl.value = '';
    return;
  }

  const reader = new FileReader();
  reader.onload = async () => {
    const rawDataUrl = String(reader.result || '');
    const img = new Image();
    img.onload = () => {
      try {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const minSide = Math.min(img.naturalWidth || size, img.naturalHeight || size);
        const sx = ((img.naturalWidth || minSide) - minSide) / 2;
        const sy = ((img.naturalHeight || minSide) - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        pendingSocialProfileAvatarDataUrl = canvas.toDataURL('image/webp', 0.86);
      } catch (e) {
        pendingSocialProfileAvatarDataUrl = rawDataUrl;
      }
      const previewImg = document.getElementById('social-profile-avatar-preview-img');
      if (previewImg) previewImg.src = pendingSocialProfileAvatarDataUrl || GREEN_SOCIAL_DEFAULT_AVATAR;
    };
    img.src = rawDataUrl;
  };
  reader.readAsDataURL(file);
}

function resetSocialProfileAvatar() {
  pendingSocialProfileAvatarDataUrl = '';
  const previewImg = document.getElementById('social-profile-avatar-preview-img');
  const fileInput = document.getElementById('social-profile-avatar-input');
  if (previewImg) previewImg.src = GREEN_SOCIAL_DEFAULT_AVATAR;
  if (fileInput) fileInput.value = '';
}

function handleSocialProfileSubmit(event) {
  if (event) event.preventDefault();
  const name = (document.getElementById('social-profile-name')?.value || '').trim();
  if (!name) {
    showToast('Vui lòng nhập tên tài khoản Nhật ký / Bảng tin hoạt động nội bộ.', 'warning');
    return;
  }
  if (!saveGreenSocialProfile({ name, avatarDataUrl: pendingSocialProfileAvatarDataUrl })) {
    return;
  }
  closeSocialProfileModal();
  syncGreenSocialProfileUi();
  renderGreenSocialFeed();
  showToast('Đã cập nhật Avatar và Tên tài khoản Nhật ký / Bảng tin hoạt động nội bộ.', 'success');
}

function restorePostScrollAnchor(postId, savedScrollY) {
  if (typeof savedScrollY === 'number') {
    window.scrollTo({ top: savedScrollY, behavior: 'instant' });
  }
  if (!postId) return;
  const card = document.querySelector(`article.gs-post-card[data-post-id="${CSS.escape(postId)}"]`);
  if (!card) return;
  const rect = card.getBoundingClientRect();
  if (rect.top < 70 || rect.bottom > window.innerHeight) {
    card.scrollIntoView({ block: 'center', behavior: 'instant' });
  }
}

async function openSocialMediaLightbox(postId, mediaId) {
  const lightbox = document.getElementById('social-media-lightbox');
  const stage = document.getElementById('gs-lightbox-stage');
  if (!lightbox || !stage) return;

  socialLightboxState = {
    postId: postId || null,
    scrollY: window.scrollY || window.pageYOffset || 0
  };

  if (activeSocialLightboxUrl) {
    try {
      URL.revokeObjectURL(activeSocialLightboxUrl);
    } catch (e) {
      // ignore
    }
    activeSocialLightboxUrl = null;
  }

  stage.innerHTML = `<div style="color:#ffffff;font-size:14px;">Đang mở nội dung phóng to...</div>`;
  lightbox.style.display = 'flex';

  const rec = await getSocialMediaRecordFromDb(mediaId);
  if (lightbox.style.display === 'none') return;
  if (!rec || !rec.blob) {
    stage.innerHTML = `<div style="color:#fca5a5;font-size:14px;">Không tìm thấy tệp phương tiện.</div>`;
    return;
  }

  const url = URL.createObjectURL(rec.blob);
  activeSocialLightboxUrl = url;
  if (rec.mediaKind === 'video') {
    stage.innerHTML = `<video src="${url}" controls autoplay playsinline></video>`;
  } else {
    stage.innerHTML = `<img src="${url}" alt="${escapeHtml(rec.fileName || 'Ảnh phóng to')}" />`;
  }
}

function closeSocialMediaLightbox() {
  const lightbox = document.getElementById('social-media-lightbox');
  const stage = document.getElementById('gs-lightbox-stage');
  const { postId, scrollY } = socialLightboxState;

  if (stage) {
    const vid = stage.querySelector('video');
    if (vid) {
      try {
        vid.pause();
      } catch (e) {
        // ignore
      }
    }
    stage.innerHTML = '';
  }

  if (activeSocialLightboxUrl) {
    try {
      URL.revokeObjectURL(activeSocialLightboxUrl);
    } catch (e) {
      // ignore
    }
    activeSocialLightboxUrl = null;
  }

  if (lightbox) {
    lightbox.style.display = 'none';
  }

  requestAnimationFrame(() => restorePostScrollAnchor(postId, scrollY));
}

function handleSocialFullscreenChange() {
  const fsEl = document.fullscreenElement || document.webkitFullscreenElement || null;
  if (fsEl) {
    const card = fsEl.closest ? fsEl.closest('article.gs-post-card[data-post-id]') : null;
    if (card) {
      activeFullscreenPostId = card.getAttribute('data-post-id');
      activeFullscreenScrollY = window.scrollY || window.pageYOffset || 0;
    }
  } else if (activeFullscreenPostId) {
    const targetPostId = activeFullscreenPostId;
    const savedY = activeFullscreenScrollY;
    activeFullscreenPostId = null;
    requestAnimationFrame(() => {
      setTimeout(() => restorePostScrollAnchor(targetPostId, savedY), 30);
    });
  }
}

function initGreenSocialModals() {
  const modal = document.getElementById('social-post-modal');
  if (modal && !modal.dataset.boundBackdrop) {
    modal.dataset.boundBackdrop = '1';
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        closeSocialPostModal();
      }
    });
  }
  const sandboxModal = document.getElementById('doc-sandbox-preview-modal');
  if (sandboxModal && !sandboxModal.dataset.boundBackdrop) {
    sandboxModal.dataset.boundBackdrop = '1';
    sandboxModal.addEventListener('click', (e) => {
      if (e.target === sandboxModal) {
        closeDocSandboxPreviewModal();
      }
    });
  }
  const profileModal = document.getElementById('social-profile-modal');
  if (profileModal && !profileModal.dataset.boundBackdrop) {
    profileModal.dataset.boundBackdrop = '1';
    profileModal.addEventListener('click', (e) => {
      if (e.target === profileModal) {
        closeSocialProfileModal();
      }
    });
  }
  const lightbox = document.getElementById('social-media-lightbox');
  if (lightbox && !lightbox.dataset.boundBackdrop) {
    lightbox.dataset.boundBackdrop = '1';
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) {
        closeSocialMediaLightbox();
      }
    });
  }
  if (!document.body.dataset.boundSocialFs) {
    document.body.dataset.boundSocialFs = '1';
    document.addEventListener('fullscreenchange', handleSocialFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleSocialFullscreenChange);
  }
}

// ==========================================================================
// QUẢN LÝ TÀI KHOẢN ĐOÀN VIÊN – HỘI VIÊN & CÁN BỘ ĐOÀN – HỘI (CỔNG USER)
// - Lưu trữ trong localStorage (QLDV_USER_ACCOUNTS_V1)
// - Gộp người trùng giữa DS Đoàn viên & Hội viên thành 1 tài khoản duy nhất
// - Hỗ trợ Thêm / Sửa / Xóa & Khôi phục Username / Mật khẩu / Cả hai
// ==========================================================================
const USER_ACCOUNTS_STORAGE_KEY = 'QLDV_USER_ACCOUNTS_V1';
const USER_AUTH_INDEX_KEY = 'KP9_USER_AUTH_INDEX_V1';
const USER_SELF_PROFILES_KEY = 'KP9_USER_SELF_PROFILES_V1';
// Chỉ giữ mật khẩu vừa tạo/cấp lại tạm thời trong RAM phiên ADMIN hiện tại (không lưu plaintext vào localStorage)
const oneTimeVisibleUserPasswords = new Map();

async function saveEncryptedUserSelfProfile(account, rawPassword) {
  if (typeof window === 'undefined' || window.KP9_SERVER_MODE || !account || !rawPassword || !window.KP9_VAULT?.encryptJsonWithPassword) {
    return false;
  }
  const pKey = String(account.personKey || '').trim();
  const cccd = String(account.cccd || '').trim();
  const doanMember = (Array.isArray(doanMembers) ? doanMembers : []).find(
    (m) => (pKey && m.personKey === pKey) || (cccd && m.cccd === cccd)
  ) || null;
  const hoiMember = (Array.isArray(hoiMembers) ? hoiMembers : []).find(
    (m) => (pKey && m.personKey === pKey) || (cccd && m.cccd === cccd)
  ) || null;
  if (!doanMember && !hoiMember) return false;

  const encrypted = await window.KP9_VAULT.encryptJsonWithPassword(rawPassword, { doanMember, hoiMember });
  if (!encrypted) return false;
  const mapObj = readJsonLocalStorageSafe(USER_SELF_PROFILES_KEY, {}) || {};
  mapObj[account.id] = encrypted;
  try {
    localStorage.setItem(USER_SELF_PROFILES_KEY, JSON.stringify(mapObj));
    return true;
  } catch (e) {
    return false;
  }
}

async function syncKnownDefaultUserSelfProfiles() {
  if (isUserPortalMode() || window.KP9_SERVER_MODE || !Array.isArray(userAccountsMemoryCache)) return;
  for (const acc of userAccountsMemoryCache) {
    if (!acc || (!acc.personKey && !acc.cccd)) continue;
    const knownPw = oneTimeVisibleUserPasswords.get(acc.id)
      || (acc.passwordHash === KP9_CONFIG.defaultPasswordHash ? 'Kp9@123' : '')
      || (acc.passwordHash === USER_AUTH_CONFIG.passwordHash ? 'Kp9@2026' : '');
    if (knownPw) {
      await saveEncryptedUserSelfProfile(acc, knownPw);
    }
  }
}

async function loadEncryptedUserSelfProfileOnLogin(accountId, password) {
  if (!isUserPortalMode() || window.KP9_SERVER_MODE || !accountId || !password || !window.KP9_VAULT?.decryptJsonWithPassword) {
    return false;
  }
  const mapObj = readJsonLocalStorageSafe(USER_SELF_PROFILES_KEY, null);
  const enc = mapObj && typeof mapObj === 'object' ? mapObj[accountId] : null;
  if (!enc) return false;
  const decrypted = await window.KP9_VAULT.decryptJsonWithPassword(password, enc);
  if (!decrypted || typeof decrypted !== 'object') return false;
  doanMembers = decrypted.doanMember ? [normalizeLoadedDoanMember(decrypted.doanMember)] : [];
  hoiMembers = decrypted.hoiMember ? [normalizeLoadedHoiMember(decrypted.hoiMember)] : [];
  try {
    sessionStorage.setItem('KP9_USER_ACTIVE_PROFILE_SS', JSON.stringify({
      doanMember: decrypted.doanMember || null,
      hoiMember: decrypted.hoiMember || null
    }));
  } catch (e) {}
  await restorePersistedMemberAvatars();
  return true;
}

async function restoreUserActiveProfileFromSession() {
  if (!isUserPortalMode() || window.KP9_SERVER_MODE) return false;
  try {
    const raw = sessionStorage.getItem('KP9_USER_ACTIVE_PROFILE_SS');
    if (!raw) return false;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return false;
    doanMembers = parsed.doanMember ? [normalizeLoadedDoanMember(parsed.doanMember)] : [];
    hoiMembers = parsed.hoiMember ? [normalizeLoadedHoiMember(parsed.hoiMember)] : [];
    await restorePersistedMemberAvatars();
    return true;
  } catch (e) {
    return false;
  }
}

function syncUserAuthIndexToLocalStorage(list) {
  if (typeof window === 'undefined' || window.KP9_SERVER_MODE) return;
  try {
    const indexList = (Array.isArray(list) ? list : [])
      .map(normalizeUserAccountRecord)
      .filter(Boolean)
      .map((acc) => ({
        id: acc.id,
        personKey: acc.personKey,
        memberCodes: acc.memberCodes,
        fullName: acc.fullName,
        roleSummary: acc.roleSummary,
        orgScope: acc.orgScope,
        isCadre: acc.isCadre,
        username: acc.username,
        passwordHash: acc.passwordHash,
        defaultUsername: acc.defaultUsername,
        defaultPasswordHash: acc.defaultPasswordHash,
        status: acc.status,
        source: acc.source,
        updatedAt: acc.updatedAt,
        lastRecoveredAt: acc.lastRecoveredAt
      }));
    localStorage.setItem(USER_AUTH_INDEX_KEY, JSON.stringify(indexList));
  } catch (e) {}
}

function readUserAuthIndexFromLocalStorage() {
  const raw = readJsonLocalStorageSafe(USER_AUTH_INDEX_KEY, null);
  if (!Array.isArray(raw)) return [];
  return raw.map(normalizeUserAccountRecord).filter(Boolean);
}

function mergeUserAuthIndexIntoAdminAccounts({ persist = true } = {}) {
  if (isUserPortalMode() || !Array.isArray(userAccountsMemoryCache)) return false;
  const idxList = readUserAuthIndexFromLocalStorage();
  if (!idxList.length) return false;

  const idxById = new Map(idxList.map((a) => [a.id, a]));
  let changed = false;

  userAccountsMemoryCache = userAccountsMemoryCache.map((acc) => {
    const remote = idxById.get(acc.id);
    if (!remote) return acc;
    const accTs = Date.parse(acc.updatedAt || '') || 0;
    const remTs = Date.parse(remote.updatedAt || '') || 0;
    if (remTs <= accTs) return acc;
    if (remote.username === acc.username && remote.passwordHash === acc.passwordHash) return acc;
    if (remote.passwordHash && remote.passwordHash !== acc.passwordHash) {
      oneTimeVisibleUserPasswords.delete(acc.id);
    }
    changed = true;
    return {
      ...acc,
      username: remote.username || acc.username,
      passwordHash: remote.passwordHash || acc.passwordHash,
      updatedAt: remote.updatedAt || acc.updatedAt
    };
  });

  if (changed && persist && window.KP9_VAULT?.isUnlocked()) {
    enqueueVaultPersist();
  }
  return changed;
}

function stripVietnameseDiacriticsForUsername(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .trim();
}

function buildDefaultUserUsernameForPerson(person, takenSet) {
  const cleanName = stripVietnameseDiacriticsForUsername(person.fullName || '');
  const parts = cleanName.split(/\s+/).filter(Boolean);
  let baseSlug = '';
  if (parts.length >= 2) {
    const last = parts[parts.length - 1];
    const initials = parts.slice(0, -1).map(w => w[0]).join('');
    baseSlug = `${last}${initials}`;
  } else if (parts.length === 1) {
    baseSlug = parts[0];
  } else {
    const codeSlug = String(person.memberCodes || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    baseSlug = codeSlug || 'doanvien';
  }
  baseSlug = baseSlug.replace(/[^a-z0-9]/g, '') || 'doanvien';

  let candidate = `${baseSlug}@kp9`;
  let suffix = 2;
  while (takenSet.has(candidate.toLowerCase())) {
    candidate = `${baseSlug}${suffix}@kp9`;
    suffix += 1;
  }
  takenSet.add(candidate.toLowerCase());
  return candidate;
}

function buildDefaultUserPasswordForPerson(person, fallbackIndex = 1) {
  const digitsFromCccd = String(person.cccd || '').replace(/\D/g, '');
  if (digitsFromCccd.length >= 4) {
    return `Kp9@${digitsFromCccd.slice(-4)}`;
  }
  const digitsFromPhone = String(person.phone || '').replace(/\D/g, '');
  if (digitsFromPhone.length >= 4) {
    return `Kp9@${digitsFromPhone.slice(-4)}`;
  }
  const digitsFromCode = String(person.memberCodes || '').replace(/\D/g, '');
  if (digitsFromCode.length >= 4) {
    return `Kp9@${digitsFromCode.slice(-4)}`;
  }
  return `Kp9@${String(2026 + Number(fallbackIndex || 0)).slice(-4)}`;
}

function generateRandomUserAccountPassword() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789';
  let rand = '';
  for (let i = 0; i < 4; i++) {
    rand += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  const num = Math.floor(10 + Math.random() * 89);
  return `Kp9@${rand}${num}`;
}

function isDoanCadreRole(role) {
  const r = String(role || '').trim();
  return Boolean(r && r !== 'Đoàn viên');
}

function isHoiCadreRole(role) {
  const r = String(role || '').trim();
  return Boolean(r && r !== 'Hội viên');
}

function buildUnifiedRosterPeopleList() {
  const people = [];
  const findMatchingPerson = (m) => {
    const pKey = String(m.personKey || '').trim();
    const cccd = String(m.cccd || '').trim();
    const normName = stripVietnameseDiacriticsForUsername(m.name || '');
    const dob = String(m.dob || '').trim();
    return people.find((p) => {
      if (pKey && p.personKey && p.personKey === pKey) return true;
      if (cccd && p.cccd && p.cccd === cccd) return true;
      if (!cccd && !p.cccd && normName && dob && p.normName === normName && p.dob === dob) return true;
      return false;
    });
  };

  (Array.isArray(doanMembers) ? doanMembers : []).forEach((dv) => {
    const pKey = String(dv.personKey || (dv.cccd ? `p-${dv.cccd}` : dv.id) || '').trim();
    const cccd = String(dv.cccd || '').trim();
    const existing = findMatchingPerson(dv);
    if (existing) {
      if (!existing.doanMember) existing.doanMember = dv;
      if (!existing.personKey && pKey) existing.personKey = pKey;
      if (!existing.cccd && cccd) existing.cccd = cccd;
      if (!existing.phone && dv.phone) existing.phone = dv.phone;
    } else {
      people.push({
        personKey: pKey || `p-dv-${dv.id}`,
        cccd,
        phone: dv.phone || '',
        fullName: String(dv.name || '').trim() || 'Chưa rõ họ tên',
        normName: stripVietnameseDiacriticsForUsername(dv.name || ''),
        dob: String(dv.dob || '').trim(),
        doanMember: dv,
        hoiMember: null
      });
    }
  });

  (Array.isArray(hoiMembers) ? hoiMembers : []).forEach((hv) => {
    const pKey = String(hv.personKey || (hv.cccd ? `p-${hv.cccd}` : hv.id) || '').trim();
    const cccd = String(hv.cccd || '').trim();
    const existing = findMatchingPerson(hv);
    if (existing) {
      if (!existing.hoiMember) existing.hoiMember = hv;
      if (!existing.personKey && pKey) existing.personKey = pKey;
      if (!existing.cccd && cccd) existing.cccd = cccd;
      if (!existing.phone && hv.phone) existing.phone = hv.phone;
      if ((!existing.fullName || existing.fullName === 'Chưa rõ họ tên') && hv.name) {
        existing.fullName = String(hv.name).trim();
      }
    } else {
      people.push({
        personKey: pKey || `p-hv-${hv.id}`,
        cccd,
        phone: hv.phone || '',
        fullName: String(hv.name || '').trim() || 'Chưa rõ họ tên',
        normName: stripVietnameseDiacriticsForUsername(hv.name || ''),
        dob: String(hv.dob || '').trim(),
        doanMember: null,
        hoiMember: hv
      });
    }
  });

  return people.map((p) => {
    const codes = [];
    if (p.doanMember?.code) codes.push(p.doanMember.code);
    if (p.hoiMember?.code) codes.push(p.hoiMember.code);

    const roles = [];
    if (p.doanMember) {
      const rDoan = String(p.doanMember.role || 'Đoàn viên').trim();
      roles.push(`${rDoan} (Chi đoàn)`);
    }
    if (p.hoiMember) {
      const rHoi = String(p.hoiMember.role || 'Hội viên').trim();
      roles.push(`${rHoi} (Chi hội)`);
    }

    const orgScope = (p.doanMember && p.hoiMember) ? 'BOTH' : (p.doanMember ? 'DOAN' : 'HOI');
    const isCadre = isDoanCadreRole(p.doanMember?.role) || isHoiCadreRole(p.hoiMember?.role);

    return {
      ...p,
      memberCodes: codes.join(' • '),
      roleSummary: roles.join(' • '),
      orgScope,
      isCadre
    };
  });
}

function normalizeUserAccountRecord(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const legacyPw = typeof raw.password === 'string' && raw.password ? raw.password : '';
  const legacyDefPw = typeof raw.defaultPassword === 'string' && raw.defaultPassword ? raw.defaultPassword : '';
  const passwordHash = (typeof raw.passwordHash === 'string' && raw.passwordHash)
    ? raw.passwordHash
    : (legacyPw ? hashAuthPassword(legacyPw) : '');
  const defaultPasswordHash = (typeof raw.defaultPasswordHash === 'string' && raw.defaultPasswordHash)
    ? raw.defaultPasswordHash
    : (legacyDefPw ? hashAuthPassword(legacyDefPw) : passwordHash);

  return {
    id: String(raw.id || `uacc-${Date.now()}-${Math.floor(Math.random() * 10000)}`),
    personKey: String(raw.personKey || ''),
    cccd: String(raw.cccd || ''),
    memberCodes: String(raw.memberCodes || ''),
    fullName: String(raw.fullName || ''),
    roleSummary: String(raw.roleSummary || ''),
    orgScope: String(raw.orgScope || 'MANUAL'),
    isCadre: Boolean(raw.isCadre),
    username: String(raw.username || '').trim(),
    passwordHash,
    defaultUsername: String(raw.defaultUsername || raw.username || '').trim(),
    defaultPasswordHash,
    status: raw.status === 'LOCKED' ? 'LOCKED' : 'ACTIVE',
    source: String(raw.source || 'MANUAL'),
    updatedAt: String(raw.updatedAt || new Date().toISOString()),
    lastRecoveredAt: String(raw.lastRecoveredAt || '')
  };
}

function readUserAccountsList() {
  if (Array.isArray(userAccountsMemoryCache)) {
    return userAccountsMemoryCache.map(normalizeUserAccountRecord).filter(Boolean);
  }
  if (typeof window !== 'undefined' && window.KP9_SERVER_MODE) {
    return [];
  }
  const rawStr = localStorage.getItem(USER_ACCOUNTS_STORAGE_KEY);
  if (rawStr && window.KP9_VAULT?.isEncryptedPayload(rawStr)) {
    if (isUserPortalMode()) {
      const idxAccounts = readUserAuthIndexFromLocalStorage();
      if (idxAccounts.length > 0) {
        userAccountsMemoryCache = idxAccounts;
        return idxAccounts;
      }
    }
    return [];
  }
  const raw = readJsonLocalStorageSafe(USER_ACCOUNTS_STORAGE_KEY, null);
  if (!Array.isArray(raw)) {
    if (isUserPortalMode()) {
      const idxAccounts = readUserAuthIndexFromLocalStorage();
      if (idxAccounts.length > 0) {
        userAccountsMemoryCache = idxAccounts;
        return idxAccounts;
      }
    }
    return [];
  }
  const hadPlain = raw.some((item) => item && (item.password || item.defaultPassword));
  const normalized = raw.map(normalizeUserAccountRecord).filter(Boolean);
  userAccountsMemoryCache = normalized;
  if (hadPlain) {
    saveUserAccountsList(normalized);
  }
  return normalized;
}

function saveUserAccountsList(list) {
  const sanitized = (Array.isArray(list) ? list : [])
    .map(normalizeUserAccountRecord)
    .filter(Boolean);
  userAccountsMemoryCache = sanitized;

  if (typeof window !== 'undefined' && window.KP9_SERVER_MODE) {
    if (!isUserPortalMode() && typeof scheduleServerAccountsSync === 'function') {
      scheduleServerAccountsSync();
    }
    return;
  }

  syncUserAuthIndexToLocalStorage(sanitized);

  if (isSensitiveStorageLocked() && !window.KP9_VAULT?.isUnlocked()) {
    return;
  }
  if (window.KP9_VAULT && window.KP9_VAULT.isUnlocked()) {
    enqueueVaultPersist();
    return;
  }
  try {
    localStorage.setItem(USER_ACCOUNTS_STORAGE_KEY, JSON.stringify(sanitized));
  } catch (e) {
    console.warn('Không thể lưu danh sách tài khoản USER:', e);
  }
}

function createDefaultSystemTestUserAccount() {
  const defHash = USER_AUTH_CONFIG.passwordHash;
  return {
    id: 'uacc-default-test',
    personKey: '',
    cccd: '',
    memberCodes: 'USER-TEST',
    fullName: 'Tài khoản Test Đoàn viên – Hội viên KP9',
    roleSummary: 'Tài khoản dùng thử cổng USER',
    orgScope: 'MANUAL',
    isCadre: false,
    username: USER_AUTH_CONFIG.username,
    passwordHash: defHash,
    defaultUsername: USER_AUTH_CONFIG.username,
    defaultPasswordHash: defHash,
    status: 'ACTIVE',
    source: 'SYSTEM_TEST',
    updatedAt: new Date().toISOString(),
    lastRecoveredAt: ''
  };
}

function ensureUserAccountsInitialized() {
  if (Array.isArray(userAccountsMemoryCache)) {
    return userAccountsMemoryCache;
  }
  if (typeof window !== 'undefined' && window.KP9_SERVER_MODE) {
    return [];
  }
  const rawStr = localStorage.getItem(USER_ACCOUNTS_STORAGE_KEY);
  const idxRawStr = localStorage.getItem(USER_AUTH_INDEX_KEY);
  if (rawStr === null && idxRawStr === null) {
    const testAcc = createDefaultSystemTestUserAccount();
    const initial = isUserPortalMode()
      ? [
          testAcc,
          {
            id: 'uacc-default-kp9-standard',
            personKey: '',
            cccd: '',
            memberCodes: 'USER-KP9',
            fullName: 'Đoàn viên – Hội viên Khu phố 9',
            roleSummary: 'Tài khoản chuẩn cổng USER KP9',
            orgScope: 'MANUAL',
            isCadre: false,
            username: KP9_CONFIG.defaultUsername,
            passwordHash: KP9_CONFIG.defaultPasswordHash,
            defaultUsername: KP9_CONFIG.defaultUsername,
            defaultPasswordHash: KP9_CONFIG.defaultPasswordHash,
            status: 'ACTIVE',
            source: 'SYSTEM_TEST',
            updatedAt: new Date().toISOString(),
            lastRecoveredAt: ''
          }
        ]
      : [testAcc];
    saveUserAccountsList(initial);
    oneTimeVisibleUserPasswords.set(testAcc.id, 'Kp9@2026');
    if (!isUserPortalMode() && (doanMembers.length > 0 || hoiMembers.length > 0)) {
      return syncMemberUserAccountsWithRoster({ silent: true });
    }
    return initial;
  }
  return readUserAccountsList();
}

function syncMemberUserAccountsWithRoster({ silent = true, manual = false } = {}) {
  ensureUserAccountsInitialized();
  const existing = readUserAccountsList();
  const rosterPeople = buildUnifiedRosterPeopleList();

  const seenRosterKeys = new Set();
  const rosterByPersonKey = new Map();
  const rosterByCccd = new Map();
  rosterPeople.forEach((p) => {
    if (p.personKey) rosterByPersonKey.set(p.personKey, p);
    if (p.cccd) rosterByCccd.set(p.cccd, p);
  });

  const nextAccounts = [];
  const usedUsernames = new Set();
  const matchedRosterPeople = new Set();

  // Giữ lại tài khoản thủ công/test và tài khoản roster đang khớp (gộp trùng theo personKey/cccd)
  existing.forEach((acc) => {
    if (!acc || typeof acc !== 'object') return;
    const accPKey = String(acc.personKey || '').trim();
    const accCccd = String(acc.cccd || '').trim();
    const matchedPerson =
      (accPKey && rosterByPersonKey.get(accPKey)) ||
      (accCccd && rosterByCccd.get(accCccd)) ||
      null;

    if (matchedPerson) {
      if (seenRosterKeys.has(matchedPerson.personKey)) {
        return; // Gộp trùng: cùng 1 người chỉ giữ 1 tài khoản duy nhất
      }
      seenRosterKeys.add(matchedPerson.personKey);
      matchedRosterPeople.add(matchedPerson);

      const uname = String(acc.username || '').trim();
      if (uname) usedUsernames.add(uname.toLowerCase());
      const defRawPw = buildDefaultUserPasswordForPerson(matchedPerson, nextAccounts.length + 1);
      const defHash = acc.defaultPasswordHash || hashAuthPassword(defRawPw);

      nextAccounts.push({
        ...acc,
        personKey: matchedPerson.personKey,
        cccd: matchedPerson.cccd,
        memberCodes: matchedPerson.memberCodes,
        fullName: matchedPerson.fullName,
        roleSummary: matchedPerson.roleSummary,
        orgScope: matchedPerson.orgScope,
        isCadre: matchedPerson.isCadre,
        defaultUsername: acc.defaultUsername || uname,
        passwordHash: acc.passwordHash || defHash,
        defaultPasswordHash: defHash,
        source: acc.source === 'MANUAL' ? 'AUTO_ROSTER' : (acc.source || 'AUTO_ROSTER')
      });
    } else if (acc.source === 'MANUAL' || acc.source === 'SYSTEM_TEST') {
      const uname = String(acc.username || '').trim();
      if (uname) usedUsernames.add(uname.toLowerCase());
      nextAccounts.push({ ...acc });
    }
  });

  let addedCount = 0;
  rosterPeople.forEach((person, idx) => {
    if (matchedRosterPeople.has(person)) return;
    const defUsername = buildDefaultUserUsernameForPerson(person, usedUsernames);
    const defPassword = buildDefaultUserPasswordForPerson(person, idx + 1);
    const defHash = hashAuthPassword(defPassword);
    const newId = `uacc-${Date.now()}-${Math.floor(Math.random() * 10000)}-${idx}`;
    nextAccounts.push({
      id: newId,
      personKey: person.personKey,
      cccd: person.cccd,
      memberCodes: person.memberCodes,
      fullName: person.fullName,
      roleSummary: person.roleSummary,
      orgScope: person.orgScope,
      isCadre: person.isCadre,
      username: defUsername,
      passwordHash: defHash,
      defaultUsername: defUsername,
      defaultPasswordHash: defHash,
      status: 'ACTIVE',
      source: 'AUTO_ROSTER',
      updatedAt: new Date().toISOString(),
      lastRecoveredAt: ''
    });
    oneTimeVisibleUserPasswords.set(newId, defPassword);
    pendingServerRawPasswords.set(newId, defPassword);
    addedCount += 1;
  });

  saveUserAccountsList(nextAccounts);

  if (!silent) {
    renderUserAccountsView();
  }
  if (manual) {
    renderUserAccountsView();
    appendSecurityAuditLog(
      'SYNC_USER_ACCOUNTS',
      `Đồng bộ tài khoản USER từ danh sách Đoàn – Hội: tổng ${nextAccounts.length} tài khoản (tạo mới ${addedCount})`
    );
    showToast(
      `Đã đồng bộ ${rosterPeople.length} cá nhân duy nhất (gộp người trùng Đoàn + Hội) → ${nextAccounts.length} tài khoản USER!`,
      'success'
    );
  }
  return nextAccounts;
}

const revealedAccountHashIds = new Set();

function toggleSingleAccountHash(accountId) {
  if (revealedAccountHashIds.has(accountId)) {
    revealedAccountHashIds.delete(accountId);
  } else {
    revealedAccountHashIds.add(accountId);
  }
  renderUserAccountsView();
}

function clearOneTimeVisibleUserPasswords() {
  oneTimeVisibleUserPasswords.clear();
  renderUserAccountsView();
  showToast('Đã ẩn toàn bộ mật khẩu hiển thị 1 lần.', 'info');
}

function copyUserAccountCreds(accountId) {
  const accounts = ensureUserAccountsInitialized();
  const acc = accounts.find(a => a.id === accountId);
  if (!acc) return;
  const oneTimePw = oneTimeVisibleUserPasswords.get(accountId) || '';
  if (!oneTimePw) {
    showToast(`Username: ${acc.username}. Mật khẩu đã băm — dùng nút 🔑 Khôi phục nếu cần cấp mật khẩu mới.`, 'info');
    return;
  }
  const text = `Tài khoản cổng USER KP9 (${acc.fullName})\nUsername: ${acc.username}\nMật khẩu: ${oneTimePw}`;
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text)
      .then(() => showToast(`Đã sao chép Username & Mật khẩu (1 lần) của ${acc.fullName}!`, 'success'))
      .catch(() => showToast(`Username: ${acc.username} | Mật khẩu: ${oneTimePw}`, 'info'));
  } else {
    showToast(`Username: ${acc.username} | Mật khẩu: ${oneTimePw}`, 'info');
  }
}

function renderUserAccountsView() {
  if (isUserPortalMode()) return;
  if (!window.KP9_SERVER_MODE && Array.isArray(userAccountsMemoryCache)) {
    mergeUserAuthIndexIntoAdminAccounts({ persist: true });
    if (!localStorage.getItem(USER_AUTH_INDEX_KEY) && window.KP9_VAULT?.isUnlocked()) {
      syncUserAuthIndexToLocalStorage(userAccountsMemoryCache);
    }
  }
  const accounts = ensureUserAccountsInitialized();
  const navBadge = document.getElementById('nav-count-accounts');
  if (navBadge) navBadge.textContent = accounts.length;

  const tbody = document.getElementById('tbody-accounts');
  const statsEl = document.getElementById('stats-accounts');
  const footerEl = document.getElementById('footer-info-accounts');
  if (!tbody) return;

  const totalCount = accounts.length;
  const cadreCount = accounts.filter(a => a.isCadre).length;
  const mergedCount = accounts.filter(a => a.orgScope === 'BOTH').length;
  const lockedCount = accounts.filter(a => a.status === 'LOCKED').length;

  if (statsEl) {
    statsEl.innerHTML = `
      <span class="hero-stat-pill">🔐 Tổng tài khoản: <strong>${totalCount}</strong></span>
      <span class="hero-stat-pill">🎖️ Cán bộ Đoàn – Hội: <strong>${cadreCount}</strong></span>
      <span class="hero-stat-pill">🔗 Đã gộp chung (Đoàn + Hội): <strong>${mergedCount}</strong></span>
      ${lockedCount > 0 ? `<span class="hero-stat-pill warn">⛔ Đang khóa: <strong>${lockedCount}</strong></span>` : ''}
    `;
  }

  const q = String(document.getElementById('search-accounts')?.value || '').trim().toLowerCase();
  const groupFilter = document.getElementById('filter-account-group')?.value || 'ALL';
  const statusFilter = document.getElementById('filter-account-status')?.value || 'ALL';

  const filtered = accounts.filter((acc) => {
    if (groupFilter === 'CADRE' && !acc.isCadre) return false;
    if (groupFilter === 'MEMBER' && (acc.isCadre || acc.orgScope === 'MANUAL')) return false;
    if (groupFilter === 'MERGED' && acc.orgScope !== 'BOTH') return false;
    if (groupFilter === 'MANUAL' && acc.source !== 'MANUAL' && acc.source !== 'SYSTEM_TEST') return false;
    if (statusFilter !== 'ALL' && acc.status !== statusFilter) return false;

    if (q) {
      const hay = `${acc.fullName || ''} ${acc.memberCodes || ''} ${acc.roleSummary || ''} ${acc.username || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  if (footerEl) {
    footerEl.textContent = `Hiển thị ${filtered.length} / ${totalCount} tài khoản USER`;
  }

  if (filtered.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="7" style="text-align:center; padding: 32px; color: var(--text-muted);">
          Chưa có tài khoản USER phù hợp. Nhấn <strong>🔄 Đồng bộ từ DS Đoàn – Hội</strong> (sau khi nhập danh sách Đoàn/Hội viên) hoặc nhấn <strong>+ Thêm tài khoản USER</strong> để tạo mới.
        </td>
      </tr>
    `;
    return;
  }

  const clearOneTimeBtn = document.getElementById('btn-clear-onetime-pw');
  if (clearOneTimeBtn) {
    clearOneTimeBtn.style.display = oneTimeVisibleUserPasswords.size > 0 ? '' : 'none';
  }

  tbody.innerHTML = filtered.map((acc, idx) => {
    const oneTimePw = oneTimeVisibleUserPasswords.get(acc.id) || '';
    const isHashRevealed = revealedAccountHashIds.has(acc.id);
    const shortHash = acc.passwordHash
      ? `${String(acc.passwordHash).slice(0, 12)}...${String(acc.passwordHash).slice(-6)}`
      : 'Chưa thiết lập';
    const pwCellHtml = oneTimePw
      ? `
        <div class="uacc-pw-cell">
          <code class="uacc-cred-code" style="background:#ecfdf5; border-color:#6ee7b7; color:#065f46;">${escapeHtml(oneTimePw)}</code>
          <span class="uacc-badge hoi" title="Mật khẩu hiển thị tạm 1 lần khi tạo/cấp lại">Hiện 1 lần</span>
          <button type="button" class="btn btn-outline btn-xs" onclick="copyUserAccountCreds('${escapeHtml(acc.id)}')" title="Sao chép Username & Mật khẩu">📋</button>
        </div>
      `
      : isHashRevealed
        ? `
          <div class="uacc-pw-cell">
            <code class="uacc-cred-code" title="${escapeHtml(acc.passwordHash || '')}">${escapeHtml(shortHash)}</code>
            <button type="button" class="btn btn-outline btn-xs" onclick="toggleSingleAccountHash('${escapeHtml(acc.id)}')" title="Ẩn mã băm">🙈 Ẩn</button>
          </div>
        `
        : `
          <div class="uacc-pw-cell">
            <code class="uacc-cred-code" title="Mật khẩu được bảo vệ bằng băm một chiều">🔒 Đã băm (1 chiều)</code>
            <button type="button" class="btn btn-outline btn-xs" onclick="toggleSingleAccountHash('${escapeHtml(acc.id)}')" title="Xem chuỗi mã băm kiểm chứng">👁️ Mã băm</button>
          </div>
        `;
    const isLocked = acc.status === 'LOCKED';
    const orgBadge = acc.orgScope === 'BOTH'
      ? `<span class="uacc-badge merged" title="Trùng ở cả danh sách Đoàn viên & Hội viên — đã gộp chung 1 tài khoản duy nhất">🔗 Gộp Đoàn + Hội (1 TK)</span>`
      : acc.orgScope === 'DOAN'
        ? `<span class="uacc-badge doan">📘 Chi đoàn</span>`
        : acc.orgScope === 'HOI'
          ? `<span class="uacc-badge hoi">🕊️ Chi hội</span>`
          : `<span class="uacc-badge manual">⚙️ Thủ công / Test</span>`;

    const cadreBadge = acc.isCadre ? `<span class="uacc-badge cadre">🎖️ Cán bộ</span>` : '';

    return `
      <tr>
        <td style="text-align:center; font-weight:700;">${idx + 1}</td>
        <td>
          <div style="font-weight:700; color:var(--text-primary);">${escapeHtml(acc.fullName || 'Chưa rõ tên')}</div>
          <div style="font-size:11.5px; color:var(--text-muted); margin-top:2px;">${escapeHtml(acc.memberCodes || 'Tài khoản độc lập')}</div>
        </td>
        <td>
          <div style="font-size:12.5px; font-weight:600; color:var(--text-primary);">${escapeHtml(acc.roleSummary || 'Đoàn viên – Hội viên')}</div>
          <div style="display:flex; gap:5px; flex-wrap:wrap; margin-top:4px;">
            ${cadreBadge}${orgBadge}
          </div>
        </td>
        <td>
          <code class="uacc-cred-code">${escapeHtml(acc.username || '')}</code>
        </td>
        <td>
          ${pwCellHtml}
        </td>
        <td>
          <span class="uacc-status-pill ${isLocked ? 'locked' : 'active'}">
            ${isLocked ? '⛔ Tạm khóa' : '🟢 Hoạt động'}
          </span>
          ${acc.lastRecoveredAt ? `<div style="font-size:10.5px; color:var(--text-muted); margin-top:3px;">Đã khôi phục</div>` : ''}
        </td>
        <td>
          <div class="row-actions" style="justify-content:flex-start;">
            <button type="button" class="icon-btn" title="Khôi phục về kp9@phutho / Kp9@123 khi USER quên" onclick="openUserAccountRecoverModal('${escapeHtml(acc.id)}')">🔑</button>
            <button type="button" class="icon-btn delete" title="Xóa tài khoản USER" onclick="deleteUserAccount('${escapeHtml(acc.id)}')">🗑</button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

function populateUserAccountMemberSelect(selectedPersonKey = '') {
  const select = document.getElementById('uacc-member-select');
  if (!select) return;
  const roster = buildUnifiedRosterPeopleList();
  const accounts = ensureUserAccountsInitialized();
  const existingKeys = new Set(accounts.map(a => a.personKey).filter(Boolean));

  select.innerHTML = `<option value="">-- Nhập thủ công / Không liên kết hồ sơ --</option>` +
    roster.map((p) => {
      const hasAcc = existingKeys.has(p.personKey) && p.personKey !== selectedPersonKey;
      const label = `${p.fullName} (${p.memberCodes || p.orgScope}) — ${p.roleSummary}${hasAcc ? ' [Đã có TK]' : ''}`;
      return `<option value="${escapeHtml(p.personKey)}" ${hasAcc ? 'disabled' : ''}>${escapeHtml(label)}</option>`;
    }).join('');
  select.value = selectedPersonKey || '';
}

function onSelectMemberForUserAccount(personKey) {
  if (!personKey) return;
  const roster = buildUnifiedRosterPeopleList();
  const person = roster.find(p => p.personKey === personKey);
  if (!person) return;

  const accounts = ensureUserAccountsInitialized();
  const used = new Set(accounts.map(a => String(a.username || '').toLowerCase()).filter(Boolean));

  document.getElementById('uacc-form-person-key').value = person.personKey || '';
  document.getElementById('uacc-form-cccd').value = person.cccd || '';
  document.getElementById('uacc-full-name').value = person.fullName || '';
  document.getElementById('uacc-role-summary').value = person.roleSummary || '';
  document.getElementById('uacc-member-codes').value = person.memberCodes || '';
  document.getElementById('uacc-is-cadre').checked = Boolean(person.isCadre);

  const curId = document.getElementById('uacc-form-id')?.value || '';
  if (!curId) {
    document.getElementById('uacc-username').value = buildDefaultUserUsernameForPerson(person, used);
    document.getElementById('uacc-password').value = buildDefaultUserPasswordForPerson(person, accounts.length + 1);
  }
}

function fillRandomUserAccountPassword(inputId) {
  const el = document.getElementById(inputId);
  if (!el) return;
  el.value = generateRandomUserAccountPassword();
}

function openUserAccountModal(accountId = '') {
  if (isUserPortalMode()) return;
  const modal = document.getElementById('user-account-modal');
  if (!modal) return;

  const accounts = ensureUserAccountsInitialized();
  const existing = accountId ? accounts.find(a => a.id === accountId) : null;

  document.getElementById('uacc-form-id').value = existing ? existing.id : '';
  document.getElementById('uacc-form-person-key').value = existing ? (existing.personKey || '') : '';
  document.getElementById('uacc-form-cccd').value = existing ? (existing.cccd || '') : '';

  const linkGroup = document.getElementById('uacc-member-link-group');
  if (linkGroup) {
    linkGroup.style.display = existing && existing.personKey ? 'none' : '';
  }
  populateUserAccountMemberSelect(existing?.personKey || '');

  const titleEl = document.getElementById('user-account-modal-title');
  if (titleEl) {
    titleEl.textContent = existing ? `Sửa tài khoản USER: ${existing.fullName}` : 'Thêm tài khoản USER mới';
  }

  document.getElementById('uacc-full-name').value = existing ? (existing.fullName || '') : '';
  document.getElementById('uacc-role-summary').value = existing ? (existing.roleSummary || '') : 'Đoàn viên / Hội viên KP9';
  document.getElementById('uacc-member-codes').value = existing ? (existing.memberCodes || '') : '';
  document.getElementById('uacc-username').value = existing ? (existing.username || '') : '';
  const pwInput = document.getElementById('uacc-password');
  if (pwInput) {
    if (existing) {
      pwInput.value = '';
      pwInput.required = false;
      pwInput.placeholder = 'Để trống nếu giữ nguyên mật khẩu hiện tại...';
    } else {
      pwInput.value = generateRandomUserAccountPassword();
      pwInput.required = true;
      pwInput.placeholder = 'Tối thiểu 6 ký tự...';
    }
  }
  document.getElementById('uacc-status').value = existing ? (existing.status || 'ACTIVE') : 'ACTIVE';
  document.getElementById('uacc-is-cadre').checked = existing ? Boolean(existing.isCadre) : false;

  modal.classList.add('open');
}

function closeUserAccountModal() {
  document.getElementById('user-account-modal')?.classList.remove('open');
}

async function handleUserAccountSubmit(event) {
  event.preventDefault();
  if (isUserPortalMode()) return;

  const id = (document.getElementById('uacc-form-id')?.value || '').trim();
  const personKey = (document.getElementById('uacc-form-person-key')?.value || '').trim();
  const cccd = (document.getElementById('uacc-form-cccd')?.value || '').trim();
  const fullName = (document.getElementById('uacc-full-name')?.value || '').trim();
  const roleSummary = (document.getElementById('uacc-role-summary')?.value || '').trim() || 'Đoàn viên – Hội viên';
  const memberCodes = (document.getElementById('uacc-member-codes')?.value || '').trim();
  const username = (document.getElementById('uacc-username')?.value || '').trim();
  const password = (document.getElementById('uacc-password')?.value || '').trim();
  const status = document.getElementById('uacc-status')?.value === 'LOCKED' ? 'LOCKED' : 'ACTIVE';
  const isCadre = Boolean(document.getElementById('uacc-is-cadre')?.checked);

  if (!fullName || !username || (!id && !password)) {
    showToast('Vui lòng nhập đầy đủ Họ tên, Username và Mật khẩu!', 'danger');
    return;
  }
  if (username.length < 4 || /\s/.test(username)) {
    showToast('Username phải từ 4 ký tự trở lên và không chứa khoảng trắng!', 'danger');
    return;
  }
  if (password && password.length < 6) {
    showToast('Mật khẩu USER phải có tối thiểu 6 ký tự!', 'danger');
    return;
  }

  const accounts = ensureUserAccountsInitialized();
  const dupUsername = accounts.find(
    a => a.id !== id && String(a.username || '').trim().toLowerCase() === username.toLowerCase()
  );
  if (dupUsername) {
    showToast(`Username "${username}" đã được cấp cho "${dupUsername.fullName}"! Vui lòng chọn Username khác.`, 'danger');
    return;
  }

  if (personKey) {
    const dupPerson = accounts.find(a => a.id !== id && a.personKey === personKey);
    if (dupPerson) {
      showToast(`Cá nhân này đã có tài khoản duy nhất "${dupPerson.username}" (quy định 1 người = 1 tài khoản)!`, 'danger');
      return;
    }
  }

  const nowIso = new Date().toISOString();
  if (id) {
    const idx = accounts.findIndex(a => a.id === id);
    if (idx === -1) return;
    if (window.KP9_SERVER_MODE && window.KP9_API?.updateAdminUserAccount) {
      const srvRes = await window.KP9_API.updateAdminUserAccount(id, {
        fullName,
        roleSummary,
        memberCodes,
        username,
        ...(password ? { password } : {}),
        status,
        isCadre
      });
      if (!handleServerWriteResult(srvRes, 'cập nhật tài khoản USER')) return;
      if (srvRes.account) {
        accounts[idx] = normalizeUserAccountRecord(srvRes.account);
        userAccountsMemoryCache = accounts;
      }
      if (password) {
        oneTimeVisibleUserPasswords.set(id, password);
      }
    } else {
      const nextHash = password ? hashAuthPassword(password) : accounts[idx].passwordHash;
      accounts[idx] = {
        ...accounts[idx],
        fullName,
        roleSummary,
        memberCodes,
        username,
        passwordHash: nextHash,
        status,
        isCadre,
        updatedAt: nowIso
      };
      if (password) {
        oneTimeVisibleUserPasswords.set(id, password);
        pendingServerRawPasswords.set(id, password);
      }
      saveUserAccountsList(accounts);
    }
    appendSecurityAuditLog('UPDATE_USER_ACCOUNT', `Cập nhật tài khoản USER "${username}" (${fullName})`);
    showToast(
      password
        ? `Đã cập nhật tài khoản "${username}" (mật khẩu mới hiển thị 1 lần trên bảng)!`
        : `Đã cập nhật tài khoản "${username}"!`,
      'success'
    );
  } else {
    const roster = buildUnifiedRosterPeopleList();
    const matchedPerson = personKey ? roster.find(p => p.personKey === personKey) : null;
    const newId = `uacc-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
    const newPayload = {
      id: newId,
      personKey: matchedPerson ? matchedPerson.personKey : personKey,
      cccd: matchedPerson ? matchedPerson.cccd : cccd,
      memberCodes: matchedPerson ? matchedPerson.memberCodes : memberCodes,
      fullName,
      roleSummary,
      orgScope: matchedPerson ? matchedPerson.orgScope : 'MANUAL',
      isCadre,
      username,
      password,
      status,
      source: matchedPerson ? 'AUTO_ROSTER' : 'MANUAL'
    };
    if (window.KP9_SERVER_MODE && window.KP9_API?.createAdminUserAccount) {
      const srvRes = await window.KP9_API.createAdminUserAccount(newPayload);
      if (!handleServerWriteResult(srvRes, 'tạo tài khoản USER')) return;
      if (srvRes.account) {
        accounts.push(normalizeUserAccountRecord(srvRes.account));
        userAccountsMemoryCache = accounts;
      }
      oneTimeVisibleUserPasswords.set(srvRes.account?.id || newId, srvRes.oneTimePassword || password);
    } else {
      const pwHash = hashAuthPassword(password);
      accounts.push({
        ...newPayload,
        passwordHash: pwHash,
        defaultUsername: username,
        defaultPasswordHash: pwHash,
        updatedAt: nowIso,
        lastRecoveredAt: ''
      });
      oneTimeVisibleUserPasswords.set(newId, password);
      pendingServerRawPasswords.set(newId, password);
      saveUserAccountsList(accounts);
    }
    appendSecurityAuditLog('CREATE_USER_ACCOUNT', `Tạo mới tài khoản USER "${username}" (${fullName})`);
    showToast(`Đã tạo tài khoản USER "${username}"! (Mật khẩu hiển thị 1 lần trên bảng để bạn sao chép).`, 'success');
  }

  closeUserAccountModal();
  renderUserAccountsView();
}

async function deleteUserAccount(accountId) {
  if (isUserPortalMode()) return;
  const accounts = ensureUserAccountsInitialized();
  const target = accounts.find(a => a.id === accountId);
  if (!target) return;

  const extraNote = target.personKey
    ? '\n(Lưu ý: nếu cá nhân này vẫn còn trong danh sách Đoàn/Hội và bạn bấm Đồng bộ lại sau này, hệ thống sẽ cấp lại tài khoản mới.)'
    : '';
  if (!confirm(`Bạn chắc chắn muốn xóa tài khoản USER "${target.username}" của "${target.fullName}"?${extraNote}`)) {
    return;
  }

  if (window.KP9_SERVER_MODE && window.KP9_API?.deleteAdminUserAccount) {
    const srvRes = await window.KP9_API.deleteAdminUserAccount(accountId);
    if (!handleServerWriteResult(srvRes, 'xóa tài khoản USER')) return;
    userAccountsMemoryCache = accounts.filter(a => a.id !== accountId);
  } else {
    const next = accounts.filter(a => a.id !== accountId);
    saveUserAccountsList(next);
  }
  oneTimeVisibleUserPasswords.delete(accountId);
  appendSecurityAuditLog('DELETE_USER_ACCOUNT', `Xóa tài khoản USER "${target.username}" (${target.fullName})`);
  renderUserAccountsView();
  showToast(`Đã xóa tài khoản "${target.username}".`, 'warning');
}

function getSelectedRecoverMode() {
  const checked = document.querySelector('input[name="uacc-recover-mode"]:checked');
  return checked ? checked.value : 'both';
}

function onChangeRecoverMode(mode) {
  const uWrap = document.getElementById('uacc-recover-username-wrap');
  const pWrap = document.getElementById('uacc-recover-password-wrap');
  const uInput = document.getElementById('uacc-recover-new-username');
  const pInput = document.getElementById('uacc-recover-new-password');
  if (uWrap) uWrap.style.display = (mode === 'username' || mode === 'both') ? '' : 'none';
  if (pWrap) pWrap.style.display = (mode === 'password' || mode === 'both') ? '' : 'none';
  if (uInput) uInput.required = (mode === 'username' || mode === 'both');
  if (pInput) pInput.required = (mode === 'password' || mode === 'both');
}

async function refreshAdminUserAccountsFromServer() {
  if (isUserPortalMode() || !window.KP9_SERVER_MODE || !window.KP9_API?.getAdminUserAccounts) {
    return false;
  }
  const sess = getUnifiedSession();
  if (!sess || sess.portalRole === 'USER') return false;
  const res = await window.KP9_API.getAdminUserAccounts();
  if (!res || !res.ok || !Array.isArray(res.accounts)) return false;

  const prevHashById = new Map(
    (Array.isArray(userAccountsMemoryCache) ? userAccountsMemoryCache : []).map((a) => [a.id, a.passwordHash])
  );
  const nextList = res.accounts.map(normalizeUserAccountRecord).filter(Boolean);
  nextList.forEach((acc) => {
    const prevHash = prevHashById.get(acc.id);
    if (prevHash && acc.passwordHash && prevHash !== acc.passwordHash) {
      oneTimeVisibleUserPasswords.delete(acc.id);
    }
  });
  userAccountsMemoryCache = nextList;
  renderUserAccountsView();
  return true;
}

function openUserAccountRecoverModal(accountId) {
  if (isUserPortalMode()) return;
  const modal = document.getElementById('user-account-recover-modal');
  if (!modal) return;

  const accounts = ensureUserAccountsInitialized();
  const acc = accounts.find(a => a.id === accountId);
  if (!acc) return;

  document.getElementById('uacc-recover-id').value = acc.id;

  const summaryEl = document.getElementById('uacc-recover-summary');
  if (summaryEl) {
    summaryEl.innerHTML = `
      <div><strong>👤 Cá nhân:</strong> ${escapeHtml(acc.fullName)} (${escapeHtml(acc.roleSummary || 'Đoàn viên – Hội viên')})</div>
      <div><strong>📌 Hiện tại:</strong> Username <code>${escapeHtml(acc.username)}</code> • Mật khẩu: <code>🔒 Đã băm (1 chiều)</code></div>
      <div><strong>↺ Khôi phục chuẩn:</strong> Username <code>kp9@phutho</code> • Mật khẩu <code>Kp9@123</code></div>
    `;
  }

  document.getElementById('uacc-recover-new-username').value = 'kp9@phutho';
  document.getElementById('uacc-recover-new-password').value = 'Kp9@123';

  const bothRadio = document.querySelector('input[name="uacc-recover-mode"][value="both"]');
  if (bothRadio) bothRadio.checked = true;
  onChangeRecoverMode('both');

  const resBox = document.getElementById('uacc-recover-result-box');
  if (resBox) {
    resBox.style.display = 'none';
    resBox.innerHTML = '';
  }

  modal.classList.add('open');
}

function closeUserAccountRecoverModal() {
  document.getElementById('user-account-recover-modal')?.classList.remove('open');
}

function resetRecoverUsernameToDefault() {
  const uInput = document.getElementById('uacc-recover-new-username');
  if (uInput) uInput.value = 'kp9@phutho';
}

function resetRecoverPasswordToDefault() {
  const pInput = document.getElementById('uacc-recover-new-password');
  if (pInput) pInput.value = 'Kp9@123';
}

async function handleUserAccountRecoverSubmit(event) {
  event.preventDefault();
  if (isUserPortalMode()) return;

  const id = (document.getElementById('uacc-recover-id')?.value || '').trim();
  const mode = getSelectedRecoverMode();
  const accounts = ensureUserAccountsInitialized();
  const idx = accounts.findIndex(a => a.id === id);
  if (idx === -1) return;

  const current = accounts[idx];
  let nextUsername = current.username;
  let nextPasswordHash = current.passwordHash;
  let issuedRawPassword = '';

  if (mode === 'username' || mode === 'both') {
    const val = (document.getElementById('uacc-recover-new-username')?.value || '').trim() || 'kp9@phutho';
    if (val.length < 4 || /\s/.test(val)) {
      showToast('Username khôi phục phải từ 4 ký tự trở lên và không chứa khoảng trắng!', 'danger');
      return;
    }
    if (val.toLowerCase() !== 'kp9@phutho') {
      const dup = accounts.find(a => a.id !== id && String(a.username || '').trim().toLowerCase() === val.toLowerCase());
      if (dup) {
        showToast(`Username "${val}" đang thuộc về "${dup.fullName}"! Vui lòng chọn Username khác.`, 'danger');
        return;
      }
    }
    nextUsername = val;
  }

  if (mode === 'password' || mode === 'both') {
    const pw = (document.getElementById('uacc-recover-new-password')?.value || '').trim() || 'Kp9@123';
    if (pw.length < 6) {
      showToast('Mật khẩu khôi phục phải có tối thiểu 6 ký tự!', 'danger');
      return;
    }
    issuedRawPassword = pw;
    nextPasswordHash = hashAuthPassword(pw);
  }

  if (window.KP9_SERVER_MODE && window.KP9_API?.recoverAdminUserAccount) {
    const srvRes = await window.KP9_API.recoverAdminUserAccount(id, {
      mode,
      newUsername: nextUsername,
      newPassword: issuedRawPassword
    });
    if (!srvRes || !srvRes.ok) {
      showToast(srvRes?.error || 'Không thể khôi phục tài khoản trên máy chủ!', 'danger');
      return;
    }
    if (srvRes.account) {
      accounts[idx] = normalizeUserAccountRecord(srvRes.account);
      userAccountsMemoryCache = accounts;
    }
    nextUsername = srvRes.issuedUsername || nextUsername;
    if (srvRes.issuedPassword) {
      issuedRawPassword = srvRes.issuedPassword;
      oneTimeVisibleUserPasswords.set(current.id, issuedRawPassword);
    }
  } else {
    const nowIso = new Date().toISOString();
    accounts[idx] = {
      ...current,
      username: nextUsername,
      passwordHash: nextPasswordHash,
      status: 'ACTIVE',
      updatedAt: nowIso,
      lastRecoveredAt: nowIso
    };
    if (issuedRawPassword) {
      oneTimeVisibleUserPasswords.set(current.id, issuedRawPassword);
      pendingServerRawPasswords.set(current.id, issuedRawPassword);
      await saveEncryptedUserSelfProfile(accounts[idx], issuedRawPassword);
    }
    saveUserAccountsList(accounts);
  }

  resetLoginGuard(USER_LOGIN_GUARD_KEY);

  const modeLabel = mode === 'username' ? 'Username' : mode === 'password' ? 'Mật khẩu' : 'cả Username & Mật khẩu';
  appendSecurityAuditLog(
    'RECOVER_USER_ACCOUNT',
    `Khôi phục ${modeLabel} cho "${current.fullName}" -> username: ${nextUsername}`
  );
  renderUserAccountsView();

  const resBox = document.getElementById('uacc-recover-result-box');
  if (resBox) {
    resBox.style.display = 'block';
    resBox.innerHTML = `
      <div><strong>✅ Đã khôi phục ${escapeHtml(modeLabel)} cho ${escapeHtml(current.fullName)}!</strong></div>
      <div style="margin-top:6px;">
        Username: <code>${escapeHtml(nextUsername)}</code>
        ${issuedRawPassword ? ` • Mật khẩu mới (chỉ hiện 1 lần): <code>${escapeHtml(issuedRawPassword)}</code>` : ''}
      </div>
      ${issuedRawPassword ? `
        <div style="margin-top:8px;">
          <button type="button" class="btn btn-outline btn-xs" onclick="copyUserAccountCreds('${escapeHtml(current.id)}')">📋 Sao chép gửi cho USER</button>
        </div>
      ` : ''}
    `;
  }
  showToast(`Đã khôi phục ${modeLabel} cho ${current.fullName}!`, 'success');
}

let userAccountsLiveSyncBound = false;

function initUserAccountsModals() {
  ['user-account-modal', 'user-account-recover-modal', 'user-personal-profile-modal', 'user-self-security-modal'].forEach((modalId) => {
    const m = document.getElementById(modalId);
    if (m && !m.dataset.boundBackdrop) {
      m.dataset.boundBackdrop = '1';
      m.addEventListener('click', (e) => {
        if (e.target === m) m.classList.remove('open');
      });
    }
  });

  if (!userAccountsLiveSyncBound && !isUserPortalMode()) {
    userAccountsLiveSyncBound = true;
    window.addEventListener('focus', () => {
      if (document.getElementById('view-accounts')?.classList.contains('active')) {
        if (window.KP9_SERVER_MODE) {
          refreshAdminUserAccountsFromServer();
        } else if (mergeUserAuthIndexIntoAdminAccounts({ persist: true })) {
          renderUserAccountsView();
        }
      }
    });
    window.addEventListener('storage', (e) => {
      if (window.KP9_SERVER_MODE) return;
      if (e.key === USER_AUTH_INDEX_KEY) {
        if (mergeUserAuthIndexIntoAdminAccounts({ persist: true })) {
          renderUserAccountsView();
        }
      } else if (e.key === USER_ACCOUNTS_STORAGE_KEY && !isSensitiveStorageLocked()) {
        userAccountsMemoryCache = null;
        renderUserAccountsView();
      }
    });
  }
}

// ==========================================================================
// XEM THÔNG TIN CÁ NHÂN & ĐỔI USER / MẬT KHẨU TẠI CỔNG USER
// ==========================================================================

function getCurrentLoggedInUserProfileBundle() {
  const sess = getUnifiedSession();
  if (!sess) return null;
  const accounts = ensureUserAccountsInitialized();
  const uname = String(sess.username || '').trim().toLowerCase();
  const account = accounts.find(
    (a) => (sess.accountId && a.id === sess.accountId) || String(a.username || '').trim().toLowerCase() === uname
  ) || null;

  const pKey = account?.personKey || '';
  const cccd = account?.cccd || '';
  const doanMember = (Array.isArray(doanMembers) ? doanMembers : []).find(
    (m) => (pKey && m.personKey === pKey) || (cccd && m.cccd === cccd)
  ) || null;
  const hoiMember = (Array.isArray(hoiMembers) ? hoiMembers : []).find(
    (m) => (pKey && m.personKey === pKey) || (cccd && m.cccd === cccd)
  ) || null;

  return { sess, account, doanMember, hoiMember };
}

async function openUserPersonalProfileModal() {
  if (!isUserPortalMode()) return;
  const modal = document.getElementById('user-personal-profile-modal');
  if (!modal) return;

  await restorePersistedMemberAvatars();
  const bundle = getCurrentLoggedInUserProfileBundle();
  if (!bundle) {
    showToast('Vui lòng đăng nhập để xem thông tin cá nhân.', 'warning');
    return;
  }

  const { sess, account, doanMember, hoiMember } = bundle;
  const primary = doanMember || hoiMember;
  const fullName = primary?.name || account?.fullName || sess.fullName || sess.username || 'Đoàn viên – Hội viên KP9';
  const fallbackAvatar = (!doanMember && hoiMember) ? 'assets/images/HoiVien.png' : 'assets/images/DoanVien.png';
  const avatarSrc = resolveKp9AssetPath(primary?.avatar || fallbackAvatar, fallbackAvatar);

  const avatarImg = document.getElementById('uprof-avatar-img');
  if (avatarImg) {
    avatarImg.src = avatarSrc;
    avatarImg.onerror = () => { avatarImg.src = fallbackAvatar; };
  }

  const nameEl = document.getElementById('uprof-full-name');
  if (nameEl) nameEl.textContent = fullName;

  const badgesEl = document.getElementById('uprof-badges');
  if (badgesEl) {
    const badges = [];
    if (doanMember?.code) badges.push(`<span class="uacc-badge doan">📘 ${escapeHtml(doanMember.code)}</span>`);
    if (hoiMember?.code) badges.push(`<span class="uacc-badge hoi">🕊️ ${escapeHtml(hoiMember.code)}</span>`);
    if (account?.isCadre || isDoanCadreRole(doanMember?.role) || isHoiCadreRole(hoiMember?.role)) {
      badges.push(`<span class="uacc-badge cadre">🎖️ Cán bộ Đoàn – Hội</span>`);
    }
    if (doanMember && hoiMember) {
      badges.push(`<span class="uacc-badge merged">🔗 Đoàn viên &amp; Hội viên KP9</span>`);
    }
    if (badges.length === 0) {
      badges.push(`<span class="uacc-badge manual">👤 Tài khoản USER</span>`);
    }
    badgesEl.innerHTML = badges.join('');
  }

  const noteEl = document.getElementById('uprof-account-note');
  if (noteEl) {
    noteEl.innerHTML = primary
      ? `Username đăng nhập: <code>${escapeHtml(account?.username || sess.username)}</code> • Dữ liệu đồng bộ từ hồ sơ lưu trữ nội bộ.`
      : `Username đăng nhập: <code>${escapeHtml(account?.username || sess.username)}</code> • ${
          window.KP9_SERVER_MODE
            ? 'Tài khoản độc lập chưa liên kết hồ sơ Đoàn viên / Hội viên chi tiết.'
            : 'Hồ sơ chi tiết (CCCD, SĐT, ngày sinh...) đang được mã hóa riêng bên ADMIN; để xem đầy đủ hãy dùng chế độ Server hoặc ADMIN bấm Khôi phục (🔑) lại 1 lần trên trình duyệt này.'
        }`;
  }

  const gridEl = document.getElementById('uprof-details-grid');
  if (gridEl) {
    const fields = [];
    let unitsSectionHtml = '';
    if (primary) {
      fields.push(
        { label: 'Họ và tên', value: fullName },
        { label: 'Mã Đoàn viên / Hội viên', value: [doanMember?.code, hoiMember?.code].filter(Boolean).join(' • ') || '—' },
        { label: 'Số thẻ ĐV điện tử / Định danh', value: primary.cardNumber || 'Chưa cập nhật' },
        { label: 'Ngày sinh', value: primary.dob || 'Chưa cập nhật' },
        { label: 'Số điện thoại', value: primary.phone || 'Chưa cập nhật' },
        { label: 'Số CCCD', value: primary.cccd || 'Chưa cập nhật' },
        ...(doanMember ? [{ label: 'Ngày vào Đoàn', value: doanMember.doanJoinDate || 'Chưa cập nhật' }] : []),
        { label: 'Nơi sinh', value: primary.birthPlace || 'Chưa cập nhật' },
        { label: 'Quê quán', value: primary.hometown || 'Chưa cập nhật' },
        { label: 'Trình độ học vấn', value: primary.education || 'Chưa cập nhật' },
        { label: 'Trình độ LLCT', value: primary.politicalTheory || 'Chưa cập nhật' },
        { label: 'Nghề nghiệp', value: primary.occupation || 'Chưa cập nhật' },
        { label: 'Chức vụ Đoàn / Hội', value: account?.roleSummary || [doanMember?.role, hoiMember?.role].filter(Boolean).join(' • ') || '—' },
        { label: 'Trạng thái sinh hoạt', value: primary.activityStatus || 'Đang sinh hoạt' }
      );

      if (doanMember) {
        const doanCfg = normalizeUnitConfig(doanMember.unitConfig);
        const doanUnit1Lines = [
          `Đoàn ${doanCfg.unit1?.wardName || 'Phường Phú Thọ'}`,
          doanCfg.unit1?.chiDoan || KP9_CONFIG.doanName
        ].filter(Boolean);
        const doanUnit2Lines = (doanCfg.count === 2 && Array.isArray(doanCfg.unit2?.tiers) && doanCfg.unit2.tiers.length > 0)
          ? doanCfg.unit2.tiers.map(t => String(t || '').trim()).filter(Boolean)
          : [];
        unitsSectionHtml += `
          <div class="uprof-field full-width uprof-units-wrapper">
            <span class="uprof-field-label">Đơn vị hoạt động Đoàn Thanh niên</span>
            <div class="uprof-units-row">
              <div class="uprof-unit-box">
                <span class="uprof-unit-tag">Đơn vị 1</span>
                <div class="uprof-unit-lines">
                  ${doanUnit1Lines.map(line => `<div>${escapeHtml(line)}</div>`).join('')}
                </div>
              </div>
              <div class="uprof-unit-box ${doanUnit2Lines.length === 0 ? 'is-empty' : ''}">
                <span class="uprof-unit-tag">Đơn vị 2</span>
                <div class="uprof-unit-lines">
                  ${doanUnit2Lines.length > 0
                    ? doanUnit2Lines.map(line => `<div>${escapeHtml(line)}</div>`).join('')
                    : '<div class="uprof-unit-empty">Không đăng ký đơn vị 2</div>'}
                </div>
              </div>
            </div>
          </div>
        `;
      }

      if (hoiMember) {
        const hoiCfg = normalizeHoiUnitConfig(hoiMember.unitConfig);
        const hoiWard = hoiCfg.unit1?.wardName || 'Phường Phú Thọ';
        const hoiChiHoi = hoiCfg.unit1?.chiDoan || KP9_CONFIG.hoiName;
        unitsSectionHtml += `
          <div class="uprof-field full-width uprof-units-wrapper">
            <span class="uprof-field-label">Đơn vị hoạt động Hội LHTN Việt Nam</span>
            <div class="uprof-units-row">
              <div class="uprof-unit-box">
                <span class="uprof-unit-tag" style="background:#dcfce7;color:#15803d;">Ủy ban Hội cấp Phường</span>
                <div class="uprof-unit-lines">
                  <div>Ủy ban Hội LHTN ${escapeHtml(hoiWard)}</div>
                </div>
              </div>
              <div class="uprof-unit-box">
                <span class="uprof-unit-tag" style="background:#dcfce7;color:#15803d;">Chi hội trực thuộc</span>
                <div class="uprof-unit-lines">
                  <div>${escapeHtml(hoiChiHoi)}</div>
                </div>
              </div>
            </div>
          </div>
        `;
      }
    } else {
      fields.push(
        { label: 'Họ và tên', value: fullName },
        { label: 'Username đăng nhập', value: account?.username || sess.username || '—' },
        { label: 'Vai trò', value: account?.roleSummary || sess.roleSummary || 'Đoàn viên – Hội viên KP9' },
        { label: 'Trạng thái tài khoản', value: account?.status === 'LOCKED' ? 'Tạm khóa' : 'Đang hoạt động' }
      );
    }

    gridEl.innerHTML = fields.map((f) => `
      <div class="uprof-field ${f.fullWidth ? 'full-width' : ''}">
        <span class="uprof-field-label">${escapeHtml(f.label)}</span>
        <strong class="uprof-field-value">${escapeHtml(f.value)}</strong>
      </div>
    `).join('') + unitsSectionHtml;
  }

  modal.classList.add('open');
}

function closeUserPersonalProfileModal() {
  document.getElementById('user-personal-profile-modal')?.classList.remove('open');
}

function refreshUserSelfSecurityBanner() {
  const bundle = getCurrentLoggedInUserProfileBundle();
  const acc = bundle?.account;
  const sess = bundle?.sess;
  const fullNameEl = document.getElementById('user-sec-modal-fullname');
  const unameEl = document.getElementById('user-sec-current-username');

  if (fullNameEl) fullNameEl.textContent = acc?.fullName || sess?.fullName || KP9_CONFIG.scopeLabel;
  if (unameEl) unameEl.textContent = acc?.username || sess?.username || '';
}

function openUserSelfSecurityModal() {
  if (!isUserPortalMode()) return;
  const modal = document.getElementById('user-self-security-modal');
  if (!modal) return;
  refreshUserSelfSecurityBanner();
  ['user-sec-cur-pw-u', 'user-sec-new-username', 'user-sec-confirm-username', 'user-sec-cur-pw-p', 'user-sec-new-password', 'user-sec-confirm-password'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  const uMsg = document.getElementById('user-sec-username-match-msg');
  const pMsg = document.getElementById('user-sec-password-match-msg');
  if (uMsg) { uMsg.textContent = ''; uMsg.className = 'sec-match-msg'; }
  if (pMsg) { pMsg.textContent = ''; pMsg.className = 'sec-match-msg'; }
  modal.classList.add('open');
}

function closeUserSelfSecurityModal() {
  document.getElementById('user-self-security-modal')?.classList.remove('open');
}

function checkUserSelfUsernameMatch() {
  const v1 = (document.getElementById('user-sec-new-username')?.value || '').trim();
  const v2 = (document.getElementById('user-sec-confirm-username')?.value || '').trim();
  const msg = document.getElementById('user-sec-username-match-msg');
  if (!msg) return;
  if (!v1 && !v2) {
    msg.textContent = '';
    msg.className = 'sec-match-msg';
  } else if (v1 === v2) {
    msg.textContent = '✓ Hai ô Username khớp nhau';
    msg.className = 'sec-match-msg ok';
  } else {
    msg.textContent = '✕ Hai ô Username chưa khớp nhau';
    msg.className = 'sec-match-msg err';
  }
}

function checkUserSelfPasswordMatch() {
  const v1 = document.getElementById('user-sec-new-password')?.value || '';
  const v2 = document.getElementById('user-sec-confirm-password')?.value || '';
  const msg = document.getElementById('user-sec-password-match-msg');
  if (!msg) return;
  if (!v1 && !v2) {
    msg.textContent = '';
    msg.className = 'sec-match-msg';
  } else if (v1 === v2) {
    msg.textContent = '✓ Hai ô Mật khẩu khớp nhau';
    msg.className = 'sec-match-msg ok';
  } else {
    msg.textContent = '✕ Hai ô Mật khẩu chưa khớp nhau';
    msg.className = 'sec-match-msg err';
  }
}

async function handleUserSelfUpdateUsername(event) {
  event.preventDefault();
  if (!isUserPortalMode()) return;

  const curPw = document.getElementById('user-sec-cur-pw-u')?.value || '';
  const newU = (document.getElementById('user-sec-new-username')?.value || '').trim();
  const confirmU = (document.getElementById('user-sec-confirm-username')?.value || '').trim();

  const bundle = getCurrentLoggedInUserProfileBundle();
  const acc = bundle?.account;
  if (!acc) {
    showToast('Không tìm thấy tài khoản hiện tại trong hệ thống.', 'danger');
    return;
  }
  if (!window.KP9_SERVER_MODE && (!curPw || !acc.passwordHash || hashAuthPassword(curPw) !== acc.passwordHash)) {
    showToast('Mật khẩu hiện tại không chính xác!', 'danger');
    return;
  }
  if (!newU || newU.length < 4 || /\s/.test(newU)) {
    showToast('Username mới phải từ 4 ký tự trở lên và không chứa khoảng trắng!', 'danger');
    return;
  }
  if (newU !== confirmU) {
    showToast('Hai ô nhập Username mới chưa khớp nhau!', 'danger');
    return;
  }

  if (window.KP9_SERVER_MODE && window.KP9_API?.changeUsername) {
    const res = await window.KP9_API.changeUsername(curPw, newU);
    if (!res || !res.ok) {
      showToast(res?.error || 'Không thể đổi Username trên máy chủ!', 'danger');
      return;
    }
    const accounts = ensureUserAccountsInitialized();
    const idx = accounts.findIndex((a) => a.id === acc.id);
    if (idx !== -1) {
      accounts[idx] = { ...accounts[idx], username: newU, updatedAt: new Date().toISOString() };
      userAccountsMemoryCache = accounts;
    }
  } else {
    const accounts = ensureUserAccountsInitialized();
    const dup = accounts.find(
      (a) => a.id !== acc.id && String(a.username || '').trim().toLowerCase() === newU.toLowerCase()
    );
    if (dup) {
      showToast(`Username "${newU}" đã được sử dụng! Vui lòng chọn Username khác.`, 'danger');
      return;
    }

    const idx = accounts.findIndex((a) => a.id === acc.id);
    if (idx === -1) return;
    accounts[idx] = {
      ...accounts[idx],
      username: newU,
      updatedAt: new Date().toISOString()
    };
    saveUserAccountsList(accounts);
  }

  const sess = getUnifiedSession();
  if (sess) {
    setUnifiedSession({
      ...sess,
      username: newU,
      accountId: acc.id
    }, Boolean(sess.remember));
    const existingPrefill = getRememberedLoginPrefill();
    if (existingPrefill) {
      setRememberedLoginPrefill(newU, true);
    }
  }
  const userLabel = document.getElementById('current-user-label');
  if (userLabel) {
    userLabel.textContent = acc.fullName ? `${acc.fullName} (${newU})` : newU;
  }
  appendSecurityAuditLog('USER_SELF_UPDATE_USERNAME', `USER đổi username "${acc.username}" -> "${newU}"`);
  refreshUserSelfSecurityBanner();
  ['user-sec-cur-pw-u', 'user-sec-new-username', 'user-sec-confirm-username'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  checkUserSelfUsernameMatch();
  showToast(`Đã đổi Username thành "${newU}"!`, 'success');
}

async function handleUserSelfUpdatePassword(event) {
  event.preventDefault();
  if (!isUserPortalMode()) return;

  const curPw = document.getElementById('user-sec-cur-pw-p')?.value || '';
  const newP = document.getElementById('user-sec-new-password')?.value || '';
  const confirmP = document.getElementById('user-sec-confirm-password')?.value || '';

  const bundle = getCurrentLoggedInUserProfileBundle();
  const acc = bundle?.account;
  if (!acc) {
    showToast('Không tìm thấy tài khoản hiện tại trong hệ thống.', 'danger');
    return;
  }
  if (!window.KP9_SERVER_MODE && (!curPw || !acc.passwordHash || hashAuthPassword(curPw) !== acc.passwordHash)) {
    showToast('Mật khẩu hiện tại không chính xác!', 'danger');
    return;
  }
  if (newP.length < 6 || /\s/.test(newP)) {
    showToast('Mật khẩu mới phải từ 6 ký tự trở lên và không chứa khoảng trắng!', 'danger');
    return;
  }
  if (newP !== confirmP) {
    showToast('Hai ô nhập Mật khẩu mới chưa khớp nhau!', 'danger');
    return;
  }

  if (window.KP9_SERVER_MODE && window.KP9_API?.changePassword) {
    const res = await window.KP9_API.changePassword(curPw, newP);
    if (!res || !res.ok) {
      showToast(res?.error || 'Không thể đổi Mật khẩu trên máy chủ!', 'danger');
      return;
    }
  } else {
    const accounts = ensureUserAccountsInitialized();
    const idx = accounts.findIndex((a) => a.id === acc.id);
    if (idx === -1) return;
    accounts[idx] = {
      ...accounts[idx],
      passwordHash: hashAuthPassword(newP),
      updatedAt: new Date().toISOString()
    };
    saveUserAccountsList(accounts);
    await saveEncryptedUserSelfProfile(accounts[idx], newP);
  }
  const existingPrefill = getRememberedLoginPrefill();
  if (existingPrefill) {
    setRememberedLoginPrefill(acc.username, true);
  }
  appendSecurityAuditLog('USER_SELF_UPDATE_PASSWORD', `USER "${acc.username}" tự đổi mật khẩu`);
  refreshUserSelfSecurityBanner();
  ['user-sec-cur-pw-p', 'user-sec-new-password', 'user-sec-confirm-password'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  checkUserSelfPasswordMatch();
  showToast('Đã cập nhật Mật khẩu mới thành công!', 'success');
}
