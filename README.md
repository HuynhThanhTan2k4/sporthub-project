# SportHub — Hệ thống Đặt Sân Bóng Đá & Quản Trị Vận Hành

SportHub là nền tảng đặt sân bóng đá trực tuyến tại TP.HCM, kết nối **Người chơi (Player)**, **Chủ sân đối tác (Field Owner)** và **Quản trị viên hệ thống (Admin / Staff)** với quy trình giữ chỗ thời gian thực, thanh toán VietQR / trả tại sân và bảng điều khiển vận hành đầy đủ.

## 1. Kiến trúc & Tech Stack

- **Backend (`sporthub-be`):** Java 25, Spring Boot 4.1.2, Spring Security (JWT + RBAC), Spring Data JPA, Flyway Migration, PostgreSQL 18 (`unaccent` + `pg_trgm`).
- **Frontend (`sporthub-fe`):** React 19.3, Vite 8, Tailwind CSS v4, React Router v7, Lucide Icons, Vitest + React Testing Library + Oxlint.
- **Database:** PostgreSQL 18 (`sporthub_db` cho môi trường chạy thật, `sporthub_db_test` độc lập cho Integration Test).

## 2. Cấu trúc thư mục chính

```text
sporthub-project/
├── DESIGN.md               # Hợp đồng Design Tokens & Visual Identity chuẩn hóa
├── docs/
│   ├── 01_CURRENT_ARCHITECTURE.md
│   ├── 02_TARGET_ARCHITECTURE_AND_PLAN.md
│   └── 03_DESIGN_SYSTEM_AND_STYLE_GUIDE.md
├── sporthub-be/
│   ├── src/main/java/com/sporthub/
│   │   ├── admin/          # Dashboard KPIs, Owner/Admin CRUD, CSV Export
│   │   ├── audit/          # Audit Logs thao tác quản trị
│   │   ├── booking/        # Hold 180s, VietQR checkout, Cancel, Reconcile
│   │   ├── config/         # SecurityConfig, GlobalExceptionHandler, WebMediaConfig
│   │   ├── engagement/     # Contact Inquiries & Newsletter
│   │   ├── field/          # Search Specification, SubFields, PricingRules (90p)
│   │   ├── media/          # Upload ảnh sân (/api/media/upload -> /uploads/)
│   │   ├── notification/   # Thông báo real-time cho Admin, Owner, Player
│   │   ├── review/         # Đánh giá sân & kiểm duyệt
│   │   ├── setting/        # Cấu hình VietQR & chính sách hệ thống
│   │   └── user/           # Auth, Profile, RBAC & duyệt Chủ sân
│   └── src/main/resources/db/migration/
│       ├── V1__init_3nf_schema.sql
│       └── V2__production_admin_owner_notifications.sql
└── sporthub-fe/
    ├── public/images/fields/ # Ảnh sân SVG nội bộ (pitch-1..6.svg, pitch-fallback.svg)
    └── src/
        ├── components/auth/  # ProtectedRoute RBAC
        ├── components/navigation/ # UserMenu + Live Notification Bell
        ├── pages/account/    # /account/profile, /account/bookings
        ├── pages/admin/      # /admin/* (Dashboard, Fields, Bookings, Users, Operations, System)
        ├── pages/owner/      # /owner/* (Kênh Chủ Sân)
        └── test/             # Vitest + Testing Library suites
```

## 3. Phân quyền (RBAC Matrix)

| Vai trò | Quyền hạn chính |
| :--- | :--- |
| `PLAYER` | Tìm sân theo ngày/giờ, giữ chỗ 180s, thanh toán VietQR/tại sân, xem `/account/bookings`, hủy lịch, đánh giá sân, cập nhật `/account/profile`. |
| `FIELD_OWNER` | Truy cập `/owner/*`: xem doanh thu cụm sân sở hữu, quản lý sân con, bảng giá 90 phút, upload ảnh sân, đối soát thanh toán tại sân. |
| `STAFF` | Truy cập `/admin/*` (trừ `/admin/system`): xử lý đơn đặt, duyệt chủ sân, kiểm duyệt đánh giá & liên hệ, xuất CSV. |
| `ADMIN` | Toàn quyền hệ thống, bao gồm `/admin/system` (cấu hình VietQR, tỷ lệ cọc, thời gian giữ chỗ, Audit Logs). |

## 4. Cài đặt & Khởi chạy

### Yêu cầu môi trường
- Java 25 (JDK 25)
- Node.js >= 20 LTS & npm
- PostgreSQL 18

### Bước 1: Cấu hình Database & Environment
1. Tạo database `sporthub_db` và `sporthub_db_test` trên PostgreSQL 18 (bật extension `unaccent` và `pg_trgm`).
2. Sao chép `sporthub-be/src/main/resources/application.properties.example` thành `sporthub-be/src/main/resources/application.properties` và cập nhật thông tin kết nối DB + JWT secret.
3. Khi khởi động Backend, Flyway sẽ tự động chạy `V1` & `V2` để tạo đủ 11 bảng, seed cấu hình VietQR và sửa toàn bộ ảnh sân.

### Bước 2: Chạy Backend
```powershell
cd sporthub-be
.\mvnw.cmd spring-boot:run
```
Backend mặc định chạy tại `http://localhost:8080`.

### Bước 3: Chạy Frontend
```powershell
cd sporthub-fe
npm install
npm.cmd run dev
```
Frontend mặc định chạy tại `http://localhost:5173` (đã proxy `/api` và `/uploads` sang `http://localhost:8080`).

## 5. Tài khoản mẫu (Seed Data)

| Username | Vai trò | Ghi chú |
| :--- | :--- | :--- |
| `tnguyen29` / `admin123` | `ADMIN` | Quản trị viên hệ thống |
| `chusan_demo` / `htan` | `FIELD_OWNER` | Chủ sân đối tác |
| `thanhtan` | `PLAYER` | Người chơi |

## 6. Kiểm thử (TDD Quality Gate)

### Backend Integration Tests (PostgreSQL Test DB)
```powershell
cd sporthub-be
.\mvnw.cmd test
```

### Frontend Unit & Integration Tests + Lint + Production Build
```powershell
cd sporthub-fe
npm test
npm run lint
npm run build
```
