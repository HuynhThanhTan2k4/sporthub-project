# 01. KIẾN TRÚC HIỆN TRẠNG & PHÂN TÍCH LỖ HỔNG (CURRENT ARCHITECTURE AUDIT)

> **Dự án:** SPORTHUB — Nền tảng Tìm kiếm, Đặt lịch & Quản lý Sân bóng đá tại TP.HCM  
> **Nhánh hiện tại:** `feat/booking`  
> **Ngày kiểm toán:** 18/12/2026  

---

## 1. Tổng Quan Đề Tài & Nghiệp Vụ

### 1.1. Bài toán cốt lõi
**SPORTHUB** là nền tảng thương mại điện tử dịch vụ thể thao chuyên biệt cho **tìm kiếm cụm sân bóng đá cỏ nhân tạo / sân 11 người tại TP.HCM, tra cứu ma trận lịch trống theo ca 90 phút và đặt giữ chỗ trực tuyến**.

Hệ thống giải quyết hai đặc thù thực tế tại TP.HCM:
1. **Tra cứu song song địa giới hành chính mới và cũ:** Cho phép người chơi tìm sân theo cả **Phường mới sau sáp nhập** (`ward`) lẫn **Quận/Khu vực cũ** (`legacy_area`, ví dụ: *Quận Tân Bình, Quận 7, TP. Thủ Đức*), hỗ trợ gõ tiếng Việt không dấu, gõ dính chữ (`TânBình`, `Quận1`) và chịu lỗi chính tả.
2. **Chính sách thanh toán linh hoạt theo Giờ thường & Giờ vàng:**
   - **Khung giờ thường (`is_peak_hour = false`):** Hỗ trợ đặt giữ sân trả sau tại sân (`PAY_LATER`, `0đ` trả trước) hoặc thanh toán qua mã QR.
   - **Khung giờ vàng / cao điểm (`is_peak_hour = true`):** Bắt buộc đặt cọc qua mã QR (mặc định `30%` theo `deposit_percent`) hoặc thanh toán `100%` trong thời gian giữ chỗ tạm thời **3 phút (`180 giây`)**; nếu quá hạn chưa thanh toán, ca sân tự động nhả về trạng thái trống.

### 1.2. Các nhóm đối tượng người dùng (Actors) suy luận từ mã nguồn & CSDL
Từ ràng buộc bảng `users` (`account_role IN ('PLAYER', 'FIELD_OWNER', 'ADMIN')`), `RegisterForm`, `UserMenu` và `ContactSection`, hệ thống có **4 tác nhân**:
1. **Khách vãng lai (Guest):** Tìm kiếm sân, xem lịch trống theo ngày, và có thể điền thông tin liên hệ để đặt sân không cần tài khoản (`bookings.user_id` cho phép `NULL`).
2. **Người chơi có tài khoản (`PLAYER`):** Đăng ký kích hoạt ngay (`status = 'ACTIVE'`), đăng nhập để tự động điền thông tin khi đặt sân, kỳ vọng xem lịch sử đặt sân (`/#lich-su-dat-san`), hủy đơn và đánh giá sân.
3. **Chủ sân bóng (`FIELD_OWNER`):** Đăng ký tài khoản đối tác (mặc định rơi vào trạng thái chờ duyệt `status = 'PENDING_APPROVAL'`), sở hữu các cụm sân (`fields.owner_id`), kỳ vọng quản lý cụm sân/sân con/bảng giá và theo dõi đơn đặt sân (`/#quan-ly-san`).
4. **Quản trị viên (`ADMIN`):** Đã có sẵn 2 tài khoản seed trong DB (`tnguyen29`, `admin123`) và mục menu `"Trang quản trị"` (`/#quan-tri`) trên `UserMenu`, chịu trách nhiệm phê duyệt tài khoản Chủ sân, vận hành toàn bộ danh mục sân, đối soát đơn đặt/thanh toán QR, kiểm duyệt đánh giá, xử lý yêu cầu liên hệ và theo dõi báo cáo doanh thu.

