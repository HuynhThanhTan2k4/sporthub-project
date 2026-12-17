# 02. KIẾN TRÚC ĐÍCH & KẾ HOẠCH TRIỂN KHAI TDD (TARGET ARCHITECTURE & PLAN)

> **Dự án:** SPORTHUB — Production-Ready End-to-End Platform & Admin Panel  
> **Nguyên tắc cốt lõi:** Strict Test-Driven Development (**RED → GREEN → REFACTOR**), 100% Dữ liệu thật (Zero Mock), Kiến trúc Modular Monolith mở rộng trực tiếp trên nền tảng hiện có.

---

## 1. Kiến Trúc Hệ Thống & Tech Stack Đề Xuất

### 1.1. Lý do lựa chọn phương án mở rộng Stack hiện hữu
Repository hiện đã có nền móng rất tốt với **Spring Boot 4.1.2 (Java 25) + PostgreSQL 18 (`unaccent`, `pg_trgm`)** ở `sporthub-be` và **React 19.3 + Vite 8 + Tailwind CSS v4** ở `sporthub-fe`. Thay vì đập bỏ viết lại bằng ngôn ngữ khác gây lãng phí 33 file Backend ổn định, phương án tối ưu nhất là **kế thừa 100% kiến trúc hiện có và nâng cấp lên chuẩn Production-Ready**:

```mermaid
flowchart TB
    subgraph FE["sporthub-fe (React 19 + Vite 8 + Tailwind v4)"]
        PublicApp["User App (/home, /fields, /fields/:id, /booking)"]
        AccountApp["Account & Owner Portal (/account/*, /owner/*)"]
        AdminApp["Production Admin Panel (/admin/*)"]
    end

    subgraph BE["sporthub-be (Java 25 + Spring Boot 4.1.2 Modular Monolith)"]
        Sec["Spring Security OAuth2 JWT + @PreAuthorize RBAC"]
        Modules["Modules: auth | user | field | booking | review | inquiry | admin | audit | setting | media"]
        Export["CSV / Excel (.xlsx) Streaming Exporter"]
        Flyway["Flyway SQL Migrations & Deterministic Seed"]
        Sec --> Modules --> Export
    end

    subgraph Storage["Persistence & Media"]
        PGProd[("PostgreSQL 18: sporthub_db<br/>(Dev / Production)")]
        PGTest[("PostgreSQL 18: sporthub_db_test<br/>(Isolated TDD Test DB)")]
        Uploads[("Local Media Storage (/uploads/fields/*)<br/>+ Bundled Pitch Assets")]
    end

    PublicApp & AccountApp & AdminApp -->|REST JSON / Multipart + Bearer JWT| Sec
    Modules --> PGProd
    Modules --> Uploads
    Flyway --> PGProd & PGTest
```

### 1.2. Bảng Tech Stack Đích Toàn Diện

| Tầng | Công nghệ / Thư viện | Mục đích sử dụng |
| :--- | :--- | :--- |
| **Backend Core** | **Java 25 + Spring Boot 4.1.2** (`webmvc`, `data-jpa`, `validation`) | Giữ nguyên quy ước không dùng Lombok, dùng `record` cho DTO và Scalar FK chống N+1 |
| **Database & Migration** | **PostgreSQL 18** + **Flyway** (`flyway-database-postgresql`) | Quản lý phiên bản schema (`V1`, `V2`...) & dữ liệu seed tự động, hỗ trợ `unaccent`, `pg_trgm`, `JSONB`, Partial Unique Index |
| **Auth & RBAC** | **Spring Security OAuth2 Resource Server** + `@EnableMethodSecurity` | JWT `HS256` kèm claim `role`, `JwtAuthenticationConverter` ánh xạ `ROLE_ADMIN`, `ROLE_STAFF`, `ROLE_FIELD_OWNER`, `ROLE_PLAYER` + kiểm tra tài khoản `ACTIVE` |
| **Media & QR Payment** | Spring Static Resource Handler (`/uploads/**`) + **VietQR URL / Dynamic QR** | Upload ảnh sân thật (kiểm tra MIME/dung lượng `<= 5MB`), phục vụ bộ ảnh sân cỏ nhân tạo nội bộ sửa dứt điểm lỗi `403` cho 97 sân, sinh QR thanh toán từ cấu hình ngân hàng thật trong DB |
| **Report Export** | **Apache POI (`poi-ooxml`)** + UTF-8 BOM CSV Writer | Xuất báo cáo Đơn đặt sân, Doanh thu, Danh sách sân, Người dùng ra `.csv` và `.xlsx` |
| **Frontend & Admin UI** | **React 19.3 + React Router v7 + Tailwind CSS v4 + `lucide-react`** | Xây dựng trang `/account/*`, `/owner/*` và toàn bộ `/admin/*` đồng bộ bảng màu Emerald/Forest/Champagne, biểu đồ SVG thuần tốc độ cao (không phình bundle) |
| **Backend TDD Stack** | **JUnit 5 + Mockito + Spring `MockMvc` + Spring Security Test** | Chạy Unit Test & Full Integration Test trên DB độc lập **`sporthub_db_test`** (PostgreSQL 18 thật, không cần Docker, tự động rollback/dọn sạch sau mỗi test) |
| **Frontend TDD Stack** | **Vitest + React Testing Library + `@testing-library/user-event` + `jsdom`** | TDD cho Custom Hooks, Form Validation, Route Guards RBAC, Booking Wizard & Admin Components |
| **E2E Testing** | **Playwright (`@playwright/test`)** | Kiểm thử đầu-cuối trên trình duyệt thật cho luồng Đặt sân → Thanh toán → Admin Đối soát & Quản trị |

