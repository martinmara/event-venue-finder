CREATE TABLE IF NOT EXISTS booking_requests (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  venue_id INT UNSIGNED NOT NULL,
  event_date DATE NOT NULL,
  contact_name VARCHAR(160) NOT NULL,
  contact_email VARCHAR(190) NOT NULL,
  event_type VARCHAR(80) NOT NULL,
  guest_count SMALLINT UNSIGNED NOT NULL,
  notes VARCHAR(2000) NOT NULL DEFAULT '',
  status ENUM('new', 'reviewing', 'accepted', 'declined') NOT NULL DEFAULT 'new',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_booking_requests_venue_status_created (venue_id, status, created_at),
  CONSTRAINT fk_booking_request_venue FOREIGN KEY (venue_id) REFERENCES venues(id) ON DELETE CASCADE
);