### 1.3. Các luồng nghiệp vụ chính hiện diện trên UI/Code
1. **Luồng Xác thực & Phiên người dùng:** Đăng ký (`PLAYER` / `FIELD_OWNER`) → Đăng nhập bằng Username hoặc SĐT → Lưu JWT vào `localStorage["sporthub_token"]` → Khôi phục phiên khi F5 qua `GET /api/users/me` → Đăng xuất.
2. **Luồng Khám phá Trang chủ (`/home`):** Xem Hero + gợi ý Top 5 phường đông sân nhất → Chọn nhanh loại sân (`Sân 5`, `Sân 7`, `Sân 11`) → Xem Top 3 sân nổi bật → Đọc hướng dẫn 4 bước, đánh giá người dùng và gửi biểu mẫu liên hệ/hợp tác hoặc đăng ký bản tin email.
3. **Luồng Tìm kiếm & Lọc sân (`/fields`):** Lọc kết hợp từ khóa tên sân/địa chỉ, nhiều phường/quận cũ, nhiều loại sân, ngày chơi & khung giờ; sắp xếp theo điểm đánh giá / số lượt đánh giá và phân trang 10 sân/trang.
4. **Luồng Xem chi tiết & Chọn ca 90 phút — Bước 1 (`/fields/:id`):** Xem thông tin cụm sân + giờ mở cửa động, chuyển đổi ngày chơi (thanh 7 ngày + lịch tháng), xem lưới lịch 2 chiều `(Sân con × Khung giờ 90p)` theo từng tab loại sân, chọn 1 ca trống và tính tiền cọc ước tính.
5. **Luồng Đặt sân & Thanh toán QR — Bước 2 đến Bước 5 (`/booking`):** Nhập thông tin người đặt (Bước 2) → Đối chiếu xác nhận & tạo đơn giữ chỗ 3 phút (Bước 3) → Chọn phương thức thanh toán / quét QR trong 180 giây (Bước 4) → Nhận biên lai mã đơn `SPH-YYYYMMDD-XXXX` (Bước 5). *(Lưu ý: Luồng này hiện mới chỉ là giao diện giả lập Client-side).*

---

## 2. Tech Stack & Cấu Trúc Thư Mục Hiện Tại

Dự án được tổ chức dạng **Monorepo 2 phân hệ tách biệt** (`sporthub-be` và `sporthub-fe`), kèm bộ script SQL rời ở thư mục gốc (`sporthub-db.sql`, `sporthub-data.sql`).

### 2.1. Tech Stack hiện hữu

| Phân hệ | Thành phần | Công nghệ & Phiên bản hiện tại | Ghi chú hiện trạng |
| :--- | :--- | :--- | :--- |
| **Backend (`sporthub-be`)** | Ngôn ngữ & Runtime | **Java 25** (Eclipse Temurin 25) | Khai báo `<java.version>25</java.version>`, không dùng Lombok |
| | Web & ORM Framework | **Spring Boot 4.1.2** (`webmvc`, `data-jpa`, `validation`) | Kiến trúc Modular Monolith, dùng Scalar FK (`Long`) thay `@ManyToOne` |
| | Bảo mật & Auth | **Spring Security + OAuth2 Resource Server** | Stateless JWT đối xứng `HS256` (Nimbus JOSE), `BCryptPasswordEncoder` |
| | Cơ sở dữ liệu | **PostgreSQL 18** (`localhost:5432/sporthub_db`) | Bật extension `unaccent` & `pg_trgm`; `ddl-auto=validate`; chưa có Flyway |
| | Testing | `spring-boot-starter-*-test` (JUnit 5) | Chỉ có 1 hàm rỗng `contextLoads()`, **0 test nghiệp vụ** |
| **Frontend (`sporthub-fe`)** | UI Library | **React 19.3.1** + `react-dom 19.3.1` | Viết bằng JavaScript ES Modules (`.js`, `.jsx`), không dùng TypeScript |
| | Bundler & Proxy | **Vite 8.3.6** + `@vitejs/plugin-react 6.1.2` (Oxc) | Cổng `5173`, proxy `/api` → `http://localhost:8080` |
| | Routing & Styling | **React Router DOM 7.18.5** + **Tailwind CSS 4.3.5** | Định nghĩa design tokens qua `@theme` trong `src/index.css` |
| | Icons & Linter | `lucide-react 1.70.0` + `oxlint 1.90.0` | Chưa cài đặt bất kỳ framework test nào (Vitest / Playwright) |

### 2.2. Cấu trúc thư mục hiện tại

