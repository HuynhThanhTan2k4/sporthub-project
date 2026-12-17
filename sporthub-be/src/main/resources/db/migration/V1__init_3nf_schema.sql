-- ====================================================================
-- V1: SPORTHUB BASELINE 3NF SCHEMA (5 CORE TABLES)
-- ====================================================================

CREATE EXTENSION IF NOT EXISTS unaccent;
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE TABLE IF NOT EXISTS users (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    full_name VARCHAR(150) NOT NULL,
    email VARCHAR(254) UNIQUE,
    phone VARCHAR(20) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    account_role VARCHAR(20) NOT NULL
        CHECK (account_role IN ('PLAYER', 'FIELD_OWNER', 'ADMIN')),
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE'
        CHECK (status IN ('ACTIVE', 'PENDING_APPROVAL', 'LOCKED')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS fields (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    owner_id BIGINT NOT NULL REFERENCES users(id),
    name VARCHAR(150) NOT NULL,
    street_address VARCHAR(200) NOT NULL,
    ward VARCHAR(100) NOT NULL,
    city VARCHAR(100) NOT NULL DEFAULT 'TP.HCM',
    legacy_area VARCHAR(100),
    phone VARCHAR(20) NOT NULL,
    cover_image VARCHAR(500),
    google_maps_url VARCHAR(500),
    rating DECIMAL(2, 1) NOT NULL DEFAULT 5.0,
    reviews_count INT NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS sub_fields (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    field_id BIGINT NOT NULL REFERENCES fields(id) ON DELETE CASCADE,
    name VARCHAR(50) NOT NULL,
    field_type VARCHAR(20) NOT NULL
        CHECK (field_type IN ('Sân 5', 'Sân 7', 'Sân 11')),
    status VARCHAR(20) NOT NULL DEFAULT 'ACTIVE'
        CHECK (status IN ('ACTIVE', 'MAINTENANCE')),
    CONSTRAINT uq_sub_fields_field_name UNIQUE (field_id, name)
);

CREATE INDEX IF NOT EXISTS idx_sub_fields_field_type ON sub_fields (field_id, field_type);

CREATE TABLE IF NOT EXISTS pricing_rules (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    field_id BIGINT NOT NULL REFERENCES fields(id) ON DELETE CASCADE,
    field_type VARCHAR(20) NOT NULL
        CHECK (field_type IN ('Sân 5', 'Sân 7', 'Sân 11')),
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    price INT NOT NULL CHECK (price >= 0),
    is_peak_hour BOOLEAN NOT NULL DEFAULT FALSE,
    allow_pay_later BOOLEAN NOT NULL DEFAULT TRUE,
    deposit_percent SMALLINT NOT NULL DEFAULT 30
        CHECK (deposit_percent BETWEEN 0 AND 100),
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT chk_pricing_rules_time CHECK (end_time > start_time),
    CONSTRAINT chk_pricing_rules_peak_policy CHECK (
        NOT is_peak_hour OR allow_pay_later = FALSE
    ),
    CONSTRAINT uq_pricing_rules_slot UNIQUE (field_id, field_type, start_time, end_time)
);

CREATE INDEX IF NOT EXISTS idx_pricing_rules_field_active
    ON pricing_rules (field_id, field_type)
    WHERE is_active = TRUE;

CREATE TABLE IF NOT EXISTS bookings (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    booking_code VARCHAR(30) NOT NULL UNIQUE,
    sub_field_id BIGINT NOT NULL REFERENCES sub_fields(id),
    user_id BIGINT REFERENCES users(id),
    booking_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    customer_name VARCHAR(150) NOT NULL,
    customer_phone VARCHAR(20) NOT NULL,
    customer_email VARCHAR(254),
    note VARCHAR(500),
    total_amount INT NOT NULL CHECK (total_amount >= 0),
    deposit_amount INT NOT NULL DEFAULT 0 CHECK (deposit_amount >= 0),
    paid_amount INT NOT NULL DEFAULT 0 CHECK (paid_amount >= 0),
    payment_method VARCHAR(20)
        CHECK (payment_method IN ('PAY_LATER', 'QR_DEPOSIT', 'QR_FULL')),
    payment_status VARCHAR(20) NOT NULL DEFAULT 'UNPAID'
        CHECK (payment_status IN ('UNPAID', 'PARTIALLY_PAID', 'PAID')),
    status VARCHAR(20) NOT NULL DEFAULT 'PENDING'
        CHECK (status IN ('PENDING', 'CONFIRMED', 'CANCELLED', 'EXPIRED')),
    expires_at TIMESTAMPTZ,
    confirmed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT chk_bookings_time CHECK (end_time > start_time),
    CONSTRAINT chk_bookings_amounts CHECK (
        deposit_amount <= total_amount AND paid_amount <= total_amount
    )
);

CREATE UNIQUE INDEX IF NOT EXISTS uq_bookings_active_slot
    ON bookings (sub_field_id, booking_date, start_time)
    WHERE status IN ('PENDING', 'CONFIRMED');

CREATE INDEX IF NOT EXISTS idx_bookings_schedule ON bookings (booking_date, sub_field_id);
CREATE INDEX IF NOT EXISTS idx_bookings_user ON bookings (user_id) WHERE user_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_bookings_pending_expires ON bookings (expires_at) WHERE status = 'PENDING';
