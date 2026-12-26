CREATE TABLE follow_ups (
  id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(160) NOT NULL,
  description VARCHAR(2000) NOT NULL,
  category VARCHAR(32) NOT NULL,
  contact VARCHAR(160) NOT NULL,
  due_date DATE NOT NULL,
  priority VARCHAR(16) NOT NULL,
  status VARCHAR(16) NOT NULL,
  created_at DATETIME(6) NOT NULL,
  INDEX idx_follow_ups_due_status (status, due_date)
);