```text
sporthub-project/
├── .gitignore                        # Whitelist chặt: chỉ theo dõi .gitignore, sporthub-fe/, sporthub-be/
├── sporthub-db.sql                   # (Local, gitignored) DDL tạo 5 bảng chuẩn 3NF + extension + index
├── sporthub-data.sql                 # (Local, gitignored) Seed: 5 users, 97 cụm sân, 687 sân con, 1.818 khung giá
├── sporthub-be/                      # BACKEND SPRING BOOT (33 file Java chính + 1 file Test rỗng)
│   ├── pom.xml
│   └── src/
│       ├── main/java/com/sporthub/
│       │   ├── SporthubBeApplication.java
│       │   ├── auth/                 # controller/AuthController, service/AuthService, dto/{Login*, Register*}
│       │   ├── user/                 # controller/UserController, service/UserService, repository, entity/User, dto
│       │   ├── field/                # controller/FieldController, service/{FieldService, FieldDetailService},
│       │   │                         # repository/{Field*, SubField*, PricingRule*}, entity, dto
│       │   ├── booking/              # CHỈ CÓ entity/Booking.java & repository/BookingRepository.java
│       │   ├── security/             # SecurityConfig, JwtConfig, JwtService
│       │   └── common/               # exception/GlobalExceptionHandler, util/TextNormalizer
│       ├── main/resources/
│       │   └── application.properties # (Gitignored) Cấu hình DB sporthub_db & khóa JWT
│       └── test/java/com/sporthub/
│           └── SporthubBeApplicationTests.java
└── sporthub-fe/                      # FRONTEND REACT 19 + VITE 8 (58 file nguồn trong src/)
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── App.jsx, main.jsx, index.css
        ├── constants/field-options.js
        ├── contexts/auth-context.jsx
        ├── hooks/                    # use-auth, use-click-outside, use-field-wards, use-field-search, use-field-detail
        ├── services/                 # api-client.js (native fetch), auth-api.js, field-api.js
        ├── layouts/                  # main-layout.jsx, navbar.jsx, footer.jsx
        ├── components/               # field-card.jsx, auth/*, navigation/user-menu.jsx, search-bar/*, ui/*
        ├── pages/
        │   ├── home/                 # home.jsx + 6 sections/*
        │   ├── search-results/       # search-results.jsx + 3 components/*
        │   ├── field-detail/         # field-detail.jsx + 3 components/*
        │   └── booking/              # booking.jsx + 7 components/* (100% MOCK CLIENT-SIDE)
        └── utils/                    # date-utils.js, format-utils.js, search-params.js, text-utils.js
```

---

## 3. Bản Đồ Màn Hình & Luồng Người Dùng (Frontend Audit)

