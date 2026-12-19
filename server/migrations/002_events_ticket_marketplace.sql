CREATE TABLE IF NOT EXISTS events (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(140) NOT NULL UNIQUE,
  title VARCHAR(180) NOT NULL,
  title_en VARCHAR(180) NOT NULL DEFAULT '',
  event_date DATE NOT NULL,
  start_time TIME NOT NULL,
  venue_name VARCHAR(180) NOT NULL,
  city VARCHAR(120) NOT NULL,
  category VARCHAR(80) NOT NULL,
  description TEXT NOT NULL,
  description_en TEXT NOT NULL,
  image_url VARCHAR(600) NOT NULL,
  status ENUM('draft', 'published', 'cancelled') NOT NULL DEFAULT 'published',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_events_status_date (status, event_date)
);

CREATE TABLE IF NOT EXISTS ticket_listings (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  event_id INT UNSIGNED NOT NULL,
  seller_name VARCHAR(120) NOT NULL,
  seller_email VARCHAR(190) NOT NULL,
  seller_phone VARCHAR(40) NOT NULL DEFAULT '',
  ticket_type VARCHAR(80) NOT NULL,
  section VARCHAR(100) NOT NULL DEFAULT '',
  quantity SMALLINT UNSIGNED NOT NULL,
  price DECIMAL(12,2) UNSIGNED NOT NULL,
  currency CHAR(3) NOT NULL DEFAULT 'ALL',
  notes VARCHAR(1000) NOT NULL DEFAULT '',
  status ENUM('pending', 'active', 'rejected', 'sold') NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_ticket_listings_event_status (event_id, status, created_at),
  CONSTRAINT fk_ticket_listing_event FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
);