---

## 2. Thiết Kế Database Schema (10 Bảng Chuẩn 3NF)

Giữ tương thích ngược với 5 bảng hiện có trong `sporthub-db.sql`, bổ sung các cột vận hành cần thiết và thêm **5 bảng mới** qua Flyway Migration:

### 2.1. Chi tiết các bảng, quan hệ, ràng buộc & chỉ mục

#### A. Nhóm 5 bảng cốt lõi (Nâng cấp từ Schema hiện có)
1. **`users`**
   - Cột giữ nguyên: `id`, `username` (`UNIQUE`), `full_name`, `email` (`UNIQUE NULLABLE`), `phone` (`UNIQUE`), `password_hash`, `created_at`.
   - Nâng cấp & bổ sung:
     - `account_role VARCHAR(20) NOT NULL CHECK (account_role IN ('PLAYER', 'FIELD_OWNER', 'STAFF', 'ADMIN'))` *(bổ sung `STAFF` cho nhân viên vận hành)*.
     - `status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'PENDING_APPROVAL', 'LOCKED'))`.
     - `avatar_url VARCHAR(500)` *(khớp với `user.avatarUrl` trên `UserMenu`)*.
     - `updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP`.
   - Index: `idx_users_role_status (account_role, status)`, `idx_users_created_at (created_at DESC)`.

2. **`fields`**
   - Cột giữ nguyên: `id`, `owner_id` (`FK -> users.id`), `name`, `street_address`, `ward`, `city`, `legacy_area`, `phone`, `cover_image`, `google_maps_url`, `rating` (`DECIMAL(2,1)`), `reviews_count`.
   - Nâng cấp & bổ sung:
     - `description VARCHAR(1000)` *(mô tả tiện ích sân: bãi giữ xe, căng-tin, đèn LED, áo bib...)*.
     - `status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE'))` *(ẩn/tạm ngưng cụm sân an toàn, không làm gãy khóa ngoại đơn cũ)*.
     - `created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP`, `updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP`.
   - Index: `idx_fields_status_rating (status, rating DESC, reviews_count DESC)`, `idx_fields_owner (owner_id)`, `idx_fields_ward (ward)`.

3. **`sub_fields`**
   - Cột: `id`, `field_id` (`FK -> fields.id ON DELETE CASCADE`), `name`, `field_type` (`CHECK IN ('Sân 5', 'Sân 7', 'Sân 11')`), `status` (`CHECK IN ('ACTIVE', 'MAINTENANCE')`), `UNIQUE (field_id, name)`.
   - Index: `idx_sub_fields_field_type (field_id, field_type)`.

4. **`pricing_rules`**
   - Cột: `id`, `field_id` (`FK -> fields.id ON DELETE CASCADE`), `field_type`, `start_time`, `end_time`, `price` (`>= 0`), `is_peak_hour`, `allow_pay_later`, `deposit_percent` (`0..100`), `is_active`.
   - Constraints: `end_time > start_time`, `NOT is_peak_hour OR allow_pay_later = FALSE`, `UNIQUE (field_id, field_type, start_time, end_time)`.
   - Index: `idx_pricing_rules_field_active (field_id, field_type) WHERE is_active = TRUE`.

5. **`bookings`**
   - Cột giữ nguyên: `id`, `booking_code` (`UNIQUE`), `sub_field_id` (`FK -> sub_fields.id`), `user_id` (`FK -> users.id NULLABLE`), `booking_date`, `start_time`, `end_time`, `customer_name`, `customer_phone`, `customer_email`, `note`, `total_amount`, `deposit_amount`, `paid_amount`, `payment_method` (`PAY_LATER | QR_DEPOSIT | QR_FULL`), `payment_status` (`UNPAID | PARTIALLY_PAID | PAID`), `status` (`PENDING | CONFIRMED | CANCELLED | EXPIRED`), `expires_at`, `confirmed_at`, `created_at`.
   - Bổ sung cho đối soát & hủy đơn:
     - `payment_submitted_at TIMESTAMPTZ` *(thời điểm khách bấm xác nhận đã chuyển khoản QR)*.
     - `cancelled_at TIMESTAMPTZ`, `cancel_reason VARCHAR(300)`.
     - `updated_by BIGINT REFERENCES users(id)` *(người duyệt/hủy đơn)*.
     - `updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP`.
   - Index cốt lõi:
     - **Partial Unique Index:** `uq_bookings_active_slot ON bookings (sub_field_id, booking_date, start_time) WHERE status IN ('PENDING', 'CONFIRMED')` *(chống đặt trùng ca ở mức Transaction DB)*.
     - `idx_bookings_schedule (booking_date, sub_field_id)`, `idx_bookings_user (user_id, created_at DESC)`, `idx_bookings_status_created (status, payment_status, created_at DESC)`.

