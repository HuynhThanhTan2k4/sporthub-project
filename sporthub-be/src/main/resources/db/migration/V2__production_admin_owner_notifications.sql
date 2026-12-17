-- ====================================================================
-- V2: PRODUCTION ADMIN, OWNER, NOTIFICATIONS, REVIEWS, AUDIT & SETTINGS
-- ====================================================================

-- 1. Mở rộng bảng users (bổ sung vai trò STAFF, avatar_url, updated_at)
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_account_role_check;
ALTER TABLE users ADD CONSTRAINT users_account_role_check
    CHECK (account_role IN ('PLAYER', 'FIELD_OWNER', 'STAFF', 'ADMIN'));

ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar_url VARCHAR(500);
ALTER TABLE users ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP;

CREATE INDEX IF NOT EXISTS idx_users_role_status ON users (account_role, status);

-- 2. Mở rộng bảng fields (bổ sung description, status, timestamps & sửa 97 ảnh Google Maps hết hạn 403)
ALTER TABLE fields ADD COLUMN IF NOT EXISTS description VARCHAR(1000);
ALTER TABLE fields ADD COLUMN IF NOT EXISTS status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE'
    CHECK (status IN ('ACTIVE', 'INACTIVE'));
ALTER TABLE fields ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP;
ALTER TABLE fields ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP;

CREATE INDEX IF NOT EXISTS idx_fields_status_rating ON fields (status, rating DESC, reviews_count DESC);
CREATE INDEX IF NOT EXISTS idx_fields_owner ON fields (owner_id);

UPDATE fields
SET cover_image = '/images/fields/pitch-' || ((id % 6) + 1) || '.svg'
WHERE cover_image IS NULL
   OR cover_image LIKE '%googleusercontent.com/grass-cs%';

-- 3. Mở rộng bảng bookings phục vụ hủy đơn & đối soát Admin/Chủ sân
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS cancelled_at TIMESTAMPTZ;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS cancel_reason VARCHAR(300);
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS updated_by BIGINT REFERENCES users(id) ON DELETE SET NULL;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP;

CREATE INDEX IF NOT EXISTS idx_bookings_status_created ON bookings (status, payment_status, created_at DESC);

