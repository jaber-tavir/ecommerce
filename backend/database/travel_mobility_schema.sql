-- =============================================================================
-- TRAVEL & MOBILITY PLATFORM
-- "One Ecosystem. One Journey."
-- =============================================================================
-- Services: Rent (Car / Bike / Scooter / Van / Mini Bus)
--           Ride (Shared / Guided / Tuktuk / Airport Transfer)
--           Tour & Travel Packages
--           Hotel Booking
--           Air Ticket Booking
-- =============================================================================
-- Design decisions:
--   * All PKs use CHAR(36) UUID
--   * RBAC via roles / permissions / role_permissions / user_roles tables
--     (no ENUM role column — supports multi-role users, granular permissions)
--   * surge_pricing table omitted — surge_multiplier on rides records the
--     applied value at booking time; dynamic surge logic lives in app layer
--   * ride_riders stores participation + fare split only; route coords live on rides
--   * SET FOREIGN_KEY_CHECKS = 0 used so any order is safe; re-enabled at end
-- =============================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- =============================================================================
-- SECTION 1 — GEOGRAPHY
-- =============================================================================

CREATE TABLE countries (
    id           CHAR(36) PRIMARY KEY,
    name         VARCHAR(100) NOT NULL,
    iso_code     VARCHAR(5),
    currency     VARCHAR(10),
    phone_code   VARCHAR(10),
    is_active    BOOLEAN DEFAULT TRUE,
    created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at   TIMESTAMP NULL
);

CREATE TABLE states (
    id           CHAR(36) PRIMARY KEY,
    country_id   CHAR(36) NOT NULL,
    name         VARCHAR(100) NOT NULL,
    created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at   TIMESTAMP NULL,
    FOREIGN KEY (country_id) REFERENCES countries(id)
);

CREATE TABLE cities (
    id           CHAR(36) PRIMARY KEY,
    state_id     CHAR(36),
    name         VARCHAR(100) NOT NULL,
    latitude     DECIMAL(10,7) DEFAULT NULL,
    longitude    DECIMAL(10,7) DEFAULT NULL,
    is_active    BOOLEAN DEFAULT TRUE,
    created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at   TIMESTAMP NULL,
    FOREIGN KEY (state_id) REFERENCES states(id)
);

CREATE TABLE airports (
    id           CHAR(36) PRIMARY KEY,
    city_id      CHAR(36) NOT NULL,
    name         VARCHAR(120) NOT NULL,
    iata_code    VARCHAR(3) UNIQUE,
    icao_code    VARCHAR(4),
    latitude     DECIMAL(10,7),
    longitude    DECIMAL(10,7),
    is_active    BOOLEAN DEFAULT TRUE,
    created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (city_id) REFERENCES cities(id)
);

-- VAT / tax rates per country and service type.
-- Covers EU standard rates (e.g. DE 19 %, FR 20 %, IT 22 %) and reduced rates.
-- App layer selects the matching row at booking time and snapshots rate on the record.
CREATE TABLE tax_rates (
    id           CHAR(36) PRIMARY KEY,
    country_id   CHAR(36) NOT NULL,
    service_type ENUM(
                     'ride','vehicle_rental','hotel_booking',
                     'tour_booking','flight_booking','guide_booking','membership'
                 ) NOT NULL,
    tax_name     VARCHAR(60)  NOT NULL DEFAULT 'VAT',  -- VAT | TVA | MwSt | IVA …
    rate         DECIMAL(5,2) NOT NULL DEFAULT 0.00,   -- e.g. 20.00 = 20 %
    is_reduced   BOOLEAN DEFAULT FALSE,                -- TRUE = EU reduced-rate category
    is_active    BOOLEAN DEFAULT TRUE,
    valid_from   DATE DEFAULT NULL,                    -- NULL = always valid
    valid_to     DATE DEFAULT NULL,
    created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_country_service_rate (country_id, service_type, is_reduced),
    FOREIGN KEY (country_id) REFERENCES countries(id)
);

-- =============================================================================
-- SECTION 2 — RBAC (roles / permissions / role_permissions / user_roles)
-- =============================================================================