#### B. Nhóm 5 bảng mở rộng cho Nghiệp vụ Thật & Admin Panel
6. **`reviews` (Đánh giá thực từ đơn đặt sân thành công)**
   - `id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY`
   - `booking_id BIGINT NOT NULL UNIQUE REFERENCES bookings(id)` *(mỗi đơn `CONFIRMED` chỉ được đánh giá tối đa 1 lần — chống spam đánh giá ảo)*
   - `field_id BIGINT NOT NULL REFERENCES fields(id) ON DELETE CASCADE`
   - `user_id BIGINT NOT NULL REFERENCES users(id)`
   - `rating SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5)`
   - `comment VARCHAR(1000) NOT NULL`
   - `is_visible BOOLEAN NOT NULL DEFAULT TRUE` *(Admin/Staff có thể ẩn đánh giá vi phạm từ ngữ)*
   - `created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP`
   - Index: `idx_reviews_field_visible (field_id, is_visible, created_at DESC)`.

7. **`contact_inquiries` (Yêu cầu Hỗ trợ & Đăng ký Hợp tác Chủ sân từ Trang chủ)**
   - `id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY`
   - `sender_role VARCHAR(20) NOT NULL CHECK (sender_role IN ('PLAYER', 'FIELD_OWNER'))`
   - `full_name VARCHAR(150) NOT NULL`
   - `phone VARCHAR(20) NOT NULL`
   - `message VARCHAR(1000) NOT NULL`
   - `status VARCHAR(20) NOT NULL DEFAULT 'NEW' CHECK (status IN ('NEW', 'IN_PROGRESS', 'RESOLVED', 'REJECTED'))`
   - `admin_note VARCHAR(500)`
   - `handled_by BIGINT REFERENCES users(id)`
   - `created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP`, `updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP`
   - Index: `idx_inquiries_status_created (status, created_at DESC)`.

8. **`newsletter_subscribers` (Đăng ký nhận bản tin ở Footer)**
   - `id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY`
   - `email VARCHAR(254) NOT NULL UNIQUE`
   - `status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'UNSUBSCRIBED'))`
   - `created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP`

9. **`audit_logs` (Nhật ký thao tác bất biến của Admin / Staff / Owner)**
   - `id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY`
   - `actor_id BIGINT NOT NULL REFERENCES users(id)`
   - `actor_username VARCHAR(50) NOT NULL`
   - `actor_role VARCHAR(20) NOT NULL`
   - `action VARCHAR(60) NOT NULL` *(VD: `USER_APPROVE_OWNER`, `USER_LOCK`, `USER_CHANGE_ROLE`, `FIELD_CREATE`, `FIELD_BULK_STATUS`, `BOOKING_CONFIRM_PAYMENT`, `BOOKING_CANCEL`, `SETTING_UPDATE`)*
   - `entity_type VARCHAR(50) NOT NULL` *(`USER`, `FIELD`, `SUB_FIELD`, `PRICING_RULE`, `BOOKING`, `REVIEW`, `INQUIRY`, `SETTING`)*
   - `entity_id VARCHAR(50) NOT NULL`
   - `summary VARCHAR(300) NOT NULL`
   - `metadata JSONB` *(lưu snapshot `before` / `after` dạng JSON)*
   - `ip_address VARCHAR(45)`
   - `created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP`
   - Index: `idx_audit_logs_created (created_at DESC)`, `idx_audit_logs_filter (entity_type, action, actor_id)`.

10. **`system_settings` (Cấu hình vận hành & Tài khoản Ngân hàng VietQR)**
    - `setting_key VARCHAR(100) PRIMARY KEY` *(VD: `payment.bank_config`, `booking.hold_seconds`, `platform.contact_info`)*
    - `setting_value JSONB NOT NULL`
    - `description VARCHAR(255)`
    - `updated_by BIGINT REFERENCES users(id)`
    - `updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP`

---

## 3. API Contracts (User App, Owner Portal & Admin Panel)

Tất cả lỗi trả về thống nhất cấu trúc `{ "message": "...", "code": "..." }` với đúng HTTP Status chuẩn (`400`, `401`, `403`, `404`, `409`, `422`, `500`).

### 3.1. Nhóm API Xác thực & Hồ sơ Cá nhân (`/api/auth`, `/api/users/me`)

| Method | Path | Auth / Role | Request Body / Query | Response & Status |
| :---: | :--- | :---: | :--- | :--- |
| `POST` | `/api/auth/register` | Public | `{ username, fullName, phone, email?, password, confirmPassword, role }` | `201` `{ message, userId }` (`409` nếu trùng username/phone/email) |
| `POST` | `/api/auth/login` | Public | `{ account, password }` | `200` `{ message, token, user }` (JWT chứa `sub` + `role`) |
| `GET` | `/api/users/me` | Authenticated | — | `200` `UserResponse` (gồm `avatarUrl`, `status`, `createdAt`) |
| `PUT` | `/api/users/me` | Authenticated | `{ fullName, email?, phone, avatarUrl? }` | `200` `UserResponse` (`409` nếu trùng phone/email người khác) |
| `PUT` | `/api/users/me/password` | Authenticated | `{ currentPassword, newPassword, confirmPassword }` | `200` `{ message }` (`400`/`401` nếu sai mật khẩu cũ) |
| `GET` | `/api/users/me/bookings` | Authenticated | `?status=&page=1&size=10` | `200` `PageResponse<MyBookingResponse>` (kèm cờ `canCancel`, `canReview`) |

