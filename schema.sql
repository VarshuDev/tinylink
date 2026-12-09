-- TinyLink v6.0 Cloudflare D1 Telemetry Schema
CREATE TABLE IF NOT EXISTS click_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL,
  ts TEXT NOT NULL,
  country TEXT NOT NULL,
  device TEXT NOT NULL,
  referrer TEXT NOT NULL,
  destination TEXT NOT NULL,
  split_label TEXT
);

CREATE INDEX IF NOT EXISTS idx_click_events_slug_ts ON click_events(slug, ts DESC);
CREATE INDEX IF NOT EXISTS idx_click_events_ts ON click_events(ts DESC);

CREATE TABLE IF NOT EXISTS goal_conversions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL,
  goal TEXT NOT NULL,
  ts TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_goal_conversions_slug_ts ON goal_conversions(slug, ts DESC);

CREATE TABLE IF NOT EXISTS sentinel_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL,
  ok INTEGER NOT NULL,
  status INTEGER NOT NULL,
  latency_ms INTEGER NOT NULL,
  checked_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_sentinel_logs_slug_ts ON sentinel_logs(slug, checked_at DESC);

CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  actor TEXT NOT NULL,
  action TEXT NOT NULL,
  target TEXT NOT NULL,
  details TEXT,
  ts TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_audit_ts ON audit_logs(ts DESC);

CREATE TABLE IF NOT EXISTS webhook_deliveries (
  id TEXT PRIMARY KEY,
  event TEXT NOT NULL,
  slug TEXT NOT NULL,
  ok INTEGER NOT NULL,
  status INTEGER NOT NULL,
  latency_ms INTEGER NOT NULL,
  error TEXT,
  payload TEXT,
  ts TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_webhook_deliveries_ts ON webhook_deliveries(ts DESC);