| Route / Khu vực | Component / File chính | Trạng thái UI | Trạng thái Kết nối API / Logic | Chi tiết vấn đề / Mock phát hiện |
| :--- | :--- | :---: | :---: | :--- |
| **Navbar toàn cục** | `layouts/navbar.jsx`, `components/auth/*` | Hoàn thiện | **Live API** (`register`, `login`, `users/me`) | Nút `"Quên mật khẩu?"` (`login-form.jsx:68`) không có sự kiện `onClick`. |
| **User Menu & Chuông** | `components/navigation/user-menu.jsx` | Hoàn thiện | **Dang dở / Link chết** | Chuông thông báo tĩnh có chấm vàng giả; 4 menu trỏ tới hash chết `/#thong-tin-tai-khoan`, `/#lich-su-dat-san`, `/#quan-ly-san`, `/#quan-tri`; đọc `user.avatarUrl` nhưng BE không có trường này. |
| **Home — Hero & Tìm nhanh** | `pages/home/sections/hero-section.jsx`, `search-bar/*` | Hoàn thiện | **Một phần Live** (`/api/fields/wards`) | Chọn *Ngày chơi* & *Khung giờ* trên `SearchBar` chỉ đẩy lên URL, **không lọc sân trống thực tế**. |
| **Home — Loại sân** | `sections/field-types-section.jsx` | Hoàn thiện | Điều hướng URL | Điều hướng đúng sang `/fields?type=Sân+5\|7\|11`. |
| **Home — Sân nổi bật** | `sections/field-section.jsx`, `components/field-card.jsx` | Hoàn thiện | **Live API, Lỗi Ảnh** (`/api/fields/featured`) | **Lỗi hiển thị ảnh:** Toàn bộ link `coverImage` trả về `HTTP 403 Forbidden`, thẻ `<img>` bị vỡ hình và không có `onError` fallback. |
| **Home — Hướng dẫn** | `sections/booking-steps-section.jsx` | Hoàn thiện | Nội dung tĩnh | 4 bước giới thiệu quy trình, hoạt động đúng mục đích. |
| **Home — Đánh giá** | `sections/review-section.jsx` | Hoàn thiện | **100% Hardcoded Mock** | Dùng mảng hằng `FIELD_REVIEWS` (3 đánh giá tĩnh tại dòng `4–32`), chưa có API hay bảng `reviews`. |
| **Home — Liên hệ / Hợp tác** | `sections/contact-section.jsx` | Hoàn thiện | **Chưa có logic** | Các ô `<input>` không gắn state/name; `handleSubmit` (`dòng 31–33`) chỉ gọi `e.preventDefault()`, bấm gửi không có phản hồi và không lưu DB. |
| **Footer & Bản tin** | `layouts/footer.jsx` | Hoàn thiện | **Chưa có logic / Link `#`** | Form nhận bản tin (`dòng 64–66`) chỉ `e.preventDefault()`; 4 link cột *Tính năng* và 2 link *Chính sách/Điều khoản* đều đặt `href="#"`. |
| **Trang Tìm kiếm (`/fields`)** | `pages/search-results/*` | Hoàn thiện | **Live API một phần, Lỗi Ảnh** | Lọc `q`, `ward`, `type` chạy thật nhưng `FieldSpecification.java:64` ghép `q OR ward` thay vì `AND`; bỏ qua lọc `date` & `time`; phân trang & sắp xếp đang xử lý toàn bộ ở Client; 97 ảnh sân đều bị `403`. |
| **Trang Chi tiết sân (`/fields/:id`)** | `pages/field-detail/*` | Hoàn thiện | **Live API, Lỗi Ảnh** | Tải thật `/api/fields/{id}` và `/api/fields/{id}/schedule?date=...`, chọn 1 ca 90 phút và lưu nháp vào `sessionStorage["sporthub_booking_draft"]`. Ảnh bìa bị `403`. |
| **Trang Đặt sân Bước 2–5 (`/booking`)** | `pages/booking/booking.jsx` + 7 components | Hoàn thiện | **100% Client-Side Mock** | Hàm `createMockBookingOrder` (`booking.jsx:17`) tự sinh mã đơn ngẫu nhiên trên trình duyệt, tính cứng cọc `0.3` (bỏ qua `slot.depositPercent`), không ghi vào bảng `bookings`, không khóa ô lịch trên server, vẽ QR giả 17×17 và đang hiển thị thanh debug `"Công cụ test luồng (chế độ mock)"`. |
| **Trang Cá nhân & Lịch sử đặt sân** | *(Chưa tồn tại)* | **Chưa có** | **Chưa có** | Người chơi không thể xem lại các đơn đã đặt, trạng thái thanh toán, sửa hồ sơ/mật khẩu hay tự hủy đơn. |
| **Trang Quản lý Chủ sân** | *(Chưa tồn tại)* | **Chưa có** | **Chưa có** | Chủ sân chưa có giao diện quản lý sân/lịch đặt của mình. |
| **Trang Admin Panel** | *(Chưa tồn tại)* | **Chưa có** | **Chưa có** | Hoàn toàn chưa có route, layout, giao diện hay API quản trị nào. |

---

## 4. Mô Hình Dữ Liệu Suy Luận (Inferred Data Models)

Đối chiếu giữa 5 bảng hiện có trong PostgreSQL (`sporthub-db.sql`) và nhu cầu thực tế của toàn bộ Frontend + yêu cầu vận hành Admin:

### 4.1. Các thực thể ĐÃ CÓ trong Database (5 bảng)
1. **`User` (`users`):** `id`, `username` (unique), `full_name`, `email` (nullable, unique), `phone` (unique), `password_hash`, `account_role` (`PLAYER | FIELD_OWNER | ADMIN`), `status` (`ACTIVE | PENDING_APPROVAL | LOCKED`), `created_at`.
   - *Thiếu so với UI hiện tại:* `avatar_url` (đang được gọi ở `user-menu.jsx:98`), `updated_at`, và vai trò vận hành viên `STAFF` nếu phân tầng RBAC Admin.
2. **`Field` (`fields`):** `id`, `owner_id` (FK → `users.id`), `name`, `street_address`, `ward`, `city`, `legacy_area`, `phone`, `cover_image`, `google_maps_url`, `rating`, `reviews_count`.
   - *Thiếu cho vận hành thực tế:* `status` (`ACTIVE | INACTIVE` để ẩn/tạm ngưng cụm sân mà không phải xóa cứng mất lịch sử đơn), `description`, `created_at`, `updated_at`.