### 3.2. Nhóm API Công khai: Tra cứu Sân, Đánh giá, Liên hệ & Cấu hình (`/api/fields`, `/api/public`)

| Method | Path | Auth / Role | Request Body / Query | Response & Status |
| :---: | :--- | :---: | :--- | :--- |
| `GET` | `/api/fields` | Public | `?q=&ward=&type=&date=YYYY-MM-DD&time=HH:mm&sort=rating\|reviews&page=&size=` | `200` Danh sách sân `ACTIVE` (khớp **`q AND ward AND type`**, và nếu có `date`/`time` chỉ trả sân còn ít nhất 1 ca trống ở khung giờ đó) |
| `GET` | `/api/fields/featured` | Public | — | `200` Top 3 sân `ACTIVE` có `rating >= 4.0` |
| `GET` | `/api/fields/wards` | Public | — | `200` Danh sách phường + số lượng sân `ACTIVE` |
| `GET` | `/api/fields/{id}` | Public | — | `200` `FieldDetailResponse` (kèm `description`, danh sách đánh giá gần nhất) |
| `GET` | `/api/fields/{id}/schedule` | Public | `?date=YYYY-MM-DD` | `200` `FieldScheduleResponse` |
| `GET` | `/api/reviews/featured` | Public | `?limit=6` | `200` Danh sách đánh giá thật `is_visible = true` mới/cao nhất cho Trang chủ |
| `GET` | `/api/fields/{id}/reviews` | Public | `?page=1&size=5` | `200` `PageResponse<ReviewResponse>` |
| `POST` | `/api/reviews` | `PLAYER` (hoặc chủ đơn) | `{ bookingId, rating (1..5), comment }` | `201` `ReviewResponse` + tự động tính lại `fields.rating` & `reviews_count` (`403` nếu IDOR đơn người khác, `409` nếu đơn đã đánh giá, `422` nếu đơn chưa `CONFIRMED`) |
| `POST` | `/api/inquiries` | Public | `{ senderRole, fullName, phone, message }` | `201` `{ id, message }` (lưu từ `ContactSection`) |
| `POST` | `/api/newsletter/subscribe` | Public | `{ email }` | `201` `{ message }` (`409` thông báo thân thiện nếu email đã đăng ký) |
| `GET` | `/api/settings/public` | Public | — | `200` Thông tin hotline, email, thời gian giữ chỗ & cấu hình hiển thị công khai |

### 3.3. Nhóm API Đặt Sân & Thanh Toán QR End-to-End (`/api/bookings`)

| Method | Path | Auth / Role | Request Body / Query | Response & Status |
| :---: | :--- | :---: | :--- | :--- |
| `POST` | `/api/bookings/hold` | Public hoặc Authenticated | `{ subFieldId, pricingRuleId, bookingDate, customerName, customerPhone, customerEmail?, note? }` | `201` `BookingOrderResponse` (`bookingCode`, `status="PENDING"`, `expiresAt = now + 180s`, `totalAmount`, `depositAmount`, `bankQrInfo`). Trả `409 Conflict` nếu ca vừa bị người khác giữ/đặt hoặc `422` nếu ca `PAST` / sân `MAINTENANCE`. |
| `GET` | `/api/bookings/{bookingCode}` | Public (kèm mã + SĐT) / Owner / Admin | `?phone=...` (nếu là Guest) | `200` Chi tiết đơn + trạng thái đếm ngược thực tế từ server (chống IDOR lộ thông tin khách khác). |
| `POST` | `/api/bookings/{bookingCode}/confirm` | Public (kèm SĐT) / Chủ đơn | `{ paymentMethod: "PAY_LATER" \| "QR_DEPOSIT" \| "QR_FULL", customerPhone }` | `200` `BookingOrderResponse`: Kiểm tra chưa quá hạn `expiresAt` (`422` nếu đã `EXPIRED`), chặn `PAY_LATER` nếu ca là Giờ vàng (`422`), chuyển đơn sang `CONFIRMED` (với `PAY_LATER` → `UNPAID`; với QR → cập nhật `PARTIALLY_PAID`/`PAID` hoặc chờ đối soát theo cấu hình hệ thống). |
| `POST` | `/api/bookings/{bookingCode}/cancel` | Chủ đơn / Guest (kèm SĐT) | `{ customerPhone, reason? }` | `200` Chuyển đơn `PENDING` (hoặc `CONFIRMED` trước giờ đá theo quy định) sang `CANCELLED`, giải phóng ngay ô lịch về `AVAILABLE`. |

### 3.4. Nhóm API Chủ Sân (`/api/owner/*`) — Dành cho `FIELD_OWNER` (chỉ thao tác trên sân có `owner_id = currentUser.id`)

