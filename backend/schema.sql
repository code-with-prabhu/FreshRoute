USE freshroute;

-- 1. Users (Donors, NGOs, and Volunteers linked to an NGO)
CREATE TABLE users (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  email VARCHAR(191) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('DONOR', 'NGO', 'VOLUNTEER') NOT NULL,
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  ngo_id INT UNSIGNED NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT fk_users_ngo
    FOREIGN KEY (ngo_id) REFERENCES users(id)
    ON DELETE SET NULL,
  INDEX idx_users_role_verified (role, is_verified)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Donations (Steps 1 & 2: Publishing and Discovery)
CREATE TABLE donations (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  donor_id INT UNSIGNED NOT NULL,
  food_category VARCHAR(80) NOT NULL,
  total_qty INT UNSIGNED NOT NULL,
  available_qty INT UNSIGNED NOT NULL,
  image_url VARCHAR(512) NULL,
  pickup_location VARCHAR(255) NOT NULL,
  collection_deadline DATETIME NOT NULL,
  status ENUM('AVAILABLE', 'RESERVED', 'EXPIRED', 'COMPLETED') NOT NULL DEFAULT 'AVAILABLE',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT fk_donations_donor
    FOREIGN KEY (donor_id) REFERENCES users(id)
    ON DELETE CASCADE,
  CONSTRAINT chk_donations_qty
    CHECK (total_qty > 0 AND available_qty <= total_qty),
  INDEX idx_donations_discovery (status, collection_deadline, food_category),
  INDEX idx_donations_donor (donor_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Donation Requests (Steps 3–7: Request, Atomic Reserve, Pickup, Completion)
CREATE TABLE donation_requests (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  donation_id INT UNSIGNED NOT NULL,
  ngo_id INT UNSIGNED NOT NULL,
  requested_qty INT UNSIGNED NOT NULL,
  final_qty INT UNSIGNED NULL,
  volunteer_id INT UNSIGNED NULL,
  status ENUM('PENDING', 'APPROVED', 'REJECTED', 'COLLECTED', 'COMPLETED') NOT NULL DEFAULT 'PENDING',
  collected_at DATETIME NULL,
  completed_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT fk_requests_donation
    FOREIGN KEY (donation_id) REFERENCES donations(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_requests_ngo
    FOREIGN KEY (ngo_id) REFERENCES users(id)
    ON DELETE CASCADE,
  CONSTRAINT fk_requests_volunteer
    FOREIGN KEY (volunteer_id) REFERENCES users(id)
    ON DELETE SET NULL,
  CONSTRAINT chk_requests_qty
    CHECK (requested_qty > 0),
  INDEX idx_requests_donation (donation_id, status),
  INDEX idx_requests_ngo (ngo_id, status),
  INDEX idx_requests_volunteer (volunteer_id, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. In-App Notifications (Swappable with SNS later)
CREATE TABLE notifications (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id INT UNSIGNED NOT NULL,
  message VARCHAR(500) NOT NULL,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT fk_notifications_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE CASCADE,
  INDEX idx_notifications_user_read (user_id, is_read, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
