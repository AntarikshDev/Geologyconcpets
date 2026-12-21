CREATE TABLE IF NOT EXISTS demo_requests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  phone TEXT NOT NULL,
  email TEXT NOT NULL,
  exam TEXT,
  mode TEXT,
  source TEXT,
  created_at TEXT NOT NULL
);