| Method | Path | Role | Chức năng chính |
| :---: | :--- | :---: | :--- |
| `GET` | `/api/owner/dashboard` | `FIELD_OWNER` | Thống kê doanh thu, số đơn hôm nay, tỷ lệ lấp đầy của riêng các cụm sân thuộc chủ sân đó |
| `GET / POST / PUT` | `/api/owner/fields`, `/api/owner/fields/{id}` | `FIELD_OWNER` | Xem & cập nhật cụm sân của mình (chặn `403` nếu truy cập `fieldId` của chủ sân khác — chống IDOR) |
| `POST / PUT / DELETE` | `/api/owner/fields/{id}/sub-fields/*` | `FIELD_OWNER` | Thêm/sửa/đổi trạng thái `ACTIVE` ↔ `MAINTENANCE` cho sân con |
| `POST / PUT / DELETE` | `/api/owner/fields/{id}/pricing-rules/*` | `FIELD_OWNER` | Cấu hình khung giờ 90 phút, giá tiền, cờ Giờ vàng & `% cọc` |
| `GET / PATCH` | `/api/owner/bookings`, `/api/owner/bookings/{id}/status` | `FIELD_OWNER` | Xem danh sách khách đặt sân mình, xác nhận đã thu đủ tiền tại sân (`PAID`) hoặc hủy đơn |

### 3.5. Nhóm API Trang Admin Production-Ready (`/api/admin/*`)

| Module | Method & Path | Role | Mô tả chức năng |
| :--- | :--- | :---: | :--- |
| **Dashboard & KPIs** | `GET /api/admin/dashboard/summary?from=&to=` | `ADMIN, STAFF` | Tổng doanh thu thực thu, tiền cọc QR, tổng đơn theo trạng thái, số chủ sân chờ duyệt, biểu đồ chuỗi thời gian theo ngày, Top 5 cụm sân doanh thu cao nhất, phân bổ theo `Sân 5 / 7 / 11` |
| **Quản lý Cụm sân** | `GET / POST /api/admin/fields`<br/>`PUT / DELETE /api/admin/fields/{id}`<br/>`PATCH /api/admin/fields/bulk-status` | `ADMIN, STAFF` *(Xóa chỉ `ADMIN`)* | Full CRUD cụm sân, tìm kiếm/lọc đa điều kiện (`q`, `ward`, `status`, `ownerId`), sắp xếp, phân trang server-side, bật/tắt hàng loạt (`ACTIVE`/`INACTIVE`) |
| **Quản lý Sân con & Giá** | `GET / POST / PUT / DELETE /api/admin/fields/{id}/sub-fields/*`<br/>`GET / POST / PUT / DELETE /api/admin/fields/{id}/pricing-rules/*` | `ADMIN, STAFF` | Quản lý chi tiết mặt sân con & ma trận khung giá 90 phút; hỗ trợ sao chép nhanh bộ khung giá mẫu |
| **Quản lý Đơn đặt sân** | `GET /api/admin/bookings`<br/>`PATCH /api/admin/bookings/{id}/payment`<br/>`PATCH /api/admin/bookings/{id}/cancel`<br/>`POST /api/admin/bookings/expire-overdue` | `ADMIN, STAFF` | Lọc đơn theo mã, SĐT, cụm sân, ngày đá, `status`, `paymentStatus`; đối soát xác nhận thu tiền (`PARTIALLY_PAID` → `PAID`), hủy đơn kèm lý do, dọn đơn quá hạn |
| **Quản lý Người dùng** | `GET / POST /api/admin/users`<br/>`PATCH /api/admin/users/{id}/approve`<br/>`PATCH /api/admin/users/{id}/status`<br/>`PATCH /api/admin/users/{id}/role`<br/>`GET /api/admin/users/{id}/bookings` | `ADMIN` *(`STAFF` chỉ xem & duyệt Owner)* | Phê duyệt `FIELD_OWNER` (`PENDING_APPROVAL` → `ACTIVE`), khóa/mở khóa (`LOCKED` ↔ `ACTIVE`), phân quyền (`PLAYER`, `FIELD_OWNER`, `STAFF`, `ADMIN`), chặn tự khóa hoặc tự hạ quyền chính mình |
| **Đánh giá & Liên hệ** | `GET / PATCH / DELETE /api/admin/reviews/*`<br/>`GET / PATCH /api/admin/inquiries/*`<br/>`GET /api/admin/newsletter` | `ADMIN, STAFF` | Ẩn/hiện đánh giá (tự tính lại sao trung bình cụm sân), xử lý & ghi chú yêu cầu liên hệ/hợp tác chủ sân, quản lý danh sách email bản tin |
| **Audit Logs** | `GET /api/admin/audit-logs` | `ADMIN` | Tra cứu nhật ký thao tác theo người thực hiện, hành động, loại thực thể, khoảng thời gian kèm chi tiết `metadata` JSONB |
| **Cấu hình & Upload** | `GET / PUT /api/admin/settings`<br/>`POST /api/admin/media/upload` | `ADMIN` *(Upload mở cho cả `STAFF, FIELD_OWNER`)* | Cập nhật tài khoản ngân hàng VietQR, thời gian giữ chỗ, hotline; upload file ảnh `.jpg/.png/.webp` lưu vào `/uploads/fields/` |
| **Export Báo cáo** | `GET /api/admin/exports/{bookings\|fields\|users\|revenue}?format=csv\|xlsx&...` | `ADMIN, STAFF` | Kết xuất dữ liệu theo đúng bộ lọc hiện tại ra file `.csv` (UTF-8 BOM mở chuẩn tiếng Việt trên Excel) hoặc `.xlsx` |

