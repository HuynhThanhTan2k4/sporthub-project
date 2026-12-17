# Quy chuẩn Thiết kế & Style Guide — SportHub (`Turf & Floodlight`)

Tài liệu này quy định thống nhất ngôn ngữ thiết kế, hệ thống Design Tokens, bố cục, component dùng chung và quy tắc chống lệch giao diện cho toàn bộ sản phẩm **SportHub**, đồng bộ trực tiếp với hợp đồng kỹ thuật tại [DESIGN.md](file:///c:/Users/ACER/Desktop/sporthub-project/DESIGN.md) và cấu hình `@theme` trong [index.css](file:///c:/Users/ACER/Desktop/sporthub-project/sporthub-fe/src/index.css).

---

## 1. Định vị Thị giác & Hai Chế độ Bề mặt (Surface Modes)

SportHub sử dụng ngôn ngữ thị giác **Turf & Floodlight (Sân Cỏ & Ánh Đèn Đêm)**: nền xanh bạc hà dịu mắt (`page`) làm chủ đạo, kết hợp các sắc độ xanh cỏ đậm (`forest`, `emerald`, `dark-emerald`) cho cấu trúc và sắc vàng ấm (`champagne`, `gold`) cho điểm nhấn sân đêm.

Toàn bộ ứng dụng chia làm 2 chế độ bề mặt dùng chung 1 bộ DNA:

| Chế độ bề mặt | Phạm vi Route | Layout | Mục tiêu & Mật độ |
| :--- | :--- | :--- | :--- |
| **Consumer Discovery & Booking** (`persuade` + `experience`) | `/home`, `/fields`, `/fields/:id`, `/booking`, `/account/*` | `MainLayout` ([main-layout.jsx](file:///c:/Users/ACER/Desktop/sporthub-project/sporthub-fe/src/layouts/main-layout.jsx)) | Khoảng thở rộng (`py-16 sm:py-20`), tiêu đề `Barlow Condensed` in hoa mạnh mẽ, dẫn dắt người chơi từ tìm sân → chọn ca 90p → giữ chỗ 180s & VietQR. |
| **Operational Workbenches** (`operate`) | `/owner/*`, `/admin/*` | `WorkspaceLayout` ([workspace-layout.jsx](file:///c:/Users/ACER/Desktop/sporthub-project/sporthub-fe/src/layouts/workspace-layout.jsx)) | Mật độ thông tin gọn (`p-4 sm:p-6`, bảng `text-xs`), sidebar neo tối `dark-emerald` cố định `256px`, ưu tiên quét KPI, lọc đơn và thao tác đối soát 1 chạm. |

---

## 2. Từ điển Design Tokens Chuẩn (`@theme`)

### 2.1. Bảng màu Thương hiệu & Nền tảng

| Token CSS (`index.css`) | Class Tailwind v4 | Mã Hex | Tương đương OKLCH (xấp xỉ) | Vai trò ngữ nghĩa & Ghép cặp tương phản (WCAG AA) |
| :--- | :--- | :--- | :--- | :--- |
| `--color-dark-emerald` | `dark-emerald` | `#0E241F` | `oklch(0.24 0.04 172)` | Footer, Sidebar Admin/Owner, badge nổi trên ảnh sân (chữ `#FFFFFF` hoặc `champagne`). |
| `--color-forest` | `forest` | `#18382D` | `oklch(0.32 0.05 166)` | Tiêu đề `h1–h6`, trạng thái hover nút chính, chữ nhấn trên nền sáng (`page`, `surface`, `champagne`). |
| `--color-emerald` | `emerald` | `#295A50` | `oklch(0.44 0.06 168)` | Màu thương hiệu chính (`primary`): nền nút chính, giá tiền, icon định vị, viền hover thẻ. |
| `--color-muted-emerald` | `muted-emerald` | `#406A5C` | `oklch(0.49 0.05 166)` | Eyebrow label phía trên tiêu đề section, phụ chú kỹ thuật. |
| `--color-soft-green` | `soft-green` | `#8FB9A8` | `oklch(0.75 0.05 163)` | Điểm nhấn viền phụ và trạng thái trung tính nhẹ. |
| `--color-light-green` | `light-green` | `#CFE5DA` | `oklch(0.90 0.03 158)` | Đường viền cấu trúc `1px` cho Card, Input, Table header, Divider. |
| `--color-mint` | `mint` | `#CBE3D5` | `oklch(0.89 0.03 156)` | Nền nhấn nhẹ cho badge phụ hoặc tag sân. |
| `--color-pale-green` | `pale-green` | `#EAF4EE` | `oklch(0.95 0.02 156)` | Nền section xen kẽ, hộp thông tin loại sân, nền hover bảng. |
| `--color-page` | `page` | `#F6FAF7` / `#0B1713` (Dark) | `oklch(0.98 0.01 154)` / `oklch(0.19 0.03 166)` | Màu nền tổng thể (`body` background) — chuyển sang đêm sân cỏ dịu mắt khi bật Dark Mode. |
| `--color-surface` | `bg-surface` | `#FFFFFF` / `#12251F` (Dark) | `oklch(1.00 0 0)` / `oklch(0.24 0.03 166)` | Bề mặt Card nổi, Modal, Bảng dữ liệu, Input. |
| `--color-surface-elevated` | `bg-surface-elevated` | `#FFFFFF` / `#173028` (Dark) | `oklch(1.00 0 0)` / `oklch(0.28 0.04 166)` | Popover, Dropdown, Dialog nổi bậc cao hơn trong Dark Mode. |
| `--color-surface-muted` | `bg-surface-muted` | `#EAF4EE` / `#18322A` (Dark) | `oklch(0.95 0.02 156)` / `oklch(0.29 0.04 166)` | Nền phụ cho tag, header bảng, hàng chưa đọc. |
| `--color-border-subtle` | `border-border-subtle` | `#CFE5DA` / `#294D40` (Dark) | `oklch(0.90 0.03 158)` / `oklch(0.39 0.05 166)` | Đường viền `1px` cho Card, Input, Divider đồng bộ cả 2 chế độ. |
| `--color-heading` | `text-heading` | `#18382D` / `#ECF7F2` (Dark) | `oklch(0.32 0.05 166)` / `oklch(0.96 0.02 162)` | Tiêu đề `h1–h6` trên nền sáng/tối (đảm bảo tương phản > 10:1). |
| `--color-accent` | `text-accent` | `#295A50` / `#5FD4B3` (Dark) | `oklch(0.44 0.06 168)` / `oklch(0.80 0.12 166)` | Giá tiền, icon nhấn, tab active, link trên nền `surface`. |
| `--color-gold` | `gold` | `#C9A227` | `oklch(0.73 0.14 86)` | Hover nút vàng, điểm nhấn biểu tượng ngôi sao. |
| `--color-champagne` | `champagne` | `#D8B866` | `oklch(0.79 0.10 86)` | Nút CTA vàng trên nền tối, highlight từ khóa trong tiêu đề Footer, mục active trên Sidebar. |
| `--color-ink` | `ink` | `#252C29` / `#DCEBE4` (Dark) | `oklch(0.28 0.01 160)` / `oklch(0.92 0.02 160)` | Màu chữ nội dung mặc định (`body`). |
| `--color-ink-muted` | `ink-muted` | `#52645B` / `#9CB8AC` (Dark) | `oklch(0.48 0.02 162)` / `oklch(0.75 0.03 162)` | Văn bản phụ, địa chỉ, mô tả ngắn, nhãn cột bảng. |

### 2.2. Bảng màu Trạng thái Nghiệp vụ (Semantic Status Tokens)

| Ngữ cảnh | Trạng thái | Kiểu hiển thị chuẩn |
| :--- | :--- | :--- |
| **Đơn đặt sân** | `PENDING` (Đang giữ chỗ 180s) | Nền `bg-amber-50`, chữ `text-amber-700`, viền `border-amber-200` |
| **Đơn đặt sân** | `CONFIRMED` / `PAID` | Nền `bg-emerald-50`, chữ `text-emerald-700`, viền `border-emerald-200` |
| **Đơn đặt sân** | `CANCELLED` / `LOCKED` | Nền `bg-rose-50`, chữ `text-rose-700`, viền `border-rose-200` |
| **Đơn đặt sân** | `EXPIRED` / `INACTIVE` | Nền `bg-gray-100`, chữ `text-gray-600`, viền `border-gray-200` |
| **Tài khoản / Đối tác** | `PENDING_APPROVAL` (Chủ sân chờ duyệt) | Nền `bg-amber-50`, chữ `text-amber-700` kèm nút `Phê duyệt` nổi bật |

---

## 3. Bảng Quy chuẩn Đồng bộ Token (Token Drift Normalization Map)

Một số màn hình vận hành mới bổ sung hiện đang dùng mã hex cục bộ hoặc thang `emerald-*` mặc định của Tailwind. Khi chỉnh sửa hoặc phát triển thêm tính năng, bắt buộc quy đổi theo bảng sau để giữ **100% đồng nhất thị giác**:

| Giá trị cục bộ hiện có | Token chuẩn thay thế | Class Tailwind v4 tương ứng |
| :--- | :--- | :--- |
| `#0f291e` (Sidebar, tiêu đề đậm) | `dark-emerald` / `forest` | `bg-dark-emerald`, `text-forest` |
| `#0f4c3a` / `#0b3b2d` (Nút bấm & giá tiền) | `emerald` / `forest` | `bg-emerald hover:bg-forest`, `text-emerald` |
| `#f4f7f5` / `#f8fbf9` (Nền trang & header bảng) | `page` / `pale-green` | `bg-page`, `bg-pale-green/50` |
| `border-emerald-100` / `border-emerald-200` | `light-green` | `border-light-green` |
| `#d4af37` / `#f5d76e` (Badge logo & active nav) | `champagne` / `gold` | `bg-champagne`, `text-champagne`, `hover:bg-gold` |
| `#1b3a2d` / `#4a6357` (Nhãn & mô tả phụ) | `ink` / `ink-muted` | `text-ink`, `text-ink-muted` |

---

## 4. Hệ thống Chữ viết & Định dạng Dữ liệu (Typography & Data)

| Token | Font Family | Kích thước & Weight | Quy tắc sử dụng bắt buộc |
| :--- | :--- | :--- | :--- |
| `logo` | `Permanent Marker` | `1.75rem` / `400` | **Chỉ dùng duy nhất** cho chữ thương hiệu `SPORTHUB` ở Navbar & Footer. |
| `display-xl` | `Barlow Condensed` | `3rem` / `700` | Tiêu đề Hero & các heading chính section (`uppercase tracking-tight`). |
| `heading-lg` | `Barlow Condensed` | `1.875rem` / `700` | Tiêu đề trang chi tiết sân, tiêu đề modal lớn, tổng tiền thanh toán. |
| `heading-md` | `Barlow Condensed` | `1.5rem` / `700` | Tên cụm sân trên `FieldCard` (`uppercase tracking-wide`). |
| `button-label` | `Barlow Condensed` | `1rem` / `600` | Nhãn toàn bộ nút `<Button />` (`tracking-wide`). |
| `body-md` / `body-sm` | `Manrope` | `1rem`–`0.875rem` / `500` | Nội dung mô tả, input form, địa chỉ, nhận xét đánh giá (hiển thị dấu tiếng Việt rõ nét). |
| `caption-xs` | `Manrope` | `0.75rem` / `600` | Nhãn trường form, metadata bảng quản trị, badge trạng thái. |
| `mono-code` | `font-mono` | `0.75rem` / `700` | Mã đơn `SPH-YYYYMMDD-XXXX`, khung giờ `18:30 - 20:00`, đồng hồ đếm ngược `02:59`. |

**Quy chuẩn định dạng số liệu:**
- Tiền tệ Việt Nam luôn định dạng qua `formatCurrencyVnd()` hoặc `new Intl.NumberFormat("vi-VN").format(val) + "đ"` (ví dụ: `1.850.000đ`).
- Tất cả bảng KPI, cột tiền tệ và đồng hồ đếm ngược phải giữ thẳng hàng cột (ưu tiên `tabular-nums`).

---

## 5. Toán học Bố cục, Responsive & Signature Moves

### 5.1. Lưới & Điểm gãy (Grid & Breakpoints)
- **Container trang người chơi:** `max-w-7xl mx-auto px-4 sm:px-6`.
- **Trang Checkout (`/booking`):** Tỷ lệ bất đối xứng **8:4** (`lg:grid-cols-12`, cột trái 8 phần xử lý thông tin/QR, cột phải 4 phần ghim `BookingSummaryCard`).
- **Trang Quản trị & Chủ sân (`/admin/*`, `/owner/*`):** Khung ngoài khóa chiều cao màn hình (`h-dvh overflow-hidden`), Sidebar `w-68` cố định chiều cao `h-dvh shrink-0` (không trượt theo nội dung cuộn) và vùng nội dung chính cuộn độc lập (`flex-1 overflow-y-auto`). Dưới `1024px` (`lg`) tự thu thành Drawer có lớp phủ `bg-black/50`.
- **Tỷ lệ vàng trên các trang chính:** Checkout (`/booking`) dùng `8:4`, Admin Dashboard dùng `7:5` (biểu đồ ngày 7 cột : tỷ trọng loại sân 5 cột), Hồ sơ tài khoản (`/account/profile`) dùng `5:7` (tóm tắt & đổi mật khẩu 5 cột : form hồ sơ 7 cột).
- **Chế độ Sáng / Tối (Light / Dark Mode):** Toàn bộ ứng dụng hỗ trợ chuyển đổi qua nút `ThemeToggle` trên `Navbar` và `WorkspaceLayout`, lưu vào `localStorage` (`sporthub_theme`) kèm script chống nháy sáng (anti-FOUC) trong `index.html`. Riêng khung quét **VietQR** trong `QrPaymentBox` luôn giữ nền trắng `#FFFFFF` để camera điện thoại quét ổn định ở Dark Mode.
- **Khoảng bo góc (`rounded`):** Điều khiển & Input dùng `rounded-xl` (`12px`) hoặc `rounded-lg` (`8px`) trong bảng; Card & Modal dùng `rounded-2xl` (`16px`); Badge & Avatar dùng `rounded-full`.

### 5.2. Hai Signature Moves của SportHub
1. **Adaptive Pitch Card (`FieldCard`):** Trên mobile (`< 640px`), thẻ sân tự chuyển sang bố cục ngang (`flex-row`, ảnh `w-28 h-26`) giúp người dùng lướt được nhiều sân hơn mà không phải cuộn quá dài; từ `sm+` trở lên chuyển sang thẻ dọc `aspect-16/10` kèm vạch nhấn đáy ảnh `3px bg-forest` trượt từ trái sang khi hover.
2. **90-Minute Turf Matrix & Peak-Hour Guardrail:** Bảng lịch sân hiển thị theo từng ca `90 phút`; ca **Giờ vàng** (`isPeakHour: true`) tự động vô hiệu hóa lựa chọn *Trả tiền tại sân* (`allowPayLater = false`) và hiển thị rõ mức cọc VietQR `30%`. Khi vào bước thanh toán giữ chỗ, đồng hồ đếm ngược `180s` chuyển sang trạng thái cảnh báo khẩn cấp khi còn `<= 30s`.

---

## 6. Quy chuẩn Component & Ma trận 6 Trạng thái (`SILC`)

### 6.1. Thư viện Component Dùng chung Bắt buộc
- **Nút bấm (`<Button />`):** Mọi hành động điều hướng/gửi form trên trang người chơi phải dùng [button.jsx](file:///c:/Users/ACER/Desktop/sporthub-project/sporthub-fe/src/components/ui/button.jsx) với 6 variants (`primary`, `secondary`, `gold`, `danger`, `dangerOutline`, `darkOutline`) và 4 sizes (`xs`, `sm`, `md`, `lg`).
- **Dropdown, Checkbox & Hộp thoại Xác nhận:** Tuyệt đối **không** dùng thẻ `<select>`, `<input type="checkbox">` mặc định của trình duyệt hay `window.confirm()` vì sẽ bị lệch giao diện OS (viền vuông, highlight xanh mặc định của Windows). Bắt buộc dùng [custom-select.jsx](file:///c:/Users/ACER/Desktop/sporthub-project/sporthub-fe/src/components/ui/custom-select.jsx), [custom-checkbox.jsx](file:///c:/Users/ACER/Desktop/sporthub-project/sporthub-fe/src/components/ui/custom-checkbox.jsx) và [confirm-dialog.jsx](file:///c:/Users/ACER/Desktop/sporthub-project/sporthub-fe/src/components/ui/confirm-dialog.jsx).
- **Ảnh sân bóng:** Mọi thẻ `<img>` hiển thị ảnh sân bắt buộc gắn `onError={handleFieldImageError}` và fallback về `FALLBACK_FIELD_IMAGE` ([image-utils.js](file:///c:/Users/ACER/Desktop/sporthub-project/sporthub-fe/src/utils/image-utils.js)).
- **Modal & Form:** Backdrop `bg-black/55` (`z-50`), hộp thoại `bg-surface-elevated border border-border-subtle rounded-2xl shadow-2xl`, input có `focus:outline-none focus:border-accent focus:ring-2 focus:ring-accent/20`.

### 6.2. Ma trận 6 Trạng thái Bắt buộc cho Mọi Màn hình Kết nối API

| Trạng thái | Quy chuẩn hiển thị bắt buộc |
| :--- | :--- |
| **1. Default** | Dữ liệu thật từ API, có cấu trúc phân cấp rõ giữa thông tin chính và metadata phụ. |
| **2. Hover / Focus-Visible** | Đổi sắc độ viền/nền mượt `150ms–200ms`; giữ nguyên con trỏ hệ thống (`cursor-pointer` cho phần tử bấm được). |
| **3. Loading** | Hiển thị spinner hoặc thông báo trạng thái tiếng Việt rõ ràng; vô hiệu hóa nút submit (`disabled:opacity-60`) khi đang gửi request. |
| **4. Empty State** | Không để vùng trắng trống trơn: hiển thị thông điệp giải thích ngắn + nút CTA dẫn hướng (ví dụ: *"Khám phá sân bóng ngay"* ở `/account/bookings`). |
| **5. Error State** | Khung `bg-rose-50 border border-rose-200 text-rose-700` kèm thông điệp lỗi tiếng Việt cụ thể từ API. |
| **6. Success / 403 Denied** | Banner xác nhận `bg-emerald-50 border-emerald-200 text-emerald-800`; với route bị chặn quyền qua `ProtectedRoute`, hiển thị thẻ `403 Không có quyền truy cập` kèm nút quay về `/home`. |

---

## 7. Quy tắc Chống Rác Giao diện (Anti-Slop) & Checklist Review PR

### 7.1. Các mẫu thiết kế bị từ chối (Anti-Slop Guardrails)
1. **Không** dùng nền tối neon tím/cyan kiểu AI template trên bất kỳ trang nào của SportHub.
2. **Không** dùng chữ gradient (`background-clip: text`) cho tiêu đề hoặc số KPI vì làm giảm độ tương phản tiếng Việt có dấu.
3. **Không** tạo các control trang trí "chết" (ô tìm kiếm, nút lọc, chuông thông báo hoặc nút xuất CSV không nối state/API).
4. **Không** khóa section bằng `height: 100vh; overflow: hidden` gây cắt chữ trên laptop màn hình thấp hoặc mobile ngang.
5. **Không** lồng thẻ có viền trong thẻ có viền quá 2 cấp; ưu tiên khoảng trắng và đường chia mảnh `border-light-green`.
6. **Không** dùng số liệu hay đánh giá giả mạo (hardcoded mock) ở bất kỳ màn hình nào đã có API thật.

### 7.2. Checklist Bắt buộc Trước Khi Merge PR Frontend
- [ ] Đã kiểm tra và tuân thủ token trong [DESIGN.md](file:///c:/Users/ACER/Desktop/sporthub-project/DESIGN.md).
- [ ] Toàn bộ nút mới dùng `<Button />` hoặc tuân thủ đúng radius/màu chuẩn (`emerald` / `forest` / `light-green`).
- [ ] Ảnh sân đều có `onError={handleFieldImageError}`.
- [ ] Đủ 6 trạng thái (`Default`, `Hover/Focus`, `Loading`, `Empty`, `Error`, `Success/403`) cho màn hình mới.
- [ ] Không vỡ layout hoặc cuộn ngang ở các mốc `375px` (Mobile), `768px` (Tablet), `1440px` (Desktop).
- [ ] Chạy `npm run lint` (`oxlint`) đạt **0 warnings, 0 errors**.
- [ ] Chạy `npm test` (`vitest`) đạt **100% pass**.
- [ ] Nếu có thay đổi token trong `DESIGN.md`, chạy `design_contract.py lint DESIGN.md` đạt **0 errors, 0 warnings**.