3. **`SubField` (`sub_fields`):** `id`, `field_id` (FK → `fields.id`), `name` (`Sân 5A`, `Sân 7B`...), `field_type` (`Sân 5 | Sân 7 | Sân 11`), `status` (`ACTIVE | MAINTENANCE`).
4. **`PricingRule` (`pricing_rules`):** `id`, `field_id` (FK → `fields.id`), `field_type`, `start_time`, `end_time`, `price`, `is_peak_hour`, `allow_pay_later`, `deposit_percent` (`0..100`), `is_active`. Có ràng buộc `NOT is_peak_hour OR allow_pay_later = FALSE`.
5. **`Booking` (`bookings`):** `id`, `booking_code` (`SPH-YYYYMMDD-XXXX`, unique), `sub_field_id`, `user_id` (nullable cho khách vãng lai), `booking_date`, `start_time`, `end_time`, `customer_name`, `customer_phone`, `customer_email`, `note`, `total_amount`, `deposit_amount`, `paid_amount`, `payment_method` (`PAY_LATER | QR_DEPOSIT | QR_FULL`), `payment_status` (`UNPAID | PARTIALLY_PAID | PAID`), `status` (`PENDING | CONFIRMED | CANCELLED | EXPIRED`), `expires_at`, `confirmed_at`, `created_at`. Đã có Partial Unique Index `uq_bookings_active_slot` chặn trùng `(sub_field_id, booking_date, start_time)` khi `status IN ('PENDING', 'CONFIRMED')`.
   - *Thiếu cho vận hành/đối soát:* `cancelled_at`, `cancel_reason`, `verified_by` (ID Admin/Chủ sân xác nhận thanh toán hoặc hủy), `updated_at`.

### 4.2. Các thực thể CÒN THIẾU cần bổ sung để loại bỏ toàn bộ Mock & vận hành Admin
6. **`Review` (`reviews`):** Thay thế mảng `FIELD_REVIEWS` cứng trên Trang chủ và tự động cập nhật `fields.rating` / `fields.reviews_count` từ đánh giá thật của người chơi đã đặt sân (`booking_id`, `field_id`, `user_id`, `rating 1..5`, `comment`, `is_visible`, `created_at`).
7. **`ContactInquiry` (`contact_inquiries`):** Lưu trữ và xử lý các yêu cầu từ `ContactSection` (`sender_role`: Người chơi / Chủ sân hợp tác, `full_name`, `phone`, `message`, `status`: `NEW | IN_PROGRESS | RESOLVED`, `handled_by`, `admin_note`, `created_at`).
8. **`NewsletterSubscriber` (`newsletter_subscribers`):** Lưu email đăng ký nhận tin từ `Footer` (`email` unique, `status`, `created_at`).
9. **`AuditLog` (`audit_logs`):** Lưu vết bất biến mọi thao tác quan trọng của Admin/Staff (`actor_id`, `actor_username`, `actor_role`, `action`, `entity_type`, `entity_id`, `details` JSONB, `ip_address`, `created_at`).
10. **`SystemSetting` (`system_settings`):** Cấu hình động toàn hệ thống thay cho các hằng số đang hardcode ở FE (`MOCK_BANK_INFO` trong `qr-payment-box.jsx`, `HOLD_DURATION_MS = 180s`, hotline/email hỗ trợ, cấu hình bảo trì).

---

## 5. Các Lỗ Hổng & Phần Còn Thiếu (Gap Analysis)

Để đưa SPORTHUB từ bản demo nửa chừng lên hệ thống **Production-Ready End-to-End**, cần giải quyết triệt để **10 nhóm lỗ hổng** sau:

1. **Đứt gãy hoàn toàn luồng Đặt sân & Thanh toán ở Backend:**
   - Chưa có `BookingController` & `BookingService` để tạo đơn giữ chỗ `PENDING` 3 phút, sinh mã `booking_code` không trùng, tính tiền cọc theo đúng `PricingRule.depositPercent`, xác nhận thanh toán QR / trả sau, hủy giữ chỗ, chuyển trạng thái `EXPIRED` và tra cứu đơn theo mã hoặc theo tài khoản.