---

## 4. Đặc Tả Trang Admin (Production-Ready Specification)

Trang Admin được tích hợp trong ứng dụng Frontend dưới phân vùng định tuyến riêng **`/admin/*`**, sử dụng `AdminLayout` chuyên biệt (Sidebar thu gọn được trên Mobile/Tablet, Topbar hiển thị Breadcrumb, vai trò người vận hành, thông báo nhanh số lượng Chủ sân chờ duyệt & Yêu cầu hỗ trợ mới).

### 4.1. Ma trận Phân quyền RBAC

| Quyền hạn / Thao tác | `PLAYER` | `FIELD_OWNER` | `STAFF` (Vận hành) | `ADMIN` (Super Admin) |
| :--- | :---: | :---: | :---: | :---: |
| Đặt sân, xem lịch sử đơn cá nhân, hủy đơn hợp lệ, gửi đánh giá | Có | Có | Có | Có |
| Quản lý cụm sân, sân con, khung giá & đơn đặt của **riêng mình** (`/owner/*`) | Không | **Có** | Không | Có (toàn hệ thống) |
| Truy cập `/admin/*`, xem Dashboard KPI, quản lý Sân, Đơn đặt, Đánh giá, Liên hệ, Export | Không | Không | **Có** | **Có** |
| Duyệt tài khoản Chủ sân (`PENDING_APPROVAL` → `ACTIVE`) | Không | Không | **Có** | **Có** |
| Đổi vai trò user (`STAFF`/`ADMIN`), khóa user, xóa cứng dữ liệu, xem Audit Logs, sửa `SystemSettings` | Không | Không | **Không (`403`)** | **Có** |

### 4.2. Các phân hệ màn hình của Admin Panel (`/admin/*`)
1. **`/admin/dashboard` — Bảng điều khiển & Phân tích thời gian thực:**
   - Bộ lọc khoảng thời gian (*Hôm nay, 7 ngày, 30 ngày, Tùy chọn từ ngày – đến ngày*).
   - 4 thẻ KPI: *Tổng doanh thu xác nhận*, *Tổng tiền cọc QR*, *Tổng lượt đặt thành công (kèm tỷ lệ hết hạn/hủy)*, *Số Chủ sân chờ duyệt & Liên hệ mới*.
   - Biểu đồ doanh thu & số đơn theo ngày + Biểu đồ tỷ trọng loại sân (`Sân 5 / 7 / 11`) + Bảng Top cụm sân hiệu suất cao & Hàng đợi tác vụ cần xử lý ngay.
2. **`/admin/fields` & `/admin/fields/:id` — Quản trị Cụm sân, Sân con & Khung giá:**
   - Bảng danh sách phân trang server-side, tìm theo tên/phường/chủ sân, lọc trạng thái `ACTIVE`/`INACTIVE`, tick chọn nhiều dòng để bật/tắt trạng thái hàng loạt.
   - Modal/Trang tạo & chỉnh sửa cụm sân có **Upload ảnh bìa trực tiếp** (xem trước ảnh ngay), gán Chủ sân sở hữu.
   - Tab quản lý **Sân con** (`Sân 5A`, `Sân 7B`... đổi nhanh `ACTIVE`/`MAINTENANCE`) và Tab **Bảng giá 90 phút** (ràng buộc tự động tắt *Cho phép trả sau* khi bật *Giờ vàng*).
3. **`/admin/bookings` — Trung tâm Vận hành Đơn đặt sân & Đối soát Thanh toán:**
   - Lọc đa chiều theo ngày thi đấu, cụm sân, trạng thái đơn (`PENDING`, `CONFIRMED`, `CANCELLED`, `EXPIRED`), trạng thái thanh toán (`UNPAID`, `PARTIALLY_PAID`, `PAID`), tìm theo mã `SPH-...` hoặc SĐT khách.
   - Thao tác nhanh có hộp thoại xác nhận: *Xác nhận đã thu cọc / thu đủ 100%*, *Hủy đơn kèm nhập lý do bắt buộc*, và nút *Xuất CSV / Excel*.
4. **`/admin/users` — Quản trị Người dùng & Phê duyệt Đối tác Chủ sân:**
   - Tab nổi bật **"Chờ phê duyệt (`PENDING_APPROVAL`)"** để duyệt 1-click các tài khoản `FIELD_OWNER` mới đăng ký.
   - Quản lý toàn bộ user: tìm kiếm, lọc theo vai trò & trạng thái, khóa/mở khóa tài khoản (chặn đăng nhập và vô hiệu hóa `GET /api/users/me` ngay lập tức), đổi quyền (chỉ `ADMIN`), xem drawer lịch sử đặt sân của từng user, nút *Xuất CSV / Excel*.
5. **`/admin/reviews` & `/admin/inquiries` — Kiểm duyệt Đánh giá & Hộp thư Hỗ trợ/Hợp tác:**
   - Ẩn/hiện hoặc xóa đánh giá vi phạm (tự động đồng bộ lại điểm `rating` và `reviews_count` của cụm sân).
   - Quy trình xử lý phiếu liên hệ từ `ContactSection` (`NEW` → `IN_PROGRESS` → `RESOLVED`) kèm ghi chú nội bộ và danh sách email đăng ký nhận bản tin.
