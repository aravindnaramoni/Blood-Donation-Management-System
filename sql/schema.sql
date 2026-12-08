-- Blood Donation Management System - MySQL 8+ Database Schema
-- Run this script in MySQL before starting the Spring Boot application (or allow JPA ddl-auto=update after creating the database).

CREATE DATABASE IF NOT EXISTS blood_donation_db
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE blood_donation_db;

-- 1. users table
CREATE TABLE IF NOT EXISTS users (
    id BIGINT NOT NULL AUTO_INCREMENT,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(150) NOT NULL,
    password VARCHAR(255) NOT NULL,
    phone_number VARCHAR(20) NOT NULL,
    role ENUM('ADMIN', 'DONOR', 'RECIPIENT') NOT NULL,
    enabled TINYINT(1) NOT NULL DEFAULT 1,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_users_email (email),
    INDEX idx_users_role (role)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. donors table
CREATE TABLE IF NOT EXISTS donors (
    id BIGINT NOT NULL AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    age INT NOT NULL,
    gender ENUM('MALE', 'FEMALE', 'OTHER') NOT NULL,
    blood_group ENUM('A_POSITIVE', 'A_NEGATIVE', 'B_POSITIVE', 'B_NEGATIVE', 'AB_POSITIVE', 'AB_NEGATIVE', 'O_POSITIVE', 'O_NEGATIVE') NOT NULL,
    city VARCHAR(100) NOT NULL,
    address VARCHAR(255) NOT NULL,
    last_donation_date DATE NULL,
    available TINYINT(1) NOT NULL DEFAULT 1,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_donors_user_id (user_id),
    CONSTRAINT fk_donors_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT chk_donors_age CHECK (age BETWEEN 18 AND 65),
    INDEX idx_donors_blood_group (blood_group),
    INDEX idx_donors_city (city),
    INDEX idx_donors_available (available)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. blood_inventory table
CREATE TABLE IF NOT EXISTS blood_inventory (
    id BIGINT NOT NULL AUTO_INCREMENT,
    blood_group ENUM('A_POSITIVE', 'A_NEGATIVE', 'B_POSITIVE', 'B_NEGATIVE', 'AB_POSITIVE', 'AB_NEGATIVE', 'O_POSITIVE', 'O_NEGATIVE') NOT NULL,
    units_available INT NOT NULL DEFAULT 0,
    minimum_threshold INT NOT NULL DEFAULT 5,
    last_updated TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    UNIQUE KEY uk_inventory_blood_group (blood_group),
    CONSTRAINT chk_inventory_units CHECK (units_available >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. blood_requests table
CREATE TABLE IF NOT EXISTS blood_requests (
    id BIGINT NOT NULL AUTO_INCREMENT,
    recipient_id BIGINT NOT NULL,
    patient_name VARCHAR(120) NOT NULL,
    patient_age INT NOT NULL,
    hospital_name VARCHAR(160) NOT NULL,
    hospital_city VARCHAR(100) NOT NULL,
    hospital_address VARCHAR(255) NOT NULL,
    contact_phone VARCHAR(20) NOT NULL,
    blood_group ENUM('A_POSITIVE', 'A_NEGATIVE', 'B_POSITIVE', 'B_NEGATIVE', 'AB_POSITIVE', 'AB_NEGATIVE', 'O_POSITIVE', 'O_NEGATIVE') NOT NULL,
    units_required INT NOT NULL,
    urgency ENUM('NORMAL', 'URGENT', 'CRITICAL') NOT NULL DEFAULT 'NORMAL',
    reason VARCHAR(500) NOT NULL,
    status ENUM('PENDING', 'APPROVED', 'REJECTED', 'COMPLETED') NOT NULL DEFAULT 'PENDING',
    pledged_donor_id BIGINT NULL,
    donor_response_note VARCHAR(500) NULL,
    pledged_at TIMESTAMP NULL,
    admin_notes VARCHAR(500) NULL,
    reviewed_by_id BIGINT NULL,
    reviewed_at TIMESTAMP NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT fk_requests_recipient FOREIGN KEY (recipient_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_requests_pledged_donor FOREIGN KEY (pledged_donor_id) REFERENCES donors (id) ON DELETE SET NULL,
    CONSTRAINT fk_requests_reviewer FOREIGN KEY (reviewed_by_id) REFERENCES users (id) ON DELETE SET NULL,
    CONSTRAINT chk_requests_units CHECK (units_required BETWEEN 1 AND 20),
    CONSTRAINT chk_requests_patient_age CHECK (patient_age BETWEEN 0 AND 120),
    INDEX idx_requests_status (status),
    INDEX idx_requests_blood_group (blood_group),
    INDEX idx_requests_city (hospital_city)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. donations table
CREATE TABLE IF NOT EXISTS donations (
    id BIGINT NOT NULL AUTO_INCREMENT,
    donor_id BIGINT NOT NULL,
    request_id BIGINT NULL,
    blood_group ENUM('A_POSITIVE', 'A_NEGATIVE', 'B_POSITIVE', 'B_NEGATIVE', 'AB_POSITIVE', 'AB_NEGATIVE', 'O_POSITIVE', 'O_NEGATIVE') NOT NULL,
    units_donated INT NOT NULL DEFAULT 1,
    donation_date DATE NOT NULL,
    donation_center VARCHAR(160) NOT NULL,
    notes VARCHAR(500) NULL,
    recorded_by_id BIGINT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT fk_donations_donor FOREIGN KEY (donor_id) REFERENCES donors (id) ON DELETE CASCADE,
    CONSTRAINT fk_donations_request FOREIGN KEY (request_id) REFERENCES blood_requests (id) ON DELETE SET NULL,
    CONSTRAINT fk_donations_recorder FOREIGN KEY (recorded_by_id) REFERENCES users (id) ON DELETE SET NULL,
    CONSTRAINT chk_donations_units CHECK (units_donated BETWEEN 1 AND 5),
    INDEX idx_donations_date (donation_date),
    INDEX idx_donations_blood_group (blood_group)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. notifications table
CREATE TABLE IF NOT EXISTS notifications (
    id BIGINT NOT NULL AUTO_INCREMENT,
    user_id BIGINT NOT NULL,
    request_id BIGINT NULL,
    type ENUM('BLOOD_REQUEST_CREATED', 'DONOR_PLEDGED', 'DONOR_DECLINED', 'REQUEST_STATUS_UPDATED', 'DONATION_COMPLETED') NOT NULL,
    title VARCHAR(160) NOT NULL,
    message VARCHAR(500) NOT NULL,
    is_read TINYINT(1) NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    CONSTRAINT fk_notifications_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
    CONSTRAINT fk_notifications_request FOREIGN KEY (request_id) REFERENCES blood_requests (id) ON DELETE CASCADE,
    INDEX idx_notifications_user_read (user_id, is_read),
    INDEX idx_notifications_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Seed initial blood inventory rows (0 units initially; admin & donations populate real counts)
INSERT IGNORE INTO blood_inventory (blood_group, units_available, minimum_threshold) VALUES
    ('A_POSITIVE', 12, 5),
    ('A_NEGATIVE', 6, 4),
    ('B_POSITIVE', 10, 5),
    ('B_NEGATIVE', 4, 4),
    ('AB_POSITIVE', 5, 3),
    ('AB_NEGATIVE', 3, 3),
    ('O_POSITIVE', 18, 8),
    ('O_NEGATIVE', 7, 5);