2. **Toàn bộ 97 ảnh bìa cụm sân (`cover_image`) bị lỗi `HTTP 403 Forbidden`:**
   - 97/97 dòng trong `sporthub-data.sql` trỏ tới URL tạm thời có chữ ký ngắn hạn của Google Maps (`googleusercontent.com/grass-cs/AABkm...`) nay đã hết hạn toàn bộ. Hệ thống chưa có cơ chế phục vụ ảnh tĩnh nội bộ / upload ảnh sân cho Admin và chưa có `onError` fallback trên thẻ `<img>` ở Frontend.
3. **Thiếu hoàn toàn hệ thống Phân quyền RBAC ở tầng Bảo mật Backend:**
   - `JwtService` mới chỉ nhúng `sub = userId` vào JWT, chưa có claim vai trò và `SecurityConfig` chưa cấu hình `JwtAuthenticationConverter` hay `@EnableMethodSecurity`. Mọi API bảo vệ hiện chỉ kiểm tra "đã đăng nhập", chưa phân tách quyền `ADMIN`, `STAFF`, `FIELD_OWNER`, `PLAYER` và chưa kiểm soát quyền sở hữu tài nguyên (chống IDOR).
4. **Nút thắt cổ chai nghiệp vụ: Tài khoản `FIELD_OWNER` bị treo vĩnh viễn:**
   - Đăng ký vai trò Chủ sân gán `status = 'PENDING_APPROVAL'` và chặn đăng nhập, nhưng không hề có API hay màn hình Admin để duyệt chuyển sang `ACTIVE` hoặc khóa/mở khóa tài khoản.
5. **Thiếu 100% Trang Admin Panel (cả API lẫn Frontend UI):**
   - Chưa có Dashboard KPI/biểu đồ doanh thu thật, chưa có CRUD quản lý Cụm sân / Sân con / Bảng giá 90 phút, quản lý Đơn đặt sân & Đối soát QR, quản lý Người dùng, kiểm duyệt Đánh giá & Liên hệ, Audit Logs, Cấu hình ngân hàng VietQR, Upload ảnh và Xuất báo cáo CSV/Excel.
6. **Thiếu các trang Tài khoản Người chơi & Chủ sân trên `UserMenu`:**
   - Các liên kết *Thông tin tài khoản* (cập nhật hồ sơ, đổi mật khẩu, ảnh đại diện), *Lịch sử đặt sân* (xem danh sách đơn, hủy đơn hợp lệ, gửi đánh giá sau trận) và *Quản lý sân bóng* đều là đường dẫn `#` rỗng.
7. **Sai lệch logic Tìm kiếm Sân trống (`date`, `time` & toán tử `q OR ward`):**
   - Người dùng chọn *Ngày chơi* và *Khung giờ bắt đầu* trên `SearchBar` nhưng `useFieldSearch` và `GET /api/fields` bỏ qua hoàn toàn 2 tham số này (vẫn trả về cả những sân không có ca hoặc đã kín chỗ ở khung giờ đó).
   - `FieldSpecification.java:64` đang ghép `q` và `ward` bằng `OR` thay vì `AND`, làm kết quả bị loãng ngoài phường người dùng đã lọc.
8. **Các khối Mock & Form vô hiệu trên Trang chủ / Footer:**
   - `ReviewSection` dùng mảng tĩnh; `ContactSection` và `Footer Newsletter` chưa lưu dữ liệu xuống Backend và chưa có thông báo trạng thái gửi thành công/lỗi.
9. **Thiếu Quản lý Migration, File cấu hình mẫu & Mã lỗi HTTP chuẩn cho Concurrency:**
   - Chưa tích hợp **Flyway** để tự động dựng schema & nạp seed chuẩn xác trên mọi môi trường; thiếu `application.properties.example`.
   - Khi 2 request đồng thời vi phạm `UNIQUE` (đăng ký trùng hoặc đặt trùng ca `uq_bookings_active_slot`), `DataIntegrityViolationException` chưa được bắt riêng trong `GlobalExceptionHandler`, dẫn đến trả về `500 Internal Server Error` thay vì `409 Conflict`.
10. **Độ phủ Kiểm thử Tự động bằng 0% (Zero Test Harness):**
    - Chưa có môi trường Test Database tách biệt (`sporthub_db_test`), chưa có bất kỳ Unit Test, Integration Test (Backend & Frontend) hay E2E Test nào để bảo chứng chất lượng theo quy trình TDD.