6. **`/admin/audit-logs` & `/admin/settings` — Nhật ký Bảo mật & Cấu hình Hệ thống (Chỉ `ADMIN`):**
   - Xem lịch sử mọi thay đổi quan trọng kèm popup so sánh dữ liệu JSON trước/sau (`before` / `after`).
   - Cấu hình thông tin tài khoản Ngân hàng nhận QR (Ngân hàng, Số TK, Chủ TK), thời gian giữ chỗ mặc định (`180s`), thông tin liên hệ hiển thị trên toàn nền tảng.

---

## 5. Lộ Trình Triển Khai Theo Vertical Slices (Strict TDD)

Mỗi Milestone bên dưới là một lát cắt dọc hoàn chỉnh, bắt buộc tuân thủ chu trình:
**Liệt kê Test Cases → Viết Test (Xác nhận RED) → Viết Code tối thiểu (Xác nhận GREEN) → Refactor → Ghép nối UI thật → Kiểm chứng không hồi quy.**

### Milestone 0 (Giai đoạn 3): Thiết lập Hạ tầng, Flyway Migration, Fix 97 Ảnh & Test Harness
- **Hạ tầng DB & Config:**
  - Tạo `application.properties.example` và `application-test.properties` kết nối tới DB test độc lập **`sporthub_db_test`** trên PostgreSQL 18.
  - Tích hợp **Flyway**: chuyển schema hiện tại vào `V1__init_3nf_schema.sql`, tạo `V2__production_and_admin_schema.sql` mở rộng đủ 10 bảng, và tạo script seed chuẩn hóa (tạo sẵn tài khoản mẫu `ADMIN`, `STAFF`, `FIELD_OWNER`, `PLAYER` + sửa toàn bộ **97 link `cover_image` bị lỗi `403`** sang bộ ảnh sân bóng đá nội bộ luôn tải `200 OK` offline/online).
- **Test Harness:**
  - Backend: Cấu hình lớp cơ sở `AbstractIntegrationTest` (`@SpringBootTest`, `@AutoConfigureMockMvc`, `@ActiveProfiles("test")`, `@Transactional` tự rollback sau mỗi test + test riêng không `@Transactional` cho bài test Concurrency đa luồng).
  - Frontend: Cài đặt & cấu hình `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`, `jsdom` và `@playwright/test`.
  - Chạy Smoke Test xác nhận cả `mvnw test` và `npm test` đều vận hành trơn tru.

### Milestone 1 (Giai đoạn 4.1): Nâng cấp Bảo mật RBAC, Hồ sơ Cá nhân & Xử lý Lỗi Chuẩn (`403` / `409`)
- **TDD Cases:** Token không có/giả mạo/hết hạn (`401`); nhúng & giải mã claim `role` thành `GrantedAuthority`; `PLAYER` gọi thử endpoint `@PreAuthorize("hasRole('ADMIN')")` nhận `403`; user bị chuyển sang `LOCKED` bị chặn ngay cả khi token cũ còn hạn; cập nhật hồ sơ & đổi mật khẩu (sai mật khẩu cũ, trùng SĐT/email người khác trả `409`); bắt `DataIntegrityViolationException` trả `409`.
- **Frontend Wire-up:** Xây dựng `ProtectedRoute` theo role, trang `/account/profile` (sửa thông tin, đổi mật khẩu, avatar) nối thật từ `UserMenu`, bổ sung fallback `onError` cho mọi thẻ `<img>` sân bóng.

### Milestone 2 (Giai đoạn 4.2): Hoàn thiện Tìm kiếm Sân trống Theo Ngày/Giờ & Sửa Toán tử Lọc
- **TDD Cases:** Khớp kết hợp `q AND ward AND type` (sửa lỗi `OR` ở `FieldSpecification`); lọc `date` + `time` chỉ trả về cụm sân `ACTIVE` có ít nhất 1 `SubField` `ACTIVE` đang trống ở khung giờ đó (loại trừ sân đã `CONFIRMED` hoặc `PENDING` còn hạn, nhưng vẫn nhận sân có đơn `PENDING` đã quá hạn 3 phút); ngày quá khứ / sai định dạng trả `400`; phân trang & sắp xếp chuẩn xác.
- **Frontend Wire-up:** Đưa `playDate` và `startTime` vào `filterQueryKey` của `SearchResultsPage` & `useFieldSearch`, đảm bảo thanh `SearchBar` lọc sân trống thật 100%.