-- 4. Bảng Thông báo người dùng (notifications)
CREATE TABLE IF NOT EXISTS notifications (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(40) NOT NULL,
    title VARCHAR(180) NOT NULL,
    message VARCHAR(500) NOT NULL,
    target_url VARCHAR(255),
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_notifications_user_read_created
    ON notifications (user_id, is_read, created_at DESC);

-- 5. Bảng Đánh giá thực từ người chơi (reviews)
CREATE TABLE IF NOT EXISTS reviews (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    booking_id BIGINT UNIQUE REFERENCES bookings(id) ON DELETE SET NULL,
    field_id BIGINT NOT NULL REFERENCES fields(id) ON DELETE CASCADE,
    user_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
    reviewer_name VARCHAR(150) NOT NULL,
    field_snapshot_name VARCHAR(180) NOT NULL,
    rating SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment VARCHAR(1000) NOT NULL,
    is_visible BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_reviews_field_visible
    ON reviews (field_id, is_visible, created_at DESC);

-- Seed 3 đánh giá khởi tạo gắn với cụm sân thật (chỉ chạy khi DB có sẵn sân từ sporthub-data.sql)
INSERT INTO reviews (field_id, reviewer_name, field_snapshot_name, rating, comment, is_visible)
SELECT f.id,
       'Nguyễn Minh Tuấn',
       f.name,
       5,
       'Mặt cỏ mới và êm, độ bám giày tốt khi trời mưa nhẹ. Xem lịch trống trên SPORTHUB rồi đặt khung giờ tối rất nhanh, đến sân là vào đá ngay không lo trùng lịch.',
       TRUE
FROM fields f
WHERE f.id = 1
  AND NOT EXISTS (SELECT 1 FROM reviews r WHERE r.field_id = 1);

INSERT INTO reviews (field_id, reviewer_name, field_snapshot_name, rating, comment, is_visible)
SELECT f.id,
       'Trần Hoàng Nam',
       f.name,
       5,
       'Hệ thống đèn chiếu sáng ban đêm rõ, không chói mắt. Bãi giữ xe rộng rãi, thông tin giá giờ thường và giờ vàng hiển thị minh bạch ngay trên bảng lịch.',
       TRUE
FROM fields f
WHERE f.id = 90
  AND NOT EXISTS (SELECT 1 FROM reviews r WHERE r.field_id = 90);

INSERT INTO reviews (field_id, reviewer_name, field_snapshot_name, rating, comment, is_visible)
SELECT f.id,
       'Lê Quốc Bảo',
       f.name,
       5,
       'Giá thuê hợp lý cho sinh viên và đội văn phòng đá cố định hàng tuần. Bảng lịch 90 phút trực quan giúp cả đội chốt ca nhanh mà không cần gọi hỏi từng sân.',
       TRUE
FROM fields f
WHERE f.id = 96
  AND NOT EXISTS (SELECT 1 FROM reviews r WHERE r.field_id = 96);

-- 6. Bảng Yêu cầu Hỗ trợ & Hợp tác Chủ sân (contact_inquiries)
CREATE TABLE IF NOT EXISTS contact_inquiries (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    sender_role VARCHAR(20) NOT NULL CHECK (sender_role IN ('PLAYER', 'FIELD_OWNER')),
    full_name VARCHAR(150) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    message VARCHAR(1000) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'NEW'
        CHECK (status IN ('NEW', 'IN_PROGRESS', 'RESOLVED', 'REJECTED')),
    admin_note VARCHAR(500),
    handled_by BIGINT REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_inquiries_status_created
    ON contact_inquiries (status, created_at DESC);

-- 7. Bảng Đăng ký Bản tin (newsletter_subscribers)
CREATE TABLE IF NOT EXISTS newsletter_subscribers (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    email VARCHAR(254) NOT NULL UNIQUE,
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE'
        CHECK (status IN ('ACTIVE', 'UNSUBSCRIBED')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 8. Bảng Nhật ký Thao tác Quản trị bất biến (audit_logs)
CREATE TABLE IF NOT EXISTS audit_logs (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    actor_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
    actor_username VARCHAR(50) NOT NULL,
    actor_role VARCHAR(20) NOT NULL,
    action VARCHAR(60) NOT NULL,
    entity_type VARCHAR(50) NOT NULL,
    entity_id VARCHAR(50) NOT NULL,
    summary VARCHAR(300) NOT NULL,
    metadata TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON audit_logs (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_filter ON audit_logs (entity_type, action);

-- 9. Bảng Cấu hình Hệ thống & VietQR (system_settings)
CREATE TABLE IF NOT EXISTS system_settings (
    setting_key VARCHAR(100) PRIMARY KEY,
    setting_value TEXT NOT NULL,
    description VARCHAR(255),
    updated_by BIGINT REFERENCES users(id) ON DELETE SET NULL,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO system_settings (setting_key, setting_value, description) VALUES
    ('payment.bank_name', 'MB Bank (Ngân hàng Quân Đội)', 'Tên ngân hàng hiển thị khi thanh toán QR'),
    ('payment.bank_bin', '970422', 'Mã BIN ngân hàng chuẩn VietQR Napas'),
    ('payment.account_no', '0901234567', 'Số tài khoản nhận cọc đặt sân'),
    ('payment.account_name', 'SPORTHUB VIET NAM', 'Tên chủ tài khoản nhận thanh toán'),
    ('booking.hold_seconds', '180', 'Thời gian giữ chỗ tạm thời cho đơn PENDING (giây)'),
    ('booking.cancel_before_minutes', '120', 'Số phút tối thiểu trước giờ bóng lăn cho phép khách tự hủy đơn trả sau'),
    ('platform.hotline', '028 3896 8641', 'Hotline hỗ trợ khách hàng & đối tác'),
    ('platform.email', 'lienhe@sporthub.vn', 'Email liên hệ chính thức')
ON CONFLICT (setting_key) DO NOTHING;
