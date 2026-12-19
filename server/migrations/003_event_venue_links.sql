CREATE TABLE IF NOT EXISTS event_venue_links (
  event_id INT UNSIGNED NOT NULL PRIMARY KEY,
  venue_id INT UNSIGNED NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_event_venue_links_venue (venue_id),
  CONSTRAINT fk_event_venue_event FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
  CONSTRAINT fk_event_venue_venue FOREIGN KEY (venue_id) REFERENCES venues(id) ON DELETE RESTRICT
);

INSERT IGNORE INTO event_venue_links (event_id, venue_id)
SELECT e.id, v.id FROM events e
JOIN venues v ON v.name=e.venue_name AND v.city=e.city;