### Milestone 3 (Giai đoạn 4.3): Luồng Đặt Sân, Giữ Chỗ 3 Phút & Thanh Toán QR Thật (Xóa 100% Mock `/booking`)
- **TDD Cases:**
  - *Happy paths:* Đặt sân Guest & `PLAYER`; giữ chỗ `PENDING` 180s tính đúng `depositAmount` từ `PricingRule.depositPercent`; xác nhận `PAY_LATER` cho giờ thường; xác nhận `QR_DEPOSIT` (`PARTIALLY_PAID`) và `QR_FULL` (`PAID`); hủy giữ chỗ nhả ô lịch về `AVAILABLE`.
  - *Edge/Validation/State:* Đặt vào ca `PAST`, sân `MAINTENANCE`, cụm sân `INACTIVE`, hoặc ép gửi `PAY_LATER` cho ca Giờ vàng (`422`); xác nhận đơn khi đồng hồ vừa quá `expiresAt` (`422` + chuyển `EXPIRED`); chuyển trạng thái ngược từ `CANCELLED`/`EXPIRED` sang `CONFIRMED` (`422`).
  - *Concurrency & Security:* **2 luồng (`CompletableFuture` / `ExecutorService`) bấm giữ cùng 1 `(subFieldId, date, startTime)` tại cùng thời điểm** → đúng 1 luồng `201 Created`, luồng còn lại nhận `409 Conflict` nhờ `uq_bookings_active_slot`; khách A cố xem/hủy đơn của khách B (IDOR → `403`/`404`).
- **Frontend Wire-up:** Xóa bỏ hoàn toàn `createMockBookingOrder`, `MOCK_BANK_INFO` và thanh debug `FlaskConical` trong `pages/booking/*`; nối API giữ chỗ, đồng bộ `expiresAt` thật từ server, hiển thị mã VietQR thật từ cấu hình hệ thống, và xây dựng trang `/account/bookings` (Lịch sử đặt sân & Hủy đơn).

### Milestone 4 (Giai đoạn 4.4): Đánh giá Sân Thật, Biểu mẫu Liên hệ/Hợp tác & Bản tin Footer
- **TDD Cases:** Chỉ cho phép user có đơn `CONFIRMED` tạo đánh giá `1..5` sao (`403` nếu đánh giá đơn người khác, `409` nếu đánh giá lần 2, `422` nếu đơn đang `PENDING`/`CANCELLED`); tự động tính lại `fields.rating` & `reviews_count`; gửi liên hệ từ `ContactSection` & đăng ký email bản tin (validate định dạng, chống trùng `409`).
- **Frontend Wire-up:** Xóa mảng cứng `FIELD_REVIEWS` trong `ReviewSection`, tải đánh giá thật trên `/home` và `/fields/:id`, cho phép gửi đánh giá từ `/account/bookings`, nối thật form `ContactSection` và `Footer` kèm trạng thái loading/thành công/lỗi.

### Milestone 5 (Giai đoạn 5.1): Backend APIs cho Admin Panel & Owner Portal + Audit Logging + Export
- **TDD Cases:**
  - *RBAC & IDOR:* Kiểm thử ma trận quyền cho toàn bộ `/api/admin/**` và `/api/owner/**` (Guest → `401`, `PLAYER` → `403`, `FIELD_OWNER` sửa sân người khác → `403`, `STAFF` cố đổi quyền `ADMIN` hoặc sửa `SystemSettings` → `403`, `ADMIN` tự khóa chính mình → `422`).
  - *Business & Analytics:* Độ chính xác của phép cộng doanh thu/tiền cọc/tỷ lệ lấp đầy theo khoảng ngày trên Dashboard; phê duyệt `FIELD_OWNER` cho phép đăng nhập ngay; CRUD Cụm sân / Sân con / Khung giá + Bulk status; ẩn đánh giá tự cập nhật lại điểm sao cụm sân; Upload ảnh chặn file giả mạo/quá cỡ (`400`/`413`); mọi thao tác ghi đúng bản ghi vào `audit_logs`; xuất file CSV/Excel trả đúng header, encoding UTF-8 và số dòng khớp bộ lọc.

### Milestone 6 (Giai đoạn 5.2): Xây dựng Giao diện Trang Admin (`/admin/*`) & Trang Chủ sân (`/owner/*`)
- **TDD (Vitest + RTL) & UI:**
  - Xây dựng `AdminLayout`, Dashboard KPI & Biểu đồ, Quản lý Sân (kèm Upload ảnh, Sân con, Bảng giá), Quản lý Đơn & Đối soát QR, Quản lý User & Duyệt Chủ sân, Kiểm duyệt Đánh giá & Hộp thư Liên hệ, Xem Audit Logs, Cấu hình VietQR & Nút Export CSV/Excel.
  - Xây dựng giao diện `/owner/*` gọn gàng dùng chung các component bảng/form cho Chủ sân quản lý cụm sân và đơn đặt của mình.
  - Đảm bảo đầy đủ Confirm Dialog cho thao tác xóa/khóa/hủy, Toast thông báo, Skeleton loading, Empty state và Responsive.

### Milestone 7 (Giai đoạn 6): Kiểm thử E2E Playwright, Rà soát Bảo mật & Hoàn thiện Tài liệu Vận hành
- Viết bộ Playwright E2E Test bao phủ luồng xuyên suốt: *Đăng ký Chủ sân → Admin đăng nhập phê duyệt → Tạo/cập nhật Sân & Giá → Người chơi tìm sân trống, đặt ca Giờ vàng & thanh toán QR → Admin đối soát & xuất báo cáo Excel*.
- Chạy toàn bộ Backend Tests + Frontend Tests + E2E Tests + `oxlint` + `vite build` đạt **100% Pass, 0 Warnings, 0 Errors**.
- Cập nhật `README.md` gốc với hướng dẫn cài đặt, biến môi trường, chạy migration/seed, tài khoản demo các quyền và lệnh chạy test/ứng dụng.