CREATE TABLE roles (
    id           CHAR(36) PRIMARY KEY,
    name         VARCHAR(60) NOT NULL UNIQUE,
    -- seeded values: customer | driver | guide | vendor | hotel_owner | tour_operator | admin | super_admin
    description  VARCHAR(255) DEFAULT NULL,
    is_system    BOOLEAN DEFAULT FALSE,   -- TRUE = cannot be deleted via UI
    created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE permissions (
    id           CHAR(36) PRIMARY KEY,
    name         VARCHAR(100) NOT NULL UNIQUE,
    -- naming convention: <module>.<action>  e.g. rides.accept, hotels.manage, payments.refund
    module       VARCHAR(60) NOT NULL,
    -- modules: rides | rentals | hotels | tours | flights | guides | users | payments | reports | settings
    description  VARCHAR(255) DEFAULT NULL,
    created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE role_permissions (
    id             CHAR(36) PRIMARY KEY,
    role_id        CHAR(36) NOT NULL,
    permission_id  CHAR(36) NOT NULL,
    created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_role_permission (role_id, permission_id),
    FOREIGN KEY (role_id)       REFERENCES roles(id)       ON DELETE CASCADE,
    FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE
);

-- =============================================================================
-- SECTION 3 — USERS
-- =============================================================================

CREATE TABLE users (
    id                  CHAR(36) PRIMARY KEY,
    role_id             CHAR(36),               -- primary / default role; extra roles in user_roles
    first_name          VARCHAR(100),
    last_name           VARCHAR(100),
    email               VARCHAR(150) UNIQUE,
    phone               VARCHAR(30) UNIQUE DEFAULT NULL,
    password            VARCHAR(255),
    avatar              VARCHAR(500) DEFAULT NULL,
    referral_code       VARCHAR(20) UNIQUE DEFAULT NULL,
    referred_by         CHAR(36) DEFAULT NULL,
    status              ENUM('pending','approved','suspended') DEFAULT 'pending',
    email_verified_at   TIMESTAMP NULL,
    phone_verified_at   TIMESTAMP NULL,
    last_login_at       TIMESTAMP NULL,
    created_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at          TIMESTAMP NULL,
    FOREIGN KEY (role_id)    REFERENCES roles(id) ON DELETE SET NULL,
    FOREIGN KEY (referred_by) REFERENCES users(id) ON DELETE SET NULL
);

-- allows a user to hold multiple roles (e.g. a driver who is also a guide)
CREATE TABLE user_roles (
    id           CHAR(36) PRIMARY KEY,
    user_id      CHAR(36) NOT NULL,
    role_id      CHAR(36) NOT NULL,
    assigned_by  CHAR(36) DEFAULT NULL,   -- admin who granted the extra role
    created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_user_role (user_id, role_id),
    FOREIGN KEY (user_id)     REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (role_id)     REFERENCES roles(id) ON DELETE CASCADE,
    FOREIGN KEY (assigned_by) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE user_billing_addresses (
    id            CHAR(36) PRIMARY KEY,
    user_id       CHAR(36),
    label         VARCHAR(100),          -- Home, Work, etc.
    full_name     VARCHAR(150),
    company_name  VARCHAR(150),
    vat_number    VARCHAR(50) DEFAULT NULL,    -- EU VAT number for B2B reverse-charge invoicing
    address_line1 VARCHAR(200),
    address_line2 VARCHAR(200),
    city_id       CHAR(36),
    state_id      CHAR(36),
    postal_code   VARCHAR(30),
    country_id    CHAR(36),
    phone         VARCHAR(30),
    is_default    BOOLEAN DEFAULT FALSE,
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at    TIMESTAMP NULL,
    FOREIGN KEY (user_id)    REFERENCES users(id),
    FOREIGN KEY (country_id) REFERENCES countries(id),
    FOREIGN KEY (state_id)   REFERENCES states(id),
    FOREIGN KEY (city_id)    REFERENCES cities(id)
);

CREATE TABLE user_documents (
    id                  CHAR(36) PRIMARY KEY,
    user_id             CHAR(36),
    document_type       ENUM('national_id','passport','driving_license','other'),
    document_number     VARCHAR(60),
    front_image         VARCHAR(500),
    back_image          VARCHAR(500),
    expiry_date         DATE,
    verification_status ENUM('pending','approved','rejected') DEFAULT 'pending',
    verified_by         CHAR(36),
    rejection_note      TEXT DEFAULT NULL,
    created_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id)    REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (verified_by) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE refresh_tokens (
    id           CHAR(36) PRIMARY KEY,
    user_id      CHAR(36) NOT NULL,
    token_hash   VARCHAR(255) NOT NULL UNIQUE,
    device_name  VARCHAR(200) DEFAULT NULL,
    device_id    VARCHAR(200) DEFAULT NULL,
    ip_address   VARCHAR(45)  DEFAULT NULL,
    user_agent   TEXT         DEFAULT NULL,
    expires_at   TIMESTAMP NOT NULL,
    revoked_at   TIMESTAMP NULL,
    created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE otp_verifications (
    id           CHAR(36) PRIMARY KEY,
    identifier   VARCHAR(180) NOT NULL,   -- email or phone
    type         ENUM('email','phone') NOT NULL,
    otp_hash     VARCHAR(255) NOT NULL,
    purpose      ENUM('registration','login','password_reset','phone_verify','email_verify') NOT NULL,
    attempts     TINYINT UNSIGNED NOT NULL DEFAULT 0,
    expires_at   TIMESTAMP NOT NULL,
    used_at      TIMESTAMP NULL,
    created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- =============================================================================
-- SECTION 4 — VENDORS
-- =============================================================================

CREATE TABLE vendors (
    id             CHAR(36) PRIMARY KEY,
    user_id        CHAR(36),
    company_name   VARCHAR(200),
    phone          VARCHAR(30),
    street_address VARCHAR(200),
    zip_code       VARCHAR(30),
    vat_number     VARCHAR(50) DEFAULT NULL,   -- EU VAT registration number
    tax_id         VARCHAR(50) DEFAULT NULL,   -- local tax / fiscal ID
    country_id     CHAR(36),
    state_id       CHAR(36),
    city_id        CHAR(36),
    status         ENUM('pending','approved','suspended') DEFAULT 'pending',
    created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at     TIMESTAMP NULL,
    FOREIGN KEY (user_id)    REFERENCES users(id),
    FOREIGN KEY (country_id) REFERENCES countries(id),
    FOREIGN KEY (state_id)   REFERENCES states(id),
    FOREIGN KEY (city_id)    REFERENCES cities(id)
);

CREATE TABLE vendor_documents (
    id                  CHAR(36) PRIMARY KEY,
    vendor_id           CHAR(36),
    document_type       ENUM(
                            'passport','national_id','driving_license','residence_permit',
                            'business_license','vat_certificate','tax_certificate','insurance'
                        ),
    document_number     VARCHAR(120),
    issuing_country     CHAR(36),
    document_front      VARCHAR(255),
    document_back       VARCHAR(255),
    expiry_date         DATE,
    verification_status ENUM('pending','approved','rejected') DEFAULT 'pending',
    verified_by         CHAR(36),
    created_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (vendor_id)      REFERENCES vendors(id),
    FOREIGN KEY (issuing_country) REFERENCES countries(id),
    FOREIGN KEY (verified_by)    REFERENCES users(id)
);

CREATE TABLE vendor_payout_accounts (
    id            CHAR(36) PRIMARY KEY,
    vendor_id     CHAR(36),
    bank_name     VARCHAR(150),
    account_name  VARCHAR(150),
    iban          VARCHAR(100),
    bic           VARCHAR(50),
    currency      VARCHAR(10) DEFAULT 'EUR',
    is_default    BOOLEAN DEFAULT TRUE,
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (vendor_id) REFERENCES vendors(id)
);

-- =============================================================================
-- SECTION 5 — DRIVERS
-- =============================================================================

CREATE TABLE drivers (
    id              CHAR(36) PRIMARY KEY,
    user_id         CHAR(36),
    license_number  VARCHAR(100),
    license_expiry  DATE,
    rating          DECIMAL(3,2) DEFAULT 0.00,
    total_rides     INT DEFAULT 0,
    is_online       BOOLEAN DEFAULT FALSE,
    status          ENUM('pending','approved','suspended') DEFAULT 'pending',
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at      TIMESTAMP NULL,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE driver_locations (
    id           CHAR(36) PRIMARY KEY,
    driver_id    CHAR(36) UNIQUE NOT NULL,   -- one-to-one with drivers
    latitude     DECIMAL(10,7),
    longitude    DECIMAL(10,7),
    heading      DECIMAL(5,2) DEFAULT NULL,
    is_online    BOOLEAN DEFAULT FALSE,
    updated_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (driver_id) REFERENCES drivers(id)
);

CREATE TABLE driver_documents (
    id                  CHAR(36) PRIMARY KEY,
    driver_id           CHAR(36),
    document_type       ENUM('license_front','license_back','national_id','passport','insurance','police_clearance'),
    document            VARCHAR(255),
    expiry_date         DATE,
    verification_status ENUM('pending','approved','rejected') DEFAULT 'pending',
    verified_by         CHAR(36),
    created_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (driver_id)   REFERENCES drivers(id),
    FOREIGN KEY (verified_by) REFERENCES users(id)
);

-- =============================================================================
-- SECTION 6 — VEHICLES
-- =============================================================================

CREATE TABLE vehicles (
    id            CHAR(36) PRIMARY KEY,
    vendor_id     CHAR(36),
    vehicle_type  ENUM('car','minibus','bus','van','scooter','tuktuk'),
    usage_type    ENUM('ride','rental','both') DEFAULT 'ride',
    brand         VARCHAR(100),
    model         VARCHAR(100),
    year          INT,
    seats         INT,
    transmission  ENUM('manual','automatic'),
    fuel_type     ENUM('petrol','diesel','electric','hybrid'),
    plate_number  VARCHAR(50),
    color         VARCHAR(40),
    has_ac        BOOLEAN DEFAULT FALSE,
    price_type    ENUM('per_day','per_hour') DEFAULT 'per_day',
    base_price    DECIMAL(10,2) DEFAULT 0.00,
    status        ENUM('available','booked','maintenance') DEFAULT 'available',
    is_verified   BOOLEAN DEFAULT FALSE,
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at    TIMESTAMP NULL,
    FOREIGN KEY (vendor_id) REFERENCES vendors(id)
);

CREATE TABLE vehicle_images (
    id           CHAR(36) PRIMARY KEY,
    vehicle_id   CHAR(36),
    image        VARCHAR(255),
    is_primary   BOOLEAN DEFAULT FALSE,
    sort_order   INT DEFAULT 0,
    created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE
);

CREATE TABLE vehicle_documents (
    id                  CHAR(36) PRIMARY KEY,
    vehicle_id          CHAR(36),
    document_type       ENUM('registration','insurance','fitness','tax_token','other'),
    document            VARCHAR(255),
    expiry_date         DATE,
    verification_status ENUM('pending','approved','rejected') DEFAULT 'pending',
    created_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE CASCADE
);

CREATE TABLE vehicle_addons (
    id           CHAR(36) PRIMARY KEY,
    name         VARCHAR(100),
    description  TEXT,
    addon_type   ENUM('gps','child_seat','baby_seat','wifi','extra_driver','insurance','snow_chains'),
    price_type   ENUM('per_day', 'per_hour') DEFAULT 'per_day',
    base_price   DECIMAL(10,2) DEFAULT 0.00,
    currency     VARCHAR(10) DEFAULT 'EUR',
    created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at   TIMESTAMP NULL
);

CREATE TABLE vehicle_addon_map (
    id             CHAR(36) PRIMARY KEY,
    vehicle_id     CHAR(36),
    addon_id       CHAR(36),
    price_override DECIMAL(10,2),
    created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(id),
    FOREIGN KEY (addon_id)   REFERENCES vehicle_addons(id)
);

CREATE TABLE vehicle_drivers (
    id           CHAR(36) PRIMARY KEY,
    vehicle_id   CHAR(36),
    driver_id    CHAR(36),
    is_primary   BOOLEAN DEFAULT FALSE,
    created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    deleted_at   TIMESTAMP NULL,
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(id),
    FOREIGN KEY (driver_id)  REFERENCES drivers(id)
);

-- =============================================================================
-- SECTION 7 — GUIDES
-- =============================================================================

CREATE TABLE guides (
    id                CHAR(36) PRIMARY KEY,
    user_id           CHAR(36),
    languages         JSON,               -- e.g. ["English","Sinhala","Tamil"]
    specializations   JSON DEFAULT NULL,  -- e.g. ["Wildlife","History","City Tour"]
    experience_years  INT,
    bio               TEXT DEFAULT NULL,
    city_id           CHAR(36) DEFAULT NULL,
    rating            DECIMAL(3,2) DEFAULT 0.00,
    total_bookings    INT DEFAULT 0,
    price_per_hour    DECIMAL(10,2) DEFAULT 0.00,
    price_per_day     DECIMAL(10,2) DEFAULT 0.00,
    is_certified      BOOLEAN DEFAULT FALSE,
    certificate_url   VARCHAR(500) DEFAULT NULL,
    status            ENUM('pending','approved','suspended') DEFAULT 'pending',
    created_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at        TIMESTAMP NULL,
    FOREIGN KEY (user_id)  REFERENCES users(id),
    FOREIGN KEY (city_id)  REFERENCES cities(id)
);

-- =============================================================================
-- SECTION 8 — COUPONS
-- (defined before bookings so FK references work)
-- =============================================================================

CREATE TABLE coupons (
    id                    CHAR(36) PRIMARY KEY,
    code                  VARCHAR(50) UNIQUE,
    description           VARCHAR(255) DEFAULT NULL,
    discount_type         ENUM('percentage','fixed'),
    discount_value        DECIMAL(10,2) DEFAULT 0.00,
    min_order_amount      DECIMAL(10,2) DEFAULT 0.00,
    max_discount_amount   DECIMAL(10,2) DEFAULT NULL,
    applicable_services   JSON DEFAULT NULL,  -- ["ride","rental","hotel","tour","flight","guide"]
    expiry_date           DATE,
    usage_limit           INT DEFAULT NULL,   -- NULL = unlimited
    used_count            INT DEFAULT 0,
    usage_limit_per_user  INT DEFAULT 1,
    is_active             BOOLEAN DEFAULT TRUE,
    created_by            CHAR(36) DEFAULT NULL,
    created_at            TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at            TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at            TIMESTAMP NULL,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE coupon_usages (
    id              CHAR(36) PRIMARY KEY,
    coupon_id       CHAR(36),
    user_id         CHAR(36),
    order_type      VARCHAR(50), -- ride | vehicle_rental | hotel_booking | tour_booking | flight_booking | guide_booking
    order_id        CHAR(36),
    discount_amount DECIMAL(10,2) DEFAULT 0.00,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (coupon_id) REFERENCES coupons(id),
    FOREIGN KEY (user_id)   REFERENCES users(id)
);

-- =============================================================================
-- SECTION 9 — RENT MODULE
-- =============================================================================

CREATE TABLE vehicle_rentals (
    id                      CHAR(36) PRIMARY KEY,
    booking_number          VARCHAR(30) UNIQUE,
    user_id                 CHAR(36),
    vehicle_id              CHAR(36),
    driver_id               CHAR(36) DEFAULT NULL,   -- optional: customer wants a driver
    pickup_city_id          CHAR(36),
    dropoff_city_id         CHAR(36),
    pickup_address          VARCHAR(300),
    dropoff_address         VARCHAR(300),
    start_date              DATETIME,
    end_date                DATETIME,
    actual_return_date      DATETIME DEFAULT NULL,
    total_days              INT DEFAULT 1,
    base_price              DECIMAL(10,2) DEFAULT 0.00,
    addon_price             DECIMAL(10,2) DEFAULT 0.00,
    coupon_id               CHAR(36) DEFAULT NULL,
    discount_amount         DECIMAL(10,2) DEFAULT 0.00,
    manual_discount_type    ENUM('percentage','fixed') DEFAULT NULL,        -- direct discount without coupon
    manual_discount_value   DECIMAL(10,2) DEFAULT 0.00,                    -- value for manual discount
    membership_discount_amount DECIMAL(10,2) DEFAULT 0.00,                 -- applied from active membership benefit
    total_price             DECIMAL(10,2) DEFAULT 0.00,
    currency                VARCHAR(10) DEFAULT 'EUR',
    payment_status          ENUM('pending','paid','failed','refunded') DEFAULT 'pending',
    status                  ENUM('pending','confirmed','active','completed','cancelled') DEFAULT 'pending',
    security_deposit        DECIMAL(10,2) DEFAULT 0.00,
    security_deposit_status ENUM('not_required','pending','held','released','deducted') DEFAULT 'not_required',
    tax_rate                DECIMAL(5,2)  DEFAULT 0.00,                    -- VAT rate applied (snapshot)
    tax_amount              DECIMAL(10,2) DEFAULT 0.00,                    -- VAT amount charged
    special_requests        TEXT DEFAULT NULL,
    cancellation_reason     TEXT DEFAULT NULL,
    cancelled_at            TIMESTAMP NULL,
    created_at              TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at              TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at              TIMESTAMP NULL,
    FOREIGN KEY (user_id)          REFERENCES users(id),
    FOREIGN KEY (vehicle_id)       REFERENCES vehicles(id),
    FOREIGN KEY (driver_id)        REFERENCES drivers(id),
    FOREIGN KEY (pickup_city_id)   REFERENCES cities(id),
    FOREIGN KEY (dropoff_city_id)  REFERENCES cities(id),
    FOREIGN KEY (coupon_id)        REFERENCES coupons(id)
);

CREATE TABLE rental_addon_bookings (
    id          CHAR(36) PRIMARY KEY,
    rental_id   CHAR(36),
    addon_id    CHAR(36),
    addon_name  VARCHAR(100),       -- snapshot at time of booking
    price       DECIMAL(10,2) DEFAULT 0.00,
    quantity    TINYINT DEFAULT 1,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (rental_id) REFERENCES vehicle_rentals(id) ON DELETE CASCADE,
    FOREIGN KEY (addon_id)  REFERENCES vehicle_addons(id)
);

CREATE TABLE rental_extensions (
    id              CHAR(36) PRIMARY KEY,
    rental_id       CHAR(36),
    additional_days INT NOT NULL,
    extra_price     DECIMAL(10,2) NOT NULL,
    payment_status  ENUM('pending','paid','failed') DEFAULT 'pending',
    requested_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    approved_at     TIMESTAMP NULL,
    FOREIGN KEY (rental_id) REFERENCES vehicle_rentals(id) ON DELETE CASCADE
);

-- =============================================================================
-- SECTION 10 — RIDE MODULE
-- Note: surge_pricing table is intentionally omitted.
--       surge_multiplier on rides records the applied value at booking time.
--       Dynamic surge rule logic (time-of-day, city demand, etc.) lives in the
--       application/service layer or a caching layer — not the DB.
-- =============================================================================

CREATE TABLE ride_pricing (
    id               CHAR(36) PRIMARY KEY,
    vehicle_type     ENUM('car','tuktuk','scooter','van','minibus'),
    city_id          CHAR(36) DEFAULT NULL,    -- NULL = global default; city row overrides global
    base_fare        DECIMAL(10,2) DEFAULT 0.00,
    price_per_km     DECIMAL(10,2) DEFAULT 0.00,
    price_per_minute DECIMAL(10,2) DEFAULT 0.00,
    minimum_fare     DECIMAL(10,2) DEFAULT 0.00,
    created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (city_id) REFERENCES cities(id)
);

CREATE TABLE rides (
    id               CHAR(36) PRIMARY KEY,
    booking_number   VARCHAR(30) UNIQUE,
    driver_id        CHAR(36),
    vehicle_id       CHAR(36),
    pickup_lat       DECIMAL(10,7),
    pickup_lng       DECIMAL(10,7),
    pickup_address   VARCHAR(300),
    drop_lat         DECIMAL(10,7),
    drop_lng         DECIMAL(10,7),
    drop_address     VARCHAR(300),
    scheduled_at     DATETIME DEFAULT NULL,          -- NULL = on-demand
    distance_km      DECIMAL(10,2) DEFAULT 0.00,
    duration_minutes INT DEFAULT 0,
    surge_multiplier DECIMAL(4,2) DEFAULT 1.00,      -- snapshot; applied at fare calculation
    total_fare       DECIMAL(10,2) DEFAULT 0.00,
    ride_type        ENUM('private','shared','tuktuk','airport_transfer'),
    guide_id         CHAR(36) DEFAULT NULL,           -- non-null for ride_and_guide
    coupon_id        CHAR(36) DEFAULT NULL,
    discount_amount  DECIMAL(10,2) DEFAULT 0.00,
    manual_discount_type      ENUM('percentage','fixed') DEFAULT NULL,     -- direct discount without coupon
    manual_discount_value     DECIMAL(10,2) DEFAULT 0.00,                  -- value for manual discount
    membership_discount_amount DECIMAL(10,2) DEFAULT 0.00,                 -- applied from active membership benefit
    tax_rate                   DECIMAL(5,2)  DEFAULT 0.00,                 -- VAT rate applied (snapshot)
    tax_amount                 DECIMAL(10,2) DEFAULT 0.00,                 -- VAT amount charged
    payment_status   ENUM('pending','paid','failed','refunded') DEFAULT 'pending',
    status           ENUM('requested','accepted','started','completed','cancelled') DEFAULT 'requested',
    cancellation_reason TEXT DEFAULT NULL,
    created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at       TIMESTAMP NULL,
    FOREIGN KEY (driver_id)  REFERENCES drivers(id),
    FOREIGN KEY (vehicle_id) REFERENCES vehicles(id),
    FOREIGN KEY (guide_id)   REFERENCES guides(id),
    FOREIGN KEY (coupon_id)  REFERENCES coupons(id)
);

-- Shared-ride passengers.
-- ride_riders stores participation + fare split ONLY.
-- Route co-ordinates (pickup/drop lat/lng/address) belong to the rides table
-- since the driver follows one route shared by all passengers.
CREATE TABLE ride_riders (
    id           CHAR(36) PRIMARY KEY,
    ride_id      CHAR(36),
    rider_id     CHAR(36),
    fare         DECIMAL(10,2) DEFAULT 0.00,
    boarded_at   TIMESTAMP NULL,
    alighted_at  TIMESTAMP NULL,
    pickup_lat       DECIMAL(10,7),
    pickup_lng       DECIMAL(10,7),
    pickup_address   VARCHAR(300),
    drop_lat         DECIMAL(10,7),
    drop_lng         DECIMAL(10,7),
    drop_address     VARCHAR(300),
    scheduled_at     DATETIME DEFAULT NULL,          -- NULL = on-demand
    distance_km      DECIMAL(10,2) DEFAULT 0.00,
    duration_minutes INT DEFAULT 0,
    surge_multiplier DECIMAL(4,2) DEFAULT 1.00,      -- snapshot; applied at fare calculation
    status       ENUM('requested','accepted','boarded','completed','cancelled') DEFAULT 'requested',
    created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (ride_id)  REFERENCES rides(id) ON DELETE CASCADE,
    FOREIGN KEY (rider_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Airport-transfer extra metadata
CREATE TABLE airport_transfers (
    id                   CHAR(36) PRIMARY KEY,
    ride_id              CHAR(36) UNIQUE,
    transfer_type        ENUM('pickup','dropoff'),
    flight_number        VARCHAR(20),
    airline_code         VARCHAR(10) DEFAULT NULL,
    airport_id           CHAR(36),
    terminal             VARCHAR(20) DEFAULT NULL,
    flight_time          DATETIME,
    meet_and_greet       BOOLEAN DEFAULT FALSE,
    name_board_required  BOOLEAN DEFAULT FALSE,
    extra_luggage        BOOLEAN DEFAULT FALSE,
    special_instructions TEXT DEFAULT NULL,
    created_at           TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (ride_id)    REFERENCES rides(id) ON DELETE CASCADE,
    FOREIGN KEY (airport_id) REFERENCES airports(id)
);

-- =============================================================================
-- SECTION 11 — HOTELS
-- =============================================================================

CREATE TABLE hotels (
    id             CHAR(36) PRIMARY KEY,
    vendor_id      CHAR(36),
    name           VARCHAR(255),
    description    TEXT,
    property_type  ENUM('hotel','hostel','resort','apartment','guesthouse','villa'),
    phone          VARCHAR(30),
    email          VARCHAR(150),
    website        VARCHAR(255),
    address_line1  VARCHAR(200),
    address_line2  VARCHAR(200),
    postal_code    VARCHAR(30),
    checkin_time   TIME DEFAULT '14:00:00',
    checkout_time  TIME DEFAULT '11:00:00',
    country_id     CHAR(36),
    state_id       CHAR(36),
    city_id        CHAR(36),
    latitude       DECIMAL(10,7),
    longitude      DECIMAL(10,7),
    vat_number     VARCHAR(50),
    tax_id         VARCHAR(50),
    star_rating    TINYINT DEFAULT 3,
    rating         DECIMAL(3,2) DEFAULT 0.00,
    total_reviews  INT DEFAULT 0,
    status         ENUM('pending','approved','suspended') DEFAULT 'pending',
    is_featured    BOOLEAN DEFAULT FALSE,
    created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at     TIMESTAMP NULL,
    FOREIGN KEY (vendor_id)  REFERENCES vendors(id),
    FOREIGN KEY (country_id) REFERENCES countries(id),
    FOREIGN KEY (state_id)   REFERENCES states(id),
    FOREIGN KEY (city_id)    REFERENCES cities(id)
);

CREATE TABLE hotel_images (
    id         CHAR(36) PRIMARY KEY,
    hotel_id   CHAR(36),
    image_url  TEXT,
    is_primary BOOLEAN DEFAULT FALSE,
    sort_order INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (hotel_id) REFERENCES hotels(id) ON DELETE CASCADE
);

CREATE TABLE hotel_documents (
    id                  CHAR(36) PRIMARY KEY,
    hotel_id            CHAR(36),
    document_type       ENUM('business_license','tax_certificate','vat_certificate',
                             'fire_safety_certificate','insurance','ownership_proof','operator_id'),
    document_number     VARCHAR(100),
    document_url        TEXT,
    verification_status ENUM('pending','approved','rejected') DEFAULT 'pending',
    uploaded_at         TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (hotel_id) REFERENCES hotels(id)
);

CREATE TABLE hotel_payout_accounts (
    id           CHAR(36) PRIMARY KEY,
    hotel_id     CHAR(36),
    bank_name    VARCHAR(150),
    account_name VARCHAR(150),
    iban         VARCHAR(100),
    bic          VARCHAR(50),
    currency     VARCHAR(10) DEFAULT 'EUR',
    is_default   BOOLEAN DEFAULT TRUE,
    created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (hotel_id) REFERENCES hotels(id)
);

CREATE TABLE hotel_amenities (
    id         CHAR(36) PRIMARY KEY,
    name       VARCHAR(150),
    icon       VARCHAR(255),
    category   VARCHAR(60) DEFAULT NULL,  -- 'room' | 'property' | 'service'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL
);

CREATE TABLE hotel_amenity_map (
    id         CHAR(36) PRIMARY KEY,
    hotel_id   CHAR(36),
    amenity_id CHAR(36),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_hotel_amenity (hotel_id, amenity_id),
    FOREIGN KEY (hotel_id)   REFERENCES hotels(id)          ON DELETE CASCADE,
    FOREIGN KEY (amenity_id) REFERENCES hotel_amenities(id)
);

CREATE TABLE hotel_room_types (
    id              CHAR(36) PRIMARY KEY,
    hotel_id        CHAR(36),
    name            VARCHAR(100),
    description     TEXT,
    bed_type        ENUM('single','double','twin','queen','king','bunk','sofa_bed') DEFAULT 'double',
    bed_count       TINYINT DEFAULT 1,
    max_occupancy   INT,
    size_sqm        DECIMAL(6,2) DEFAULT NULL,
    view_type       VARCHAR(60) DEFAULT NULL,   -- sea | garden | city | pool
    is_smoking      BOOLEAN DEFAULT FALSE,
    is_accessible   BOOLEAN DEFAULT FALSE,
    price_per_night DECIMAL(10,2) DEFAULT 0.00,
    total_rooms     INT DEFAULT 1,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at      TIMESTAMP NULL,
    FOREIGN KEY (hotel_id) REFERENCES hotels(id) ON DELETE CASCADE
);

CREATE TABLE room_type_amenities (
    id            CHAR(36) PRIMARY KEY,
    room_type_id  CHAR(36),
    amenity_id    CHAR(36),
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY uq_room_amenity (room_type_id, amenity_id),
    FOREIGN KEY (room_type_id) REFERENCES hotel_room_types(id) ON DELETE CASCADE,
    FOREIGN KEY (amenity_id)   REFERENCES hotel_amenities(id)
);

CREATE TABLE room_type_images (
    id            CHAR(36) PRIMARY KEY,
    room_type_id  CHAR(36),
    image_url     TEXT,
    is_primary    BOOLEAN DEFAULT FALSE,
    sort_order    INT DEFAULT 0,
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (room_type_id) REFERENCES hotel_room_types(id) ON DELETE CASCADE
);

CREATE TABLE hotel_rooms (
    id            CHAR(36) PRIMARY KEY,
    hotel_id      CHAR(36),
    room_type_id  CHAR(36),
    room_number   VARCHAR(20),
    floor         TINYINT DEFAULT NULL,
    status        ENUM('available','occupied','maintenance','blocked') DEFAULT 'available',
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_hotel_room (hotel_id, room_number),
    FOREIGN KEY (hotel_id)      REFERENCES hotels(id)           ON DELETE CASCADE,
    FOREIGN KEY (room_type_id)  REFERENCES hotel_room_types(id)
);

CREATE TABLE room_availability (
    id              CHAR(36) PRIMARY KEY,
    hotel_id        CHAR(36),
    room_type_id    CHAR(36),
    date            DATE,
    available_rooms INT,
    price_override  DECIMAL(10,2) DEFAULT NULL,
    is_closed       BOOLEAN DEFAULT FALSE,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_room_date (hotel_id, room_type_id, date),
    FOREIGN KEY (hotel_id)     REFERENCES hotels(id)           ON DELETE CASCADE,
    FOREIGN KEY (room_type_id) REFERENCES hotel_room_types(id) ON DELETE CASCADE
);

CREATE TABLE hotel_bookings (
    id              CHAR(36) PRIMARY KEY,
    booking_number  VARCHAR(30) UNIQUE,
    user_id         CHAR(36),
    hotel_id        CHAR(36),
    room_type_id    CHAR(36),
    room_id         CHAR(36) DEFAULT NULL,   -- assigned physical room (can be null until check-in)
    checkin         DATE,
    checkout        DATE,
    total_nights    TINYINT,
    adults          INT DEFAULT 1,
    children        INT DEFAULT 0,
    infants         INT DEFAULT 0,
    pets            INT DEFAULT 0,
    price_per_night DECIMAL(10,2) DEFAULT 0.00,
    subtotal        DECIMAL(10,2) DEFAULT 0.00,
    tax_rate        DECIMAL(5,2)  DEFAULT 0.00,   -- VAT rate applied (snapshot)
    tax             DECIMAL(10,2) DEFAULT 0.00,   -- VAT amount
    coupon_id       CHAR(36) DEFAULT NULL,
    discount        DECIMAL(10,2) DEFAULT 0.00,
    manual_discount_type      ENUM('percentage','fixed') DEFAULT NULL,     -- direct discount without coupon
    manual_discount_value     DECIMAL(10,2) DEFAULT 0.00,                  -- value for manual discount
    membership_discount_amount DECIMAL(10,2) DEFAULT 0.00,                 -- applied from active membership benefit
    total_price     DECIMAL(10,2) DEFAULT 0.00,
    currency        VARCHAR(10) DEFAULT 'EUR',
    special_requests TEXT DEFAULT NULL,
    booking_status  ENUM('pending','confirmed','checked_in','checked_out','cancelled','no_show') DEFAULT 'pending',
    payment_status  ENUM('pending','paid','failed','refunded') DEFAULT 'pending',
    cancellation_reason TEXT DEFAULT NULL,
    cancelled_at    TIMESTAMP NULL,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at      TIMESTAMP NULL,
    FOREIGN KEY (user_id)      REFERENCES users(id),
    FOREIGN KEY (hotel_id)     REFERENCES hotels(id),
    FOREIGN KEY (room_type_id) REFERENCES hotel_room_types(id),
    FOREIGN KEY (room_id)      REFERENCES hotel_rooms(id) ON DELETE SET NULL,
    FOREIGN KEY (coupon_id)    REFERENCES coupons(id)
);

-- =============================================================================
-- SECTION 12 — TOUR PACKAGES
-- =============================================================================

CREATE TABLE tour_operators (
    id             CHAR(36) PRIMARY KEY,
    user_id        CHAR(36),
    company_name   VARCHAR(200),
    license_number VARCHAR(80) DEFAULT NULL,
    license_url    VARCHAR(500) DEFAULT NULL,
    vat_number     VARCHAR(50) DEFAULT NULL,   -- EU VAT registration number
    tax_id         VARCHAR(50) DEFAULT NULL,   -- local tax / fiscal ID
    description    TEXT DEFAULT NULL,
    city_id        CHAR(36) DEFAULT NULL,
    phone          VARCHAR(30),
    email          VARCHAR(150),
    website        VARCHAR(300) DEFAULT NULL,
    logo           VARCHAR(500) DEFAULT NULL,
    rating         DECIMAL(3,2) DEFAULT 0.00,
    total_reviews  INT DEFAULT 0,
    is_verified    BOOLEAN DEFAULT FALSE,
    status         ENUM('pending','approved','suspended') DEFAULT 'pending',
    created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at     TIMESTAMP NULL,
    FOREIGN KEY (user_id)  REFERENCES users(id),
    FOREIGN KEY (city_id)  REFERENCES cities(id)
);

CREATE TABLE tour_packages (
    id                   CHAR(36) PRIMARY KEY,
    operator_id          CHAR(36),
    title                VARCHAR(255),
    description          TEXT,
    highlights           TEXT DEFAULT NULL,
    destination          VARCHAR(200),
    city_id              CHAR(36),
    duration_days        INT,
    duration_nights      INT DEFAULT 0,
    max_group_size       INT DEFAULT NULL,
    min_group_size       INT DEFAULT 1,
    package_type         ENUM('private','group','custom') DEFAULT 'group',
    price_per_person     DECIMAL(10,2) DEFAULT 0.00,
    child_price          DECIMAL(10,2) DEFAULT 0.00,
    infant_price         DECIMAL(10,2) DEFAULT 0.00,
    difficulty_level     ENUM('easy','moderate','challenging','extreme') DEFAULT 'easy',
    includes_transport   BOOLEAN DEFAULT FALSE,
    includes_hotel       BOOLEAN DEFAULT FALSE,
    includes_meals       BOOLEAN DEFAULT FALSE,
    includes_guide       BOOLEAN DEFAULT FALSE,
    includes_insurance   BOOLEAN DEFAULT FALSE,
    cancellation_policy  ENUM('flexible','moderate','strict','non_refundable') DEFAULT 'moderate',
    cancellation_hours   INT DEFAULT 48,
    terms_conditions     TEXT DEFAULT NULL,
    status               ENUM('active','inactive','draft') DEFAULT 'active',
    is_featured          BOOLEAN DEFAULT FALSE,
    rating               DECIMAL(3,2) DEFAULT 0.00,
    total_reviews        INT DEFAULT 0,
    created_at           TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at           TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at           TIMESTAMP NULL,
    FOREIGN KEY (operator_id) REFERENCES tour_operators(id),
    FOREIGN KEY (city_id)     REFERENCES cities(id)
);

CREATE TABLE tour_package_images (
    id           CHAR(36) PRIMARY KEY,
    package_id   CHAR(36),
    image_url    TEXT,
    is_primary   BOOLEAN DEFAULT FALSE,
    sort_order   INT DEFAULT 0,
    created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (package_id) REFERENCES tour_packages(id) ON DELETE CASCADE
);

CREATE TABLE tour_package_itineraries (
    id            CHAR(36) PRIMARY KEY,
    package_id    CHAR(36),
    day_number    TINYINT NOT NULL,
    title         VARCHAR(200),
    description   TEXT,
    activities    JSON DEFAULT NULL,
    meals_included JSON DEFAULT NULL,  -- {"breakfast":true,"lunch":false,"dinner":true}
    accommodation VARCHAR(200) DEFAULT NULL,
    sort_order    TINYINT DEFAULT 0,
    UNIQUE KEY uq_package_day (package_id, day_number),
    FOREIGN KEY (package_id) REFERENCES tour_packages(id) ON DELETE CASCADE
);

CREATE TABLE tour_package_inclusions (
    id         CHAR(36) PRIMARY KEY,
    package_id CHAR(36),
    item       VARCHAR(200),
    type       ENUM('inclusion','exclusion') DEFAULT 'inclusion',
    sort_order TINYINT DEFAULT 0,
    FOREIGN KEY (package_id) REFERENCES tour_packages(id) ON DELETE CASCADE
);

CREATE TABLE tour_addons (
    id          CHAR(36) PRIMARY KEY,
    name        VARCHAR(150),
    description TEXT,
    price       DECIMAL(10,2) DEFAULT 0.00,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at  TIMESTAMP NULL
);

CREATE TABLE tour_package_addons (
    id              CHAR(36) PRIMARY KEY,
    package_id      CHAR(36),
    addon_id        CHAR(36),
    price_override  DECIMAL(10,2) DEFAULT NULL,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (package_id) REFERENCES tour_packages(id),
    FOREIGN KEY (addon_id)   REFERENCES tour_addons(id)
);

CREATE TABLE tour_package_availability (
    id              CHAR(36) PRIMARY KEY,
    package_id      CHAR(36),
    available_date  DATE,
    total_slots     TINYINT,
    booked_slots    TINYINT DEFAULT 0,
    price_override  DECIMAL(10,2) DEFAULT NULL,
    is_available    BOOLEAN DEFAULT TRUE,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_package_date (package_id, available_date),
    FOREIGN KEY (package_id) REFERENCES tour_packages(id) ON DELETE CASCADE
);

CREATE TABLE tour_bookings (
    id               CHAR(36) PRIMARY KEY,
    booking_number   VARCHAR(30) UNIQUE,
    user_id          CHAR(36),
    package_id       CHAR(36),
    operator_id      CHAR(36),
    travel_date      DATE NOT NULL,
    adults           INT DEFAULT 1,
    children         INT DEFAULT 0,
    infants          INT DEFAULT 0,
    adult_price      DECIMAL(10,2) DEFAULT 0.00,
    child_price      DECIMAL(10,2) DEFAULT 0.00,
    addon_price      DECIMAL(10,2) DEFAULT 0.00,
    coupon_id        CHAR(36) DEFAULT NULL,
    discount_amount  DECIMAL(10,2) DEFAULT 0.00,
    manual_discount_type      ENUM('percentage','fixed') DEFAULT NULL,     -- direct discount without coupon
    manual_discount_value     DECIMAL(10,2) DEFAULT 0.00,                  -- value for manual discount
    membership_discount_amount DECIMAL(10,2) DEFAULT 0.00,                 -- applied from active membership benefit
    tax_rate         DECIMAL(5,2)  DEFAULT 0.00,                           -- VAT rate applied (snapshot)
    tax_amount       DECIMAL(10,2) DEFAULT 0.00,                           -- VAT amount charged
    total_price      DECIMAL(10,2) DEFAULT 0.00,
    currency         VARCHAR(10) DEFAULT 'EUR',
    payment_status   ENUM('pending','paid','failed','refunded') DEFAULT 'pending',
    status           ENUM('pending','confirmed','in_progress','completed','cancelled') DEFAULT 'pending',
    special_requests TEXT DEFAULT NULL,
    cancellation_reason TEXT DEFAULT NULL,
    cancelled_at     TIMESTAMP NULL,
    created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at       TIMESTAMP NULL,
    FOREIGN KEY (user_id)     REFERENCES users(id),
    FOREIGN KEY (package_id)  REFERENCES tour_packages(id),
    FOREIGN KEY (operator_id) REFERENCES tour_operators(id),
    FOREIGN KEY (coupon_id)   REFERENCES coupons(id)
);

CREATE TABLE tour_booking_participants (
    id              CHAR(36) PRIMARY KEY,
    booking_id      CHAR(36),
    full_name       VARCHAR(120),
    date_of_birth   DATE DEFAULT NULL,
    passport_number VARCHAR(50) DEFAULT NULL,
    nationality     VARCHAR(80) DEFAULT NULL,
    passenger_type  ENUM('adult','child','infant') DEFAULT 'adult',
    is_primary      BOOLEAN DEFAULT FALSE,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (booking_id) REFERENCES tour_bookings(id) ON DELETE CASCADE
);

-- =============================================================================
-- SECTION 13 — GUIDE BOOKINGS (standalone; separate from ride_and_guide)
-- =============================================================================

CREATE TABLE guide_bookings (
    id               CHAR(36) PRIMARY KEY,
    booking_number   VARCHAR(30) UNIQUE,
    guide_id         CHAR(36),
    user_id          CHAR(36),
    city_id          CHAR(36),
    start_time       DATETIME,
    end_time         DATETIME,
    duration_hours   DECIMAL(5,2) DEFAULT NULL,
    rate_type        ENUM('hourly','daily','fixed') DEFAULT 'hourly',
    total_price      DECIMAL(10,2) DEFAULT 0.00,
    coupon_id        CHAR(36) DEFAULT NULL,
    discount_amount  DECIMAL(10,2) DEFAULT 0.00,
    manual_discount_type      ENUM('percentage','fixed') DEFAULT NULL,     -- direct discount without coupon
    manual_discount_value     DECIMAL(10,2) DEFAULT 0.00,                  -- value for manual discount
    membership_discount_amount DECIMAL(10,2) DEFAULT 0.00,                 -- applied from active membership benefit
    tax_rate         DECIMAL(5,2)  DEFAULT 0.00,                           -- VAT rate applied (snapshot)
    tax_amount       DECIMAL(10,2) DEFAULT 0.00,                           -- VAT amount charged
    payment_status   ENUM('pending','paid','failed','refunded') DEFAULT 'pending',
    status           ENUM('pending','confirmed','completed','cancelled') DEFAULT 'pending',
    special_requests TEXT DEFAULT NULL,
    cancellation_reason TEXT DEFAULT NULL,
    created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at       TIMESTAMP NULL,
    FOREIGN KEY (guide_id)  REFERENCES guides(id),
    FOREIGN KEY (user_id)   REFERENCES users(id),
    FOREIGN KEY (city_id)   REFERENCES cities(id),
    FOREIGN KEY (coupon_id) REFERENCES coupons(id)
);

-- =============================================================================
-- SECTION 14 — AIRLINES & FLIGHTS
-- =============================================================================

CREATE TABLE airlines (
    id         CHAR(36) PRIMARY KEY,
    name       VARCHAR(150),
    iata_code  VARCHAR(3) UNIQUE,
    icao_code  VARCHAR(4) DEFAULT NULL,
    logo_url   TEXT DEFAULT NULL,
    is_active  BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL
);

CREATE TABLE flights (
    id                    CHAR(36) PRIMARY KEY,
    airline_id            CHAR(36),
    flight_number         VARCHAR(50),
    departure_airport_id  CHAR(36),
    arrival_airport_id    CHAR(36),
    departure_city_id     CHAR(36),
    arrival_city_id       CHAR(36),
    departure_time        DATETIME,
    arrival_time          DATETIME,
    duration_minutes      INT DEFAULT NULL,
    stops_count           INT DEFAULT 0,
    aircraft_type         VARCHAR(60) DEFAULT NULL,
    base_price            DECIMAL(10,2) DEFAULT 0.00,
    status                ENUM('scheduled','delayed','cancelled','departed','arrived') DEFAULT 'scheduled',
    created_at            TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at            TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at            TIMESTAMP NULL,
    FOREIGN KEY (airline_id)           REFERENCES airlines(id),
    FOREIGN KEY (departure_airport_id) REFERENCES airports(id),
    FOREIGN KEY (arrival_airport_id)   REFERENCES airports(id),
    FOREIGN KEY (departure_city_id)    REFERENCES cities(id),
    FOREIGN KEY (arrival_city_id)      REFERENCES cities(id)
);

CREATE TABLE flight_classes (
    id                       CHAR(36) PRIMARY KEY,
    flight_id                CHAR(36),
    class_type               ENUM('economy','premium_economy','business','first'),
    total_seats              INT NOT NULL,
    available_seats          INT NOT NULL,
    price                    DECIMAL(10,2) NOT NULL,
    taxes_fees               DECIMAL(10,2) DEFAULT 0.00,
    baggage_allowance_kg     INT DEFAULT 20,
    carry_on_kg              INT DEFAULT 7,
    meal_included            BOOLEAN DEFAULT FALSE,
    seat_selection_included  BOOLEAN DEFAULT FALSE,
    refundable               BOOLEAN DEFAULT FALSE,
    created_at               TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at               TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_flight_class (flight_id, class_type),
    FOREIGN KEY (flight_id) REFERENCES flights(id) ON DELETE CASCADE
);

CREATE TABLE flight_bookings (
    id               CHAR(36) PRIMARY KEY,
    booking_number   VARCHAR(30) UNIQUE,
    pnr              VARCHAR(10) UNIQUE,       -- Passenger Name Record
    user_id          CHAR(36),
    flight_id        CHAR(36),
    return_flight_id CHAR(36) DEFAULT NULL,    -- for round trip
    adults           INT DEFAULT 1,
    children         INT DEFAULT 0,
    infants          INT DEFAULT 0,
    is_round_trip    BOOLEAN DEFAULT FALSE,
    seat_type        ENUM('economy','premium_economy','business','first') DEFAULT 'economy',
    coupon_id        CHAR(36) DEFAULT NULL,
    discount_amount  DECIMAL(10,2) DEFAULT 0.00,
    manual_discount_type      ENUM('percentage','fixed') DEFAULT NULL,     -- direct discount without coupon
    manual_discount_value     DECIMAL(10,2) DEFAULT 0.00,                  -- value for manual discount
    membership_discount_amount DECIMAL(10,2) DEFAULT 0.00,                 -- applied from active membership benefit
    base_fare        DECIMAL(10,2) DEFAULT 0.00,
    taxes_fees       DECIMAL(10,2) DEFAULT 0.00,
    addon_price      DECIMAL(10,2) DEFAULT 0.00,
    total_price      DECIMAL(10,2) DEFAULT 0.00,
    currency         VARCHAR(10) DEFAULT 'EUR',
    payment_status   ENUM('pending','paid','failed','refunded') DEFAULT 'pending',
    status           ENUM('pending','confirmed','ticketed','cancelled','no_show') DEFAULT 'pending',
    cancellation_reason TEXT DEFAULT NULL,
    cancelled_at     TIMESTAMP NULL,
    created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at       TIMESTAMP NULL,
    FOREIGN KEY (user_id)          REFERENCES users(id),
    FOREIGN KEY (flight_id)        REFERENCES flights(id),
    FOREIGN KEY (return_flight_id) REFERENCES flights(id),
    FOREIGN KEY (coupon_id)        REFERENCES coupons(id)
);

CREATE TABLE flight_passengers (
    id               CHAR(36) PRIMARY KEY,
    booking_id       CHAR(36),
    title            ENUM('Mr','Mrs','Ms','Miss','Dr') DEFAULT 'Mr',
    first_name       VARCHAR(60) NOT NULL,
    last_name        VARCHAR(60) NOT NULL,
    date_of_birth    DATE,
    nationality      VARCHAR(80),
    passport_number  VARCHAR(50),
    passport_expiry  DATE,
    passenger_type   ENUM('adult','child','infant') DEFAULT 'adult',
    seat_number      VARCHAR(6) DEFAULT NULL,
    ticket_number    VARCHAR(30) DEFAULT NULL,
    meal_preference  VARCHAR(30) DEFAULT NULL,
    frequent_flyer   VARCHAR(30) DEFAULT NULL,
    created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (booking_id) REFERENCES flight_bookings(id) ON DELETE CASCADE
);

CREATE TABLE flight_booking_addons (
    id           CHAR(36) PRIMARY KEY,
    booking_id   CHAR(36),
    passenger_id CHAR(36) DEFAULT NULL,
    addon_type   ENUM('extra_baggage','meal','lounge','insurance','priority_boarding','fast_track'),
    description  VARCHAR(200) DEFAULT NULL,
    price        DECIMAL(8,2) NOT NULL,
    quantity     TINYINT DEFAULT 1,
    created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (booking_id)   REFERENCES flight_bookings(id) ON DELETE CASCADE,
    FOREIGN KEY (passenger_id) REFERENCES flight_passengers(id) ON DELETE SET NULL
);

-- =============================================================================
-- SECTION 15 — MEMBERSHIPS
-- =============================================================================

CREATE TABLE memberships (
    id            CHAR(36) PRIMARY KEY,
    name          VARCHAR(100),
    description   TEXT DEFAULT NULL,
    service_type  ENUM('ride','vehicle_rental','hotel_booking','tour_booking','flight_booking','guide_booking'),
    price         DECIMAL(10,2) DEFAULT 0.00,
    duration_days INT,
    features      JSON DEFAULT NULL,
    is_active     BOOLEAN DEFAULT TRUE,
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at    TIMESTAMP NULL
);

CREATE TABLE user_memberships (
    id            CHAR(36) PRIMARY KEY,
    user_id       CHAR(36),
    membership_id CHAR(36),
    start_date    DATE,
    end_date      DATE,
    status        ENUM('active','expired','cancelled') DEFAULT 'active',
    created_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at    TIMESTAMP NULL,
    FOREIGN KEY (user_id)       REFERENCES users(id),
    FOREIGN KEY (membership_id) REFERENCES memberships(id)
);

-- Defines what discount percentage/amount each membership tier gives per service type.
-- At booking time, look up the user's active membership → find matching service_type row here
-- → compute membership_discount_amount and store on the booking record.
CREATE TABLE membership_service_discounts (
    id                  CHAR(36) PRIMARY KEY,
    membership_id       CHAR(36),
    service_type        ENUM('ride','vehicle_rental','hotel_booking','tour_booking','flight_booking','guide_booking'),
    discount_type       ENUM('percentage','fixed') DEFAULT 'percentage',
    discount_value      DECIMAL(6,2) NOT NULL,              -- e.g. 10 = 10%  or 5.00 fixed EUR
    max_discount_amount DECIMAL(10,2) DEFAULT NULL,         -- cap for percentage discounts
    is_active           BOOLEAN DEFAULT TRUE,
    created_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_membership_service (membership_id, service_type),
    FOREIGN KEY (membership_id) REFERENCES memberships(id) ON DELETE CASCADE
);

-- =============================================================================
-- SECTION 16 — PAYMENTS & WALLETS
-- =============================================================================

CREATE TABLE payment_gateways (
    id         CHAR(36) PRIMARY KEY,
    name       VARCHAR(60) NOT NULL,
    code       VARCHAR(30) NOT NULL UNIQUE,  -- stripe | adyen | paypal | bank
    is_active  BOOLEAN DEFAULT TRUE,
    test_mode  BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE payment_methods (
    id           CHAR(36) PRIMARY KEY,
    user_id      CHAR(36),
    gateway_id   CHAR(36) DEFAULT NULL,
    type         ENUM('card','bank_transfer','mobile_money','wallet','cash','apple_pay','google_pay','paypal'),
    label        VARCHAR(60) DEFAULT NULL,
    token        VARCHAR(255) DEFAULT NULL,   -- tokenised by gateway, NEVER raw card data
    masked_info  VARCHAR(60) DEFAULT NULL,    -- e.g. "**** 4242"
    card_brand   VARCHAR(30) DEFAULT NULL,
    expiry       VARCHAR(7) DEFAULT NULL,     -- MM/YYYY
    is_default   BOOLEAN DEFAULT FALSE,
    is_active    BOOLEAN DEFAULT TRUE,
    created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id)    REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (gateway_id) REFERENCES payment_gateways(id) ON DELETE SET NULL
);

CREATE TABLE payments (
    id                    CHAR(36) PRIMARY KEY,
    payment_number        VARCHAR(40) UNIQUE,
    user_id               CHAR(36),
    order_type            ENUM(
                              'ride','vehicle_rental','hotel_booking',
                              'tour_booking','flight_booking','guide_booking','membership'
                          ),
    order_id              CHAR(36),
    amount                DECIMAL(12,2) DEFAULT 0.00,
    currency              VARCHAR(10) DEFAULT 'EUR',
    payment_method_id     CHAR(36) DEFAULT NULL,
    gateway_id            CHAR(36) DEFAULT NULL,
    transaction_id        VARCHAR(255),
    gateway_payment_id    VARCHAR(255),
    gateway_fee           DECIMAL(10,2) DEFAULT 0.00,
    platform_fee          DECIMAL(10,2) DEFAULT 0.00,
    tax_amount            DECIMAL(10,2) DEFAULT 0.00,    -- VAT collected on platform fee (EU B2B)
    billing_address_id    CHAR(36) DEFAULT NULL,
    payment_status        ENUM('pending','authorized','paid','failed','cancelled','refunded') DEFAULT 'pending',
    metadata              JSON DEFAULT NULL,
    paid_at               TIMESTAMP NULL,
    created_at            TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at            TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at            TIMESTAMP NULL,
    FOREIGN KEY (user_id)           REFERENCES users(id),
    FOREIGN KEY (payment_method_id) REFERENCES payment_methods(id) ON DELETE SET NULL,
    FOREIGN KEY (gateway_id)        REFERENCES payment_gateways(id) ON DELETE SET NULL
);

CREATE TABLE payment_logs (
    id               CHAR(36) PRIMARY KEY,
    payment_id       CHAR(36),
    event            VARCHAR(60) DEFAULT NULL,  -- e.g. created | authorized | captured | failed
    gateway_response JSON,
    status           VARCHAR(50),
    created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (payment_id) REFERENCES payments(id)
);

CREATE TABLE refunds (
    id                CHAR(36) PRIMARY KEY,
    payment_id        CHAR(36),
    amount            DECIMAL(12,2) NOT NULL,
    reason            TEXT NOT NULL,
    gateway_refund_id VARCHAR(200) DEFAULT NULL,
    status            ENUM('pending','processing','completed','failed') DEFAULT 'pending',
    admin_note        TEXT DEFAULT NULL,
    processed_at      TIMESTAMP NULL,
    created_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (payment_id) REFERENCES payments(id)
);

CREATE TABLE wallets (
    id          CHAR(36) PRIMARY KEY,
    user_id     CHAR(36) UNIQUE,
    wallet_type ENUM('customer','driver','vendor','guide','admin'),
    currency    VARCHAR(10) DEFAULT 'EUR',
    balance     DECIMAL(12,2) DEFAULT 0.00,
    status      ENUM('active','frozen','closed') DEFAULT 'active',
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at  TIMESTAMP NULL,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE wallet_transactions (
    id               CHAR(36) PRIMARY KEY,
    wallet_id        CHAR(36),
    transaction_type ENUM('credit','debit'),
    source_type      ENUM(
                         'ride','vehicle_rental','hotel_booking','tour_booking',
                         'flight_booking','guide_booking','membership',
                         'refund','admin_adjustment','withdrawal','topup'
                     ),
    source_id        CHAR(36),
    amount           DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    balance_before   DECIMAL(12,2) NOT NULL,
    balance_after    DECIMAL(12,2) NOT NULL,
    description      VARCHAR(255) DEFAULT NULL,
    status           ENUM('pending','completed','failed','reversed') DEFAULT 'completed',
    created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (wallet_id) REFERENCES wallets(id)
);

CREATE TABLE payouts (
    id             CHAR(36) PRIMARY KEY,
    user_id        CHAR(36),
    amount         DECIMAL(12,2) NOT NULL,
    currency       VARCHAR(10) DEFAULT 'EUR',
    payout_method  ENUM('bank_transfer','mobile_money','wallet'),
    payout_details JSON DEFAULT NULL,    -- masked bank / mobile info
    reference      VARCHAR(100) DEFAULT NULL,
    status         ENUM('pending','processing','completed','failed','cancelled') DEFAULT 'pending',
    admin_note     TEXT DEFAULT NULL,
    processed_at   TIMESTAMP NULL,
    created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE earnings (
    id                CHAR(36) PRIMARY KEY,
    earner_id         CHAR(36),
    earner_type       ENUM('driver','operator','hotel_owner','guide','agent'),
    payable_type      VARCHAR(60),
    payable_id        CHAR(36),
    gross_amount      DECIMAL(12,2) NOT NULL,
    commission_amount DECIMAL(12,2) NOT NULL,
    net_amount        DECIMAL(12,2) NOT NULL,
    vat_amount        DECIMAL(12,2) DEFAULT 0.00,          -- VAT on the platform commission
    is_reverse_charge BOOLEAN       DEFAULT FALSE,          -- TRUE = EU B2B reverse charge applied
    payout_id         CHAR(36) DEFAULT NULL,
    status            ENUM('pending','available','paid','on_hold') DEFAULT 'pending',
    created_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (earner_id) REFERENCES users(id),
    FOREIGN KEY (payout_id) REFERENCES payouts(id) ON DELETE SET NULL
);

-- =============================================================================
-- INVOICES (part of Section 16)
-- EU law requires a proper VAT invoice for every payable transaction.
-- One invoice is issued per payment; linked to the originating order.
-- =============================================================================

CREATE TABLE invoices (
    id                      CHAR(36) PRIMARY KEY,
    invoice_number          VARCHAR(40)  NOT NULL UNIQUE,   -- sequential, e.g. INV-2026-000001
    payment_id              CHAR(36) DEFAULT NULL,
    order_type              ENUM(
                                'ride','vehicle_rental','hotel_booking',
                                'tour_booking','flight_booking','guide_booking','membership'
                            ),
    order_id                CHAR(36)     NOT NULL,
    user_id                 CHAR(36)     NOT NULL,
    billing_address_id      CHAR(36)     DEFAULT NULL,
    -- Supplier info (platform or vendor)
    supplier_name           VARCHAR(200) NOT NULL,
    supplier_vat_number     VARCHAR(50)  DEFAULT NULL,
    -- Customer info
    customer_name           VARCHAR(200) NOT NULL,
    customer_vat_number     VARCHAR(50)  DEFAULT NULL,  -- B2B: enables reverse-charge check
    -- Amounts
    subtotal                DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    discount_amount         DECIMAL(10,2) DEFAULT 0.00,
    tax_rate                DECIMAL(5,2)  DEFAULT 0.00,    -- VAT % applied
    tax_amount              DECIMAL(12,2) DEFAULT 0.00,    -- VAT EUR amount
    total_amount            DECIMAL(12,2) NOT NULL DEFAULT 0.00,
    currency                VARCHAR(10)   DEFAULT 'EUR',
    -- EU-specific flags
    is_reverse_charge       BOOLEAN DEFAULT FALSE,          -- TRUE = B2B intra-EU reverse charge
    reverse_charge_note     VARCHAR(300) DEFAULT NULL,      -- statutory reverse-charge wording
    -- Dates
    invoice_date            DATE NOT NULL,
    due_date                DATE DEFAULT NULL,
    -- Status
    status                  ENUM('draft','issued','paid','void','credited') DEFAULT 'issued',
    notes                   TEXT DEFAULT NULL,
    created_at              TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at              TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (payment_id)         REFERENCES payments(id) ON DELETE SET NULL,
    FOREIGN KEY (user_id)            REFERENCES users(id),
    FOREIGN KEY (billing_address_id) REFERENCES user_billing_addresses(id) ON DELETE SET NULL
);

-- =============================================================================
-- SECTION 17 — REVIEWS & RATINGS
-- =============================================================================

CREATE TABLE reviews (
    id               CHAR(36) PRIMARY KEY,
    user_id          CHAR(36),
    reviewable_type  ENUM(
                         'vehicle_rental','ride','hotel_booking','tour_booking',
                         'flight_booking','guide_booking','driver','guide',
                         'hotel','tour_package','vendor'
                     ),
    reviewable_id    CHAR(36),
    rating           TINYINT NOT NULL,
    comment          TEXT DEFAULT NULL,
    images           JSON DEFAULT NULL,
    status           ENUM('pending','approved','rejected','hidden') DEFAULT 'approved',
    created_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at       TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    deleted_at       TIMESTAMP NULL,
    FOREIGN KEY (user_id) REFERENCES users(id),
    CONSTRAINT chk_rating CHECK (rating BETWEEN 1 AND 5)
);

CREATE TABLE review_replies (
    id         CHAR(36) PRIMARY KEY,
    review_id  CHAR(36),
    user_id    CHAR(36),
    reply      TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (review_id) REFERENCES reviews(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id)   REFERENCES users(id)
);

-- =============================================================================
-- SECTION 18 — NOTIFICATIONS
-- =============================================================================

CREATE TABLE notifications (
    id         CHAR(36) PRIMARY KEY,
    user_id    CHAR(36),
    type       VARCHAR(80) NOT NULL,
    title      VARCHAR(200) NOT NULL,
    body       TEXT NOT NULL,
    data       JSON DEFAULT NULL,
    channel    ENUM('push','sms','email','in_app') DEFAULT 'in_app',
    is_read    BOOLEAN DEFAULT FALSE,
    read_at    TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE notification_preferences (
    id                CHAR(36) PRIMARY KEY,
    user_id           CHAR(36),
    notification_type VARCHAR(80) NOT NULL,
    push_enabled      BOOLEAN DEFAULT TRUE,
    sms_enabled       BOOLEAN DEFAULT FALSE,
    email_enabled     BOOLEAN DEFAULT TRUE,
    in_app_enabled    BOOLEAN DEFAULT TRUE,
    created_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at        TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uq_user_notif_type (user_id, notification_type),
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- =============================================================================
-- SECTION 19 — SUPPORT TICKETS
-- =============================================================================

CREATE TABLE support_tickets (
    id              CHAR(36) PRIMARY KEY,
    ticket_number   VARCHAR(20) UNIQUE,
    user_id         CHAR(36),
    subject         VARCHAR(200) NOT NULL,
    category        ENUM('booking','payment','account','ride','rental',
                         'hotel','flight','tour','guide','other') DEFAULT 'other',
    service_type    VARCHAR(60) DEFAULT NULL,
    reference_id    CHAR(36) DEFAULT NULL,
    priority        ENUM('low','medium','high','urgent') DEFAULT 'medium',
    status          ENUM('open','in_progress','waiting_reply','resolved','closed') DEFAULT 'open',
    assigned_to     CHAR(36) DEFAULT NULL,
    resolved_at     TIMESTAMP NULL,
    closed_at       TIMESTAMP NULL,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id)     REFERENCES users(id),
    FOREIGN KEY (assigned_to) REFERENCES users(id) ON DELETE SET NULL
);

CREATE TABLE ticket_messages (
    id          CHAR(36) PRIMARY KEY,
    ticket_id   CHAR(36),
    sender_id   CHAR(36),
    message     TEXT NOT NULL,
    attachments JSON DEFAULT NULL,
    is_internal BOOLEAN DEFAULT FALSE,   -- TRUE = agent-only note, not visible to customer
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (ticket_id) REFERENCES support_tickets(id) ON DELETE CASCADE,
    FOREIGN KEY (sender_id) REFERENCES users(id)
);

-- =============================================================================
-- SECTION 20 — PLATFORM CONFIG
-- =============================================================================

CREATE TABLE settings (
    id          CHAR(36) PRIMARY KEY,
    `key`       VARCHAR(120) NOT NULL UNIQUE,
    value       TEXT DEFAULT NULL,
    type        ENUM('string','integer','float','boolean','json') DEFAULT 'string',
    `group`     VARCHAR(60) DEFAULT 'general',
    description VARCHAR(255) DEFAULT NULL,
    is_public   BOOLEAN DEFAULT FALSE,
    created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE activity_logs (
    id         CHAR(36) PRIMARY KEY,
    user_id    CHAR(36) DEFAULT NULL,
    action     VARCHAR(100) NOT NULL,
    model_type VARCHAR(80) DEFAULT NULL,
    model_id   CHAR(36) DEFAULT NULL,
    old_values JSON DEFAULT NULL,
    new_values JSON DEFAULT NULL,
    ip_address VARCHAR(45) DEFAULT NULL,
    user_agent VARCHAR(500) DEFAULT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

SET FOREIGN_KEY_CHECKS = 1;

-- =============================================================================
-- END OF SCHEMA — One Ecosystem. One Journey.
-- Total: ~69 tables across 20 sections  (+tax_rates, +invoices +tax fields throughout)
-- =============================================================================
